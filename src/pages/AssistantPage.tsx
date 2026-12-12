import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { ExternalLink, Loader2, Send, ShieldAlert, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { CLINICAL_TRIALS } from '../data/trials';

interface SourceLink {
  title: string;
  uri: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: SourceLink[];
}

const STARTER_PROMPTS = [
  'What is HbA1c and what level is commonly studied in Type 2 diabetes clinical trials?',
  'Explain symptoms, causes, and current clinical research for EGFR-mutant lung cancer in plain language.',
  'How does TrialconnectAI calculate my match score and protect my privacy?',
  'What is the difference between Phase 2 and Phase 3 clinical trials?',
];

export function AssistantPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const trialParam = searchParams.get('trial');
  const activeTrial = CLINICAL_TRIALS.find((t) => t.nctId === trialParam);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  useEffect(() => {
    const uid = user?.uid;
    if (!uid) return;

    let cancelled = false;
    const loadHistory = async () => {
      setLoadingHistory(true);
      const path = `users/${uid}/chatMessages`;
      try {
        const q = query(
          collection(db, path),
          where('uid', '==', uid),
          orderBy('createdAt', 'asc'),
          limit(40)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const loaded: ChatMessage[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            role: data.role === 'assistant' ? 'assistant' : 'user',
            content: String(data.content || ''),
            sources: Array.isArray(data.sources)
              ? (data.sources as SourceLink[]).filter((s) => s?.uri && s?.title)
              : [],
          };
        });
        setMessages(loaded);
      } catch (err) {
        console.warn('Could not fetch chat history:', err);
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    };

    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const persistMessage = async (
    role: 'user' | 'assistant',
    content: string,
    sources?: SourceLink[]
  ) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `users/${uid}/chatMessages`;
    try {
      const cleanSources = (sources || [])
        .slice(0, 10)
        .map((s) => ({
          title: String(s.title || s.uri).slice(0, 200),
          uri: String(s.uri).slice(0, 1000),
        }));

      await addDoc(collection(db, path), {
        uid,
        role,
        content: content.slice(0, 16000),
        sources: cleanSources,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleClearHistory = async () => {
    const uid = user?.uid;
    if (!uid || streaming) return;
    const path = `users/${uid}/chatMessages`;
    try {
      const q = query(collection(db, path), where('uid', '==', uid), limit(50));
      const snap = await getDocs(q);
      await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, path, d.id))));
      setMessages([]);
      setErrorMsg('');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    setErrorMsg('');
    setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const assistantId = `a-${Date.now()}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      sources: [],
    };

    const historyForApi = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    setStreaming(true);

    void persistMessage('user', trimmed);

    let fullText = '';
    let collectedSources: SourceLink[] = [];

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi,
          trialContext: activeTrial
            ? `${activeTrial.nctId}: ${activeTrial.title} (${activeTrial.condition}, ${activeTrial.phase}, ${activeTrial.status}). Summary: ${activeTrial.plainSummary}`
            : undefined,
        }),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || `Request failed (${response.status})`);
      }

      if (!response.body) {
        throw new Error('Streaming response body was unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const eventChunk of events) {
          const line = eventChunk
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!line) continue;

          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          const payload = JSON.parse(jsonStr) as {
            type: 'chunk' | 'sources' | 'done' | 'error';
            text?: string;
            sources?: SourceLink[];
            error?: string;
          };

          if (payload.type === 'chunk' && payload.text) {
            fullText += payload.text;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: fullText } : m))
            );
          } else if (payload.type === 'sources' && Array.isArray(payload.sources)) {
            collectedSources = payload.sources;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, sources: collectedSources } : m
              )
            );
          } else if (payload.type === 'error') {
            throw new Error(payload.error || 'Live AI assistant failed to respond.');
          }
        }
      }

      if (fullText.trim()) {
        void persistMessage('assistant', fullText, collectedSources);
      }
    } catch (err) {
      const errText =
        err instanceof Error ? err.message : 'Unable to reach TrialconnectAI assistant.';
      setErrorMsg(errText);
      setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content.length > 0));
    } finally {
      setStreaming(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            TrialconnectAI Live Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live search-grounded answers in plain language on diseases, biomarkers, clinical trials,
            and TrialconnectAI features.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => void handleClearHistory()}
            disabled={streaming}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear conversation</span>
          </button>
        )}
      </div>

      {/* Medical Disclaimer Banner */}
      <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
        <span>
          <strong>Informational only, not medical advice. Consult your doctor.</strong> Answers use
          live search grounding prioritizing ClinicalTrials.gov, NIH, WHO, MedlinePlus, Mayo Clinic,
          and PubMed.
        </span>
      </div>

      {activeTrial && (
        <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-2.5 text-xs text-teal-900">
          Trial context active:{' '}
          <span className="font-mono-tabular font-semibold">{activeTrial.nctId}</span> —{' '}
          {activeTrial.shortTitle}
        </div>
      )}

      {/* Chat Viewport */}
      <div className="mt-5 flex min-h-[420px] max-h-[60vh] flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        {loadingHistory ? (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
            Loading conversation history...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-1 flex-col justify-center">
            <h2 className="text-base font-semibold text-slate-900">
              Ask any health or TrialconnectAI question
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Choose a topic below or type your own question about symptoms, lab tests like HbA1c,
              trial phases, or how TrialconnectAI works.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs font-medium leading-relaxed text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50/50 hover:text-slate-900"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <span className="mb-1 text-xs font-medium text-slate-500">
                  {msg.role === 'user' ? 'You' : 'TrialconnectAI Assistant'}
                </span>

                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[82%] ${
                    msg.role === 'user'
                      ? 'bg-teal-700 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {msg.content ? (
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-700" />
                      <span>Searching trusted medical sources...</span>
                    </div>
                  )}

                  {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 border-t border-slate-200 pt-3">
                      <p className="text-xs font-semibold text-slate-700">Sources</p>
                      <ul className="mt-1.5 space-y-1">
                        {msg.sources.map((src) => (
                          <li key={src.uri}>
                            <a
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800 hover:underline break-all"
                            >
                              <span>{src.title}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Composer */}
      <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={streaming}
          placeholder="Ask about a disease, HbA1c, clinical trials, or TrialconnectAI features..."
          aria-label="Message TrialconnectAI Assistant"
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={streaming || !input.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {streaming ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span>{streaming ? 'Streaming' : 'Send'}</span>
        </button>
      </form>
    </div>
  );
}
