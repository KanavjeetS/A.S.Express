'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { COMPANY, buildWhatsAppUrl } from '@/src/data/company';
import {
  CONTACT_LIMITS,
  INQUIRY_TYPES,
  buildContactWhatsAppUrl,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
  type InquiryType,
} from '@/src/utils/logisticsLogic';
import {
  BlurText,
  DecryptedText,
  SpecularButton,
  SpotlightCard,
} from './reactbits';
import { playSnap, playTick } from '@/src/utils/soundEngine';

const INITIAL_FORM: ContactFormValues = {
  name: '',
  email: '',
  phone: '',
  inquiryType: 'Get a Quote',
  awbNumber: '',
  message: '',
};

// Visual order of the fields, used to focus the first one with an error.
const CONTACT_FIELD_ORDER: readonly (keyof ContactFormErrors)[] = [
  'name',
  'phone',
  'email',
  'message',
];

interface SubmittedConfirmation {
  ticketId: string;
  name: string;
  inquiryType: InquiryType;
  whatsappUrl: string;
}

export default function ContactHub() {
  const [form, setForm] = useState<ContactFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [toast, setToast] = useState<SubmittedConfirmation | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 9000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `AS Express ${COMPANY.address}`,
  )}`;

  const handleFieldChange = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof ContactFormErrors]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof ContactFormErrors];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateContactForm(form);
    if (!validation.valid) {
      playTick();
      setErrors(validation.errors);
      const firstInvalid = CONTACT_FIELD_ORDER.find(
        (field) => validation.errors[field],
      );
      if (firstInvalid) {
        formRef.current
          ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
          ?.focus();
      }
      return;
    }

    playSnap();
    const ticketSuffix = String(Date.now()).slice(-5);
    setToast({
      ticketId: `ASE-DEL-${ticketSuffix}`,
      name: form.name.trim(),
      inquiryType: form.inquiryType,
      whatsappUrl: buildContactWhatsAppUrl(form),
    });
    setErrors({});
    setForm(INITIAL_FORM);
  };

  return (
    <section
      id="contact"
      aria-label="Contact and Pickup Desk"
      className="relative bg-[#06070A] text-white py-24 md:py-32 border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-[640px] mb-12">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#FF4F00] mb-3">
            <DecryptedText text="SARAI JULLENA HUB · NEW DELHI" />
          </p>
          <BlurText
            as="h2"
            text="Ready when your cargo is."
            highlightWord="cargo"
            className="font-display font-bold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] tracking-[-0.03em] text-white"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Direct Hub Info (5 cols) */}
          <SpotlightCard className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-2xl font-bold text-white">
                Direct New Delhi Desk
              </h3>
              <p className="mt-2.5 text-sm text-white/60 leading-relaxed">
                Call, WhatsApp, or visit our Sarai Jullena hub for instant
                domestic and international dispatch.
              </p>

              <ul className="mt-8 space-y-5 border-t border-white/10 pt-7">
                <li>
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playTick()}
                    className="group flex items-start gap-3.5"
                  >
                    <span className="w-10 h-10 rounded-[4px] bg-white/[0.04] border border-white/12 group-hover:border-[#FF4F00] flex items-center justify-center shrink-0 transition-colors">
                      <MapPin
                        className="w-4 h-4 text-[#FF4F00]"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <span className="block font-mono-tabular text-[10px] uppercase tracking-wider text-white/45">
                        Head Office
                      </span>
                      <span className="mt-1 block text-sm text-white/85 group-hover:text-[#FF4F00] transition-colors leading-relaxed">
                        {COMPANY.address}
                      </span>
                    </div>
                  </a>
                </li>

                <li>
                  <a
                    href={COMPANY.phoneHref}
                    onClick={() => playTick()}
                    className="group flex items-start gap-3.5"
                  >
                    <span className="w-10 h-10 rounded-[4px] bg-white/[0.04] border border-white/12 group-hover:border-[#FF4F00] flex items-center justify-center shrink-0 transition-colors">
                      <Phone
                        className="w-4 h-4 text-[#FF4F00]"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <span className="block font-mono-tabular text-[10px] uppercase tracking-wider text-white/45">
                        Phone &amp; WhatsApp
                      </span>
                      <span className="mt-1 block font-mono-tabular text-base text-white group-hover:text-[#FF4F00] transition-colors">
                        {COMPANY.phone}
                      </span>
                    </div>
                  </a>
                </li>

                <li>
                  <a
                    href={COMPANY.emailHref}
                    onClick={() => playTick()}
                    className="group flex items-start gap-3.5"
                  >
                    <span className="w-10 h-10 rounded-[4px] bg-white/[0.04] border border-white/12 group-hover:border-[#FF4F00] flex items-center justify-center shrink-0 transition-colors">
                      <Mail
                        className="w-4 h-4 text-[#FF4F00]"
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <span className="block font-mono-tabular text-[10px] uppercase tracking-wider text-white/45">
                        Email
                      </span>
                      <span className="mt-1 block font-mono-tabular text-sm text-white/85 group-hover:text-[#FF4F00] transition-colors">
                        {COMPANY.email}
                      </span>
                    </div>
                  </a>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              <a
                href={buildWhatsAppUrl(
                  'Hello AS Express, I would like to schedule a pickup or get a shipping quote.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playSnap()}
                className="block"
              >
                <SpecularButton variant="glass" className="w-full py-3 text-xs">
                  <MessageCircle
                    className="w-4 h-4 text-[#FF4F00]"
                    aria-hidden="true"
                  />
                  <span>Chat Directly on WhatsApp</span>
                </SpecularButton>
              </a>
            </div>
          </SpotlightCard>

          {/* Right Minimalist Form (7 cols) */}
          <SpotlightCard
            spotlightColor="rgba(255, 79, 0, 0.1)"
            className="lg:col-span-7 p-7 sm:p-9"
          >
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-tabular text-[11px] uppercase tracking-wider text-white/55 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    maxLength={CONTACT_LIMITS.name}
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={
                      errors.name ? 'contact-name-error' : undefined
                    }
                    type="text"
                    value={form.name}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    placeholder="Rahul Mehta"
                    className="w-full rounded-[4px] bg-white/[0.05] border border-white/12 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF4F00]"
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      className="mt-1 text-xs text-[#F87171] flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block font-mono-tabular text-[11px] uppercase tracking-wider text-white/55 mb-1.5"
                  >
                    Phone / WhatsApp
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    autoComplete="tel"
                    maxLength={CONTACT_LIMITS.phone}
                    aria-invalid={errors.phone ? true : undefined}
                    aria-describedby={
                      errors.phone ? 'contact-phone-error' : undefined
                    }
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full rounded-[4px] bg-white/[0.05] border border-white/12 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF4F00]"
                  />
                  {errors.phone && (
                    <p
                      id="contact-phone-error"
                      className="mt-1 text-xs text-[#F87171] flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-tabular text-[11px] uppercase tracking-wider text-white/55 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    autoComplete="email"
                    maxLength={CONTACT_LIMITS.email}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={
                      errors.email ? 'contact-email-error' : undefined
                    }
                    type="email"
                    value={form.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-[4px] bg-white/[0.05] border border-white/12 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF4F00]"
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      className="mt-1 text-xs text-[#F87171] flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-type"
                    className="block font-mono-tabular text-[11px] uppercase tracking-wider text-white/55 mb-1.5"
                  >
                    Inquiry Type
                  </label>
                  <select
                    id="contact-type"
                    name="inquiryType"
                    value={form.inquiryType}
                    onChange={(e) =>
                      handleFieldChange(
                        'inquiryType',
                        e.target.value as InquiryType,
                      )
                    }
                    className="w-full rounded-xl bg-white/[0.05] border border-white/12 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF4F00] cursor-pointer"
                  >
                    {INQUIRY_TYPES.map((t) => (
                      <option
                        key={t}
                        value={t}
                        className="bg-[#0D1017] text-white"
                      >
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono-tabular text-[11px] uppercase tracking-wider text-white/55 mb-1.5"
                >
                  Shipment Details (Origin, Destination &amp; Weight)
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  maxLength={CONTACT_LIMITS.message}
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={
                    errors.message ? 'contact-message-error' : undefined
                  }
                  rows={3}
                  value={form.message}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  placeholder="e.g. 12 kg commercial parcel from New Delhi to London..."
                  className="w-full rounded-xl bg-white/[0.05] border border-white/12 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF4F00] resize-none"
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    className="mt-1 text-xs text-[#F87171] flex items-center gap-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono-tabular text-[11px] text-white/45">
                  {COMPANY.operatingHours}
                </span>
                <SpecularButton
                  type="submit"
                  variant="primary"
                  className="px-7 py-3"
                >
                  <span>Send Request</span>
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </SpecularButton>
              </div>
            </form>

            <div role="status" aria-live="polite">
              <AnimatePresence>
                {toast && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="mt-5 rounded-2xl bg-[#FF4F00]/12 border border-[#FF4F00]/45 p-4 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="w-5 h-5 text-[#FF4F00] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-white">
                          Request Logged ({toast.ticketId})
                        </p>
                        <p className="text-xs text-white/70 mt-0.5">
                          Thank you, {toast.name}. You can also forward this
                          directly on WhatsApp for immediate dispatch.
                        </p>
                        <a
                          href={toast.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block font-mono-tabular text-xs text-[#FF4F00] underline underline-offset-4"
                        >
                          Open in WhatsApp →
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setToast(null)}
                      aria-label="Dismiss confirmation"
                      className="text-white/60 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
