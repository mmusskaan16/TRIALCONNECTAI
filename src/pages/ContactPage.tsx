import { useState, type FormEvent } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ScrollReveal3D } from '../components/motion/ScrollReveal3D';

export function ContactPage() {
  const { user, displayName } = useAuth();

  const [name, setName] = useState(displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [topic, setTopic] = useState('Patient Support & Trial Questions');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!message.trim()) {
      setErrorMsg('Please enter your message before submitting.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    const path = 'contactMessages';
    try {
      await addDoc(collection(db, path), {
        uid: user.uid,
        name: (name.trim() || displayName || 'TrialconnectAI User').slice(0, 100),
        email: (email.trim() || user.email || 'user@trialconnect.ai').slice(0, 254),
        topic: topic.slice(0, 80),
        message: message.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setMessage('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch (wrappedErr) {
        setErrorMsg(
          wrappedErr instanceof Error ? wrappedErr.message : 'Unable to send message right now.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <ScrollReveal3D>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Contact TrialconnectAI
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Have a question about matching scores, clinical trial listings, privacy controls, or
              research partnerships? Send our team a message directly.
            </p>

            <div className="mt-8 space-y-5 border-t border-slate-200 pt-6 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <div>
                  <p className="font-semibold text-slate-900">Support &amp; Partnerships</p>
                  <p className="mt-0.5">support@trialconnectai.example</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <div>
                  <p className="font-semibold text-slate-900">Privacy &amp; Data Protection</p>
                  <p className="mt-0.5">
                    Your inquiries and saved clinical preferences are encrypted in transit and
                    isolated to your authenticated TrialconnectAI account.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              {submitted ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-teal-700" />
                  <h2 className="mt-3 text-xl font-semibold text-slate-900">
                    Message received
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Thank you for contacting TrialconnectAI. Your inquiry has been securely logged
                    under your account.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="text-lg font-semibold text-slate-900">Send us a message</h2>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={254}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-700">
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                    >
                      <option value="Patient Support & Trial Questions">
                        Patient Support &amp; Trial Questions
                      </option>
                      <option value="Clinical Site / Research Partnership">
                        Clinical Site / Research Partnership
                      </option>
                      <option value="Privacy & Account Security">
                        Privacy &amp; Account Security
                      </option>
                      <option value="Feature Feedback">Feature Feedback</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-medium text-slate-700">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can TrialconnectAI help you?"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
                  >
                    {submitting ? 'Sending...' : 'Send message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal3D>
    </div>
  );
}
