import React from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { LEGAL_DRAFT_CONTENT } from '../../config/zameenFormats';

const LegalInfoModal = ({ docSlug, onClose }) => {
  if (!docSlug) return null;

  const doc = LEGAL_DRAFT_CONTENT[docSlug];
  if (!doc) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-[#F7F7F7] text-[#242424] shadow-2xl border border-[#E6E6E6] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#FF792B] to-[#E56214] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-white shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/85 font-semibold truncate">
                {doc.category} • {doc.readTime}
              </p>
              <h3 id="legal-modal-title" className="font-serif text-base sm:text-lg font-bold truncate">
                {doc.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto space-y-4">
          <p className="text-sm text-[#242424] bg-white p-3.5 rounded-xl border border-[#4B8708]/30">
            {doc.excerpt}
          </p>
          <div
            className="prose prose-sm max-w-none text-[#242424] [&_h3]:font-serif [&_h3]:text-[#FF792B] [&_h3]:text-base [&_h3]:font-bold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_p]:leading-relaxed [&_p]:mb-2"
            dangerouslySetInnerHTML={{ __html: doc.body }}
          />
        </div>
      </div>
    </div>
  );
};

export default LegalInfoModal;
