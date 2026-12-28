import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Heart } from 'lucide-react';
import { weddingData } from '../data/weddingData';
import { SectionHeading } from './SectionHeading';

export function FaqsFooter() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <section id="faqs" className="paper-texture py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Good To Know"
            title="Frequently Asked Questions"
            subtitle="Everything you need to know for a smooth and joyful celebration."
          />

          <div className="mt-12 space-y-3">
            {weddingData.faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-2xl border border-[#78C6C4]/35 bg-white shadow-xs transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-editorial text-xl font-medium text-[#1E3436] sm:text-2xl">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#438F91] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-[#438F91]/15 px-6 pt-4 pb-5 text-sm leading-relaxed text-[#587173]">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="safe-bottom border-t-2 border-[#78C6C4]/60 bg-gradient-to-b from-[#CFE8E5] to-[#C2E1E6] px-5 pt-14 text-center">
        <p className="font-editorial text-4xl text-[#1E3436]">
          {weddingData.couple.groomFirst}{' '}
          <span className="italic text-[#438F91]">&amp;</span>{' '}
          {weddingData.couple.brideFirst}
        </p>
        <p className="mt-2 text-xs font-medium uppercase tracking-[0.26em] text-[#22585B]">
          {weddingData.date.shortDate}
        </p>
        {weddingData.couple.hashtag && (
          <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-[#9E7B34]">
            {weddingData.couple.hashtag}
          </p>
        )}
        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[#587173]">
          <span>Made with</span>
          <Heart className="h-3.5 w-3.5 fill-[#C39B4A] text-[#C39B4A]" />
          <span>for our family &amp; friends</span>
        </p>
      </footer>
    </>
  );
}
