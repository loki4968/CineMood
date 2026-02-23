import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const EMAIL_MODAL_KEY = 'cinemood_email_modal_seen';

export default function EmailCaptureModal() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(EMAIL_MODAL_KEY)) return;
      const t = setTimeout(() => setOpen(true), 2000);
      return () => clearTimeout(t);
    } catch {
      setOpen(false);
    }
  }, []);

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(EMAIL_MODAL_KEY, '1');
    } catch {}
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    try {
      sessionStorage.setItem(EMAIL_MODAL_KEY, '1');
    } catch {}
    setTimeout(handleClose, 1500);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-gray-900 border border-gray-700 p-6 shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
          aria-label="Close"
        >
          <X size={20} />
        </button>
        <h3 className="text-xl font-bold text-white mb-2">Get AI movie recommendations weekly</h3>
        <p className="text-gray-400 text-sm mb-4">
          Stay in the loop with personalized picks. No spam.
        </p>
        {submitted ? (
          <p className="text-green-400 text-sm">Thanks! We&apos;ll be in touch.</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 rounded-xl bg-gray-800 border border-gray-700 px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
            >
              Subscribe
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
