import { motion } from 'motion/react';
import { CLINIC_INFO } from '../types/clinic';

const AUTHORITY_PILLARS = [
  {
    index: '01',
    title: 'US-FDA Approved Lasers',
    detail: 'Triple-wavelength diode & fractional systems calibrated for Indian skin phototypes.',
  },
  {
    index: '02',
    title: `${CLINIC_INFO.googleReviewCount} Verified Erode Reviews`,
    detail: `Rated ${CLINIC_INFO.googleRating}★ on Google by patients across Sampath Nagar, Thindal & Perundurai Road.`,
  },
  {
    index: '03',
    title: 'Dermatologist-Led Protocols',
    detail: 'Digital trichoscopy and clinical skin diagnostics precede every treatment plan.',
  },
  {
    index: '04',
    title: 'Mon–Sat · 10 AM – 8 PM',
    detail: 'Dedicated morning (10 AM–1 PM) and evening (5 PM–8 PM) consultation windows.',
  },
] as const;

export function AuthorityStrip() {
  return (
    <section
      aria-label="Clinical credentials"
      className="border-y border-[#C8A97E]/25 bg-[#0B3B36] text-[#F7F5F0]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 divide-y divide-[#C8A97E]/20 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4"
        >
          {AUTHORITY_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.index}
              className={`py-6 sm:py-4 ${
                idx > 0 ? 'lg:border-l lg:border-[#C8A97E]/20 lg:pl-8' : ''
              } ${idx < 3 ? 'lg:pr-6' : ''}`}
            >
              <p className="font-mono text-xs tracking-wider text-[#C8A97E] tabular-nums">
                {pillar.index}
              </p>
              <h2 className="font-editorial mt-2.5 text-2xl font-normal tracking-tight text-[#F7F5F0]">
                {pillar.title}
              </h2>
              <p className="mt-2 text-xs leading-[1.7] text-[#F7F5F0]/72">{pillar.detail}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
