'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import { buildWhatsAppUrl } from '@/src/data/company';
import { playTick } from '@/src/utils/soundEngine';

export default function WhatsAppFloat() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const href = buildWhatsAppUrl(
    'Hello AS Express, I need assistance with a courier pickup or shipping rate from New Delhi.',
  );

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playTick()}
          aria-label="Chat with AS Express on WhatsApp (+91 98216 53029)"
          className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-[4px] bg-[#0A0C12]/92 backdrop-blur-xl text-white border border-white/15 shadow-[0_14px_32px_-10px_rgba(0,0,0,0.85)] hover:border-[#FF4F00] hover:bg-[#10141F] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F00]"
        >
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF4F00] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF4F00]" />
          </span>
          <MessageSquare
            className="w-3.5 h-3.5 text-white/75 group-hover:text-[#FF4F00] shrink-0 transition-colors"
            aria-hidden="true"
          />
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] whitespace-nowrap">
            Direct Desk
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
