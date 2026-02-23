import { useState } from 'react';
import FeedbackModal from './FeedbackModal';

export default function FeedbackButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-600 text-gray-300 text-sm font-medium transition-all shadow-lg"
        aria-label="Suggest Feature"
      >
        💬 Suggest Feature
      </button>
      <FeedbackModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
