'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQS } from '@/src/data/faqs';
import { BlurText, DecryptedText } from './reactbits';
import { playSnap } from '@/src/utils/soundEngine';

export default function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id ?? null);

  const handleToggle = (id: string) => {
    playSnap();
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="relative bg-[#080A0F] text-white py-24 md:py-28 border-t border-white/[0.09] overflow-hidden"
    >
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-[620px] mb-12">
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#FF4F00] mb-3">
            <DecryptedText text="OPERATIONAL BRIEF · CLEAR ANSWERS" />
          </p>
          <BlurText
            as="h2"
            text="Common questions."
            highlightWord="questions."
            className="font-display font-bold text-[clamp(2rem,4vw,3.1rem)] leading-[1.04] tracking-[-0.03em] text-white"
          />
        </div>

        <div
          data-testid="faq-accordion-list"
          className="border-t border-white/[0.1] divide-y divide-white/[0.1]"
        >
          {FAQS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div
                key={item.id}
                data-testid={`faq-row-${item.id}`}
                data-open={isOpen ? 'true' : 'false'}
                className={`relative transition-colors duration-200 ${
                  isOpen ? 'bg-white/[0.03]' : 'hover:bg-white/[0.015]'
                }`}
              >
                {isOpen && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[2px] bg-[#FF4F00]"
                  />
                )}
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(item.id)}
                    className="w-full text-left px-4 sm:px-6 py-5 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF4F00]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`font-mono-tabular text-xs shrink-0 ${
                          isOpen ? 'text-[#FF4F00]' : 'text-white/40'
                        }`}
                      >
                        {item.index}
                      </span>
                      <span className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                        {item.question}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`w-8 h-8 rounded-[4px] shrink-0 border flex items-center justify-center transition-all duration-200 ${
                        isOpen
                          ? 'bg-[#FF4F00] border-[#FF4F00] text-white rotate-45'
                          : 'bg-white/[0.03] border-white/15 text-white/70'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-6 pb-6 pt-1 pl-12 sm:pl-14">
                        <p className="text-sm text-white/65 leading-relaxed max-w-[68ch]">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
