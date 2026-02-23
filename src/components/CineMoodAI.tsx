import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { chatWithGemini, type GeminiMessage } from '../services/gemini';
import { trackAIChat } from '../lib/analytics';

const CHAT_STORAGE_KEY = 'cinemood_ai_chat';
const MAX_HISTORY = 20;

const SUGGESTION_CHIPS = [
  'Underrated movies',
  'Feel good movies',
  'Mind-blowing thrillers',
  'Movies like Interstellar',
  'Best Korean thrillers',
  'Lonely night movies',
];

function TypingText({ text }: { text: string }) {
  const [display, setDisplay] = useState('');
  useEffect(() => {
    setDisplay('');
    let i = 0;
    const t = setInterval(() => {
      if (i < text.length) {
        setDisplay(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(t);
      }
    }, 15);
    return () => clearInterval(t);
  }, [text]);
  return (
    <div className="whitespace-pre-wrap break-words [&_ul]:list-disc [&_ul]:pl-4">
      {display}
      {display.length < text.length && <span className="animate-pulse">|</span>}
    </div>
  );
}

function restoreHistory(): GeminiMessage[] {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveHistory(history: GeminiMessage[]) {
  try {
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(history.slice(-MAX_HISTORY)));
  } catch {}
}

export default function CineMoodAI() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<GeminiMessage[]>(restoreHistory);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    saveHistory(messages);
  }, [messages]);

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;
    setInput('');
    setError(null);
    const userMsg: GeminiMessage = { role: 'user', parts: text };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    trackAIChat();

    try {
      const history = [...messages, userMsg];
      const reply = await chatWithGemini(text, history.slice(0, -1));
      setMessages((prev) => [...prev, { role: 'model', parts: reply }]);
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : 'Something went wrong';
      setError(errMsg);
      setMessages((prev) => [...prev, { role: 'model', parts: `Sorry, I couldn't respond: ${errMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl transition-all"
        aria-label="Open CineMood AI"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-gray-700 bg-gray-900/95 backdrop-blur-xl flex flex-col transition-all duration-300 animate-fadeIn">
          <div className="px-4 py-3 border-b border-gray-700 bg-gray-800/80">
            <h2 className="font-bold text-white flex items-center gap-2">
              <MessageCircle size={20} className="text-red-500" />
              CineMood AI
            </h2>
            <p className="text-xs text-gray-400">Ask for movie recommendations by mood, language, or situation.</p>
          </div>

          <div
            ref={listRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[280px] max-h-[360px]"
          >
            {messages.length === 0 && !loading && (
              <div className="space-y-3">
                <p className="text-gray-500 text-sm">Try a suggestion or type your mood:</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTION_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleSend(chip)}
                      className="px-3 py-1.5 rounded-full bg-gray-800 hover:bg-gray-700 border border-gray-600 text-gray-300 text-xs transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === 'user'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-800 text-gray-200 border border-gray-700'
                  }`}
                >
                  {m.role === 'model' ? (
                    i === messages.length - 1 ? (
                      <TypingText text={m.parts} />
                    ) : (
                      <div className="whitespace-pre-wrap break-words [&_ul]:list-disc [&_ul]:pl-4">{m.parts}</div>
                    )
                  ) : (
                    m.parts
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-2.5 bg-gray-800 border border-gray-700 flex items-center gap-2 text-gray-400 text-sm">
                  <Loader2 size={18} className="animate-spin" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            {error && (
              <p className="text-red-400 text-xs">{error}</p>
            )}
          </div>

          <div className="p-3 border-t border-gray-700 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="Mood, genre, or situation..."
              className="flex-1 rounded-xl bg-gray-800 border border-gray-700 px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 p-2.5 text-white"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
