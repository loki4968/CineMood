import { useState } from 'react';
import { X, Send } from 'lucide-react';

const FEEDBACK_KEY = 'cinemood_feedback';

function saveFeedback(name: string, text: string) {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY) || '[]';
    const list = JSON.parse(raw);
    list.push({ name, text, ts: Date.now() });
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(-50)));
  } catch {}
}

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

export default function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    saveFeedback(name.trim(), text.trim());
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setText('');
      onClose();
    }, 1500);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-gray-900 border border-gray-700 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
          aria-label="Close"
        >
          <X size={20} />
        </button>
        <h3 className="text-xl font-bold text-white mb-2">Suggest Feature</h3>
        <p className="text-gray-400 text-sm mb-4">Help us improve CineMood. What would you like to see?</p>
        {submitted ? (
          <p className="text-green-400 text-center py-8">Thanks for helping improve CineMood!</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (optional)"
              className="w-full rounded-xl bg-gray-800 border border-gray-700 px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Your feedback or feature request..."
              rows={4}
              required
              className="w-full rounded-xl bg-gray-800 border border-gray-700 px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
            />
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium transition-colors"
            >
              <Send size={18} />
              Submit
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
