import type { ModalMode } from '../types';

interface FinalCtaSectionProps {
  onOpenModal: (mode: ModalMode) => void;
}

export function FinalCtaSection({ onOpenModal }: FinalCtaSectionProps) {
  return (
    <section
      id="contact"
      className="px-6 md:px-8 border-t border-[#232426] flex flex-col justify-center items-center text-center py-24 lg:py-[120px]"
    >
      <div className="max-w-3xl">
        <h2 className="font-display text-[42px] sm:text-[58px] lg:text-[76px] leading-[1.08] tracking-[-0.055em] font-medium text-[#e5e2e3] mb-8 text-balance">
          <span className="block">Run more clarity.</span>
          <span className="block">Move with less noise.</span>
        </h2>
        <div className="flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={() => onOpenModal('start-free')}
            className="bg-white text-black px-8 sm:px-10 py-4 rounded text-[16px] font-bold hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff]"
          >
            Start free trial
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('contact')}
            className="bg-transparent border border-[#232426] text-[#e5e2e3] px-8 sm:px-10 py-4 rounded text-[16px] hover:bg-[#1a1b1d] hover:border-[#454655] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff]"
          >
            Contact sales
          </button>
        </div>
      </div>
    </section>
  );
}
