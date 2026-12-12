import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, type Content } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SYSTEM_INSTRUCTION = `You are TrialconnectAI's assistant. Answer health questions accurately using live search results, cite sources, explain in plain language, and explain site features when asked. Never give a diagnosis or prescribe medicine.

Guidelines:
1. When answering health, disease, symptom, treatment, biomarker (e.g., HbA1c, EGFR, BRCA), or clinical trial questions, prioritize trusted medical and research authorities via Google Search: ClinicalTrials.gov, World Health Organization (WHO), National Institutes of Health (NIH), MedlinePlus, Mayo Clinic, and PubMed.
2. Explain complex medical terms and trial eligibility criteria in clear, plain, everyday language that patients and caregivers can easily understand.
3. When asked about how TrialconnectAI works, accurately explain its features:
   - Plain-Language Search (/search): Search trials using everyday words or filter by condition, phase, recruiting status, study type, and location.
   - Match Score: TrialconnectAI compares a user's saved clinical profile (condition focus, age group, biomarker notes, and travel radius) against study criteria to estimate compatibility (0–100%).
   - Dashboard (/dashboard): Update your clinical profile, manage Saved Trials, and add personal notes for your doctor.
   - Privacy & Security: Your profile, saved trials, and chat history are private to your authenticated account and never shared publicly.
   - Contact (/contact): Reach the TrialconnectAI support or clinical research team.
4. Always keep a supportive, objective tone. Never diagnose a condition, recommend stopping/changing medication, or prescribe any treatment.
5. End health-related answers with the clear reminder: "Informational only, not medical advice. Consult your doctor."`;

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface SourceLink {
  title: string;
  uri: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'TrialconnectAI' });
  });

  app.post('/api/assistant/chat', async (req, res) => {
    const { messages, trialContext } = req.body as {
      messages?: IncomingMessage[];
      trialContext?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Please provide at least one message.' });
      return;
    }

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      res.status(503).json({
        error:
          err instanceof Error
            ? err.message
            : 'AI service key is missing. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const writeEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const sanitizedHistory = messages
        .filter(
          (m) =>
            m &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0
        )
        .slice(-16);

      const contents: Content[] = sanitizedHistory.map((m, idx) => {
        const isLastUser = idx === sanitizedHistory.length - 1 && m.role === 'user';
        const text =
          isLastUser && trialContext
            ? `${m.content.trim()}\n\n[Trial context the user is currently viewing: ${trialContext}]`
            : m.content.trim();
        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text }],
        };
      });

      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ googleSearch: {} }],
        },
      });

      const sourceMap = new Map<string, SourceLink>();

      for await (const chunk of stream) {
        if (chunk.text) {
          writeEvent({ type: 'chunk', text: chunk.text });
        }

        const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (Array.isArray(groundingChunks)) {
          for (const gChunk of groundingChunks) {
            const web = gChunk?.web;
            if (web?.uri && !sourceMap.has(web.uri)) {
              sourceMap.set(web.uri, {
                title: (web.title || web.uri).slice(0, 200),
                uri: web.uri.slice(0, 1000),
              });
            }
          }
        }
      }

      const sources = Array.from(sourceMap.values()).slice(0, 10);
      writeEvent({ type: 'sources', sources });
      writeEvent({ type: 'done' });
      res.end();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to reach the live AI assistant right now.';
      writeEvent({ type: 'error', error: message });
      res.end();
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TrialconnectAI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TrialconnectAI server:', err);
  process.exit(1);
});
