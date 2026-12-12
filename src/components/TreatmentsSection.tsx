import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CLINIC_GALLERY_MEDIA, FEATURED_LASER_MEDIA } from '../lib/clinic-media';
import { TREATMENTS, type TreatmentCategory, type TreatmentItem } from '../types/clinic';
import { ClinicImage } from './ClinicImage';

interface TreatmentsSectionProps {
  selectedConcern: string;
  onSelectTreatment: (treatment: TreatmentCategory) => void;
}

function CardWatermarkMotif({ index }: { index: number }) {
  if (index === 0) {
    // Radiance arcs for Card 01 (Deep Forest Teal)
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        fill="none"
        className="pointer-events-none absolute -top-10 -right-10 h-56 w-56 text-[#D4AF37]/[0.08]"
      >
        <circle cx="110" cy="110" r="95" stroke="currentColor" strokeWidth="1" />
        <circle cx="110" cy="110" r="68" stroke="currentColor" strokeWidth="1" />
        <circle cx="110" cy="110" r="40" stroke="currentColor" strokeWidth="1" />
        <path d="M110 8V212M8 110H212" stroke="currentColor" strokeWidth="0.75" />
      </svg>
    );
  }
  if (index === 1) {
    // Delicate cellular radiance geometry for Card 02 (Warm Champagne Silk)
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        fill="none"
        className="pointer-events-none absolute -right-8 -bottom-8 h-48 w-48 text-[#9E8156]/[0.08]"
      >
        <path
          d="M100 16C146 16 184 54 184 100C184 146 146 184 100 184"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M100 42C132 42 158 68 158 100C158 132 132 158 100 158"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M36 164L164 36"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />
      </svg>
    );
  }
  if (index === 2) {
    // Abstract organic flowing wave/line art for Card 03 (Soft Clinical Sage)
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 240 160"
        fill="none"
        className="pointer-events-none absolute -right-4 -bottom-4 h-40 w-56 text-[#0B3B36]/[0.08]"
      >
        <path
          d="M10 130C55 95 95 145 145 95C180 60 205 30 235 20"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M25 148C70 112 110 155 160 112C195 82 215 58 238 45"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M50 156C95 128 135 156 180 124C208 104 222 86 240 72"
          stroke="currentColor"
          strokeWidth="0.9"
        />
      </svg>
    );
  }
  if (index === 3) {
    // Botanical petal line stroke for Card 04 (Soft Rose-Alabaster)
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        fill="none"
        className="pointer-events-none absolute -right-6 -bottom-6 h-44 w-44 text-[#9A6B62]/[0.09]"
      >
        <path
          d="M40 168C45 102 95 45 168 34C158 108 104 162 40 168Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path d="M40 168C84 124 122 84 168 34" stroke="currentColor" strokeWidth="0.9" />
        <path d="M88 120C106 116 124 106 138 92" stroke="currentColor" strokeWidth="0.8" />
      </svg>
    );
  }
  // Concentric dermatology lens strokes for Card 05 (Frosted Glass)
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      fill="none"
      className="pointer-events-none absolute -right-8 -bottom-8 h-44 w-44 text-[#0B3B36]/[0.07]"
    >
      <circle cx="115" cy="115" r="72" stroke="currentColor" strokeWidth="1" />
      <circle cx="115" cy="115" r="46" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
      <circle cx="115" cy="115" r="20" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function TreatmentsSection({
  selectedConcern,
  onSelectTreatment,
}: TreatmentsSectionProps) {
  const [drawerItem, setDrawerItem] = useState<TreatmentItem | null>(null);

  useEffect(() => {
    if (!drawerItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerItem]);

  const handleBookFromDrawer = (treatment: TreatmentCategory) => {
    setDrawerItem(null);
    onSelectTreatment(treatment);
  };

  // Soft skincare botanical backdrop behind Clinical Specialties
  const sectionBackdrop = CLINIC_GALLERY_MEDIA[3];

  return (
    <section
      id="treatments"
      className="relative scroll-mt-28 overflow-hidden bg-[#F7F5F0] py-24 md:pt-28 lg:py-28"
    >
      {/* Layered Soft-Transparency Botanical / Skincare Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      >
        <img
          src={sectionBackdrop.fallbackSrc}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full scale-105 object-cover opacity-45 blur-[1.5px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5F0]/92 via-[#F7F5F0]/78 to-[#F7F5F0]/95" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D44]">
              Clinical Specialties
            </p>
            <h2 className="font-editorial mt-3 text-4xl font-normal tracking-[-0.02em] text-[#1A1A1A] sm:text-5xl">
              Bespoke Skin, Hair &amp; Laser{' '}
              <span className="italic text-[#0B3B36]">Treatments</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-[1.75] text-[#4F4C46]">
            Select any specialty to inspect the clinical protocol in detail, or pre-fill your
            consultation request in one click.
          </p>
        </motion.div>

        {/* Curated Colorful Luxury Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-12">
          {TREATMENTS.map((item, idx) => {
            const isSelected = selectedConcern === item.title;
            const isDarkTealCard = idx === 0;
            const isChampagneCard = idx === 1;
            const isSageCard = idx === 2;
            const isRoseCard = idx === 3;
            const isFrostedGlassCard = idx === 4;

            const spanClass =
              idx === 0
                ? 'md:col-span-7'
                : idx === 1
                  ? 'md:col-span-5'
                  : 'md:col-span-4';

            const surfaceClass = isDarkTealCard
              ? 'bg-[#0B3B36] text-[#F7F5F0] border-[#D4AF37]/35 shadow-[0_22px_55px_rgba(11,59,54,0.18)]'
              : isChampagneCard
                ? 'bg-[#FAF1E6] text-[#1A1A1A] border-[#C8A97E]/45 hover:border-[#C8A97E]'
                : isSageCard
                  ? 'bg-[#EBF5F2] text-[#1A1A1A] border-[#0B3B36]/16 hover:border-[#0B3B36]/38'
                  : isRoseCard
                    ? 'bg-[#F9F0EE] text-[#1A1A1A] border-[#C8A97E]/38 hover:border-[#B98F84]'
                    : 'bg-white/75 backdrop-blur-md text-[#1A1A1A] border-[#0B3B36]/15 hover:border-[#0B3B36]/35';

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => setDrawerItem(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDrawerItem(item);
                  }
                }}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_52px_rgba(11,59,54,0.10)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B36] ${spanClass} ${surfaceClass} ${
                  isSelected && !isDarkTealCard ? 'ring-1 ring-[#0B3B36]' : ''
                } ${isSelected && isDarkTealCard ? 'ring-1 ring-[#D4AF37]' : ''}`}
              >
                {/* Card 02: Subtle radial champagne silk glow */}
                {isChampagneCard && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.20)_0%,rgba(250,241,230,0)_70%)]"
                  />
                )}

                {/* Card 04: Refined inner editorial hairline frame */}
                {isRoseCard && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-[1.2rem] border border-[#C8A97E]/25"
                  />
                )}

                {/* Card 05: Subtle teal-to-gold top accent bar */}
                {isFrostedGlassCard && (
                  <div
                    aria-hidden="true"
                    className="h-[3px] w-full bg-gradient-to-r from-[#0B3B36] via-[#0F766E] to-[#D4AF37]"
                  />
                )}

                {/* Subtle decorative line-art motif watermark */}
                <CardWatermarkMotif index={idx} />

                <div
                  className={
                    isDarkTealCard
                      ? 'relative z-10 grid h-full grid-cols-1 sm:grid-cols-12'
                      : 'relative z-10 flex h-full flex-col justify-between'
                  }
                >
                  {/* Text Content */}
                  <div
                    className={`flex flex-col justify-between p-7 sm:p-8 ${
                      isDarkTealCard ? 'sm:col-span-7' : 'h-full'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`font-mono text-xs font-medium tracking-wider tabular-nums ${
                            isDarkTealCard ? 'text-[#D4AF37]' : 'text-[#9E8156]'
                          }`}
                        >
                          {item.index}
                        </span>
                        <span
                          className={`text-[11px] font-medium tracking-[0.12em] uppercase ${
                            isDarkTealCard ? 'text-[#C8A97E]/90' : 'text-[#595650]'
                          }`}
                        >
                          {item.kicker}
                        </span>
                      </div>

                      <h3
                        className={`font-editorial mt-5 text-[28px] font-normal leading-[1.15] transition-colors sm:text-3xl ${
                          isDarkTealCard
                            ? 'text-white'
                            : 'text-[#1A1A1A] group-hover:text-[#0B3B36]'
                        }`}
                      >
                        {item.title}
                      </h3>

                      <p
                        className={`mt-3.5 text-sm leading-[1.75] ${
                          isDarkTealCard ? 'text-[#F7F5F0]/80' : 'text-[#4F4C46]'
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>

                    <div
                      className={`mt-7 border-t pt-5 ${
                        isDarkTealCard ? 'border-[#D4AF37]/25' : 'border-[#0B3B36]/12'
                      }`}
                    >
                      <p
                        className={`text-xs ${
                          isDarkTealCard ? 'text-[#F7F5F0]/75' : 'text-[#595650]'
                        }`}
                      >
                        <span
                          className={`font-medium ${
                            isDarkTealCard ? 'text-white' : 'text-[#1A1A1A]'
                          }`}
                        >
                          {item.sessions}
                        </span>
                        <span
                          className={`mx-2 ${
                            isDarkTealCard ? 'text-[#D4AF37]' : 'text-[#C8A97E]'
                          }`}
                          aria-hidden="true"
                        >
                          ·
                        </span>
                        <span>{item.downtime}</span>
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            isDarkTealCard ? 'text-[#D4AF37]' : 'text-[#0B3B36]'
                          }`}
                        >
                          <span>Explore Protocol</span>
                          <ArrowUpRight
                            className={`h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                              isDarkTealCard ? 'text-[#FFF4D2]' : 'text-[#9E8156]'
                            }`}
                            aria-hidden="true"
                          />
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTreatment(item.title);
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            isDarkTealCard
                              ? isSelected
                                ? 'bg-[#D4AF37] text-[#0B3B36]'
                                : 'border border-[#D4AF37]/50 bg-white/[0.06] text-[#FFF4D2] hover:bg-[#D4AF37] hover:text-[#0B3B36]'
                              : isSelected
                                ? 'bg-[#0B3B36] text-[#F7F5F0]'
                                : 'border border-[#0B3B36]/22 bg-white/85 text-[#0B3B36] hover:bg-[#0B3B36] hover:text-[#F7F5F0]'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check
                                className={`h-3 w-3 ${
                                  isDarkTealCard ? 'text-[#0B3B36]' : 'text-[#C8A97E]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>Selected</span>
                            </>
                          ) : (
                            <span>Book Treatment</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Shimmer-Gold-Framed Flagship Laser Suite Photography Panel on Card 01 */}
                  {isDarkTealCard && (
                    <div className="flex items-stretch p-4 pt-0 sm:col-span-5 sm:p-5 sm:pl-0">
                      <div className="shimmer-gold-frame w-full rounded-2xl p-[2px]">
                        <div className="relative h-full min-h-[210px] w-full overflow-hidden rounded-[calc(1rem-2px)] bg-[#072B27]">
                          <ClinicImage
                            src={FEATURED_LASER_MEDIA.src}
                            fallbackSrc={FEATURED_LASER_MEDIA.fallbackSrc}
                            alt={FEATURED_LASER_MEDIA.alt}
                            containerClassName="h-full w-full"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Luxury Slide-Over Treatment Detail Drawer */}
      <AnimatePresence>
        {drawerItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDrawerItem(null)}
            className="fixed inset-0 z-50 flex justify-end bg-[#0B3B36]/55 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={drawerItem.title}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-[#C8A97E]/30 bg-[#F7F5F0] p-7 sm:p-9"
            >
              <div>
                <div className="flex items-center justify-between gap-4 border-b border-[#0B3B36]/12 pb-5">
                  <p className="font-mono text-xs tracking-wider text-[#9E8156]">
                    {drawerItem.index} · {drawerItem.kicker}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDrawerItem(null)}
                    aria-label="Close treatment details"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0B3B36]/15 bg-white text-[#0B3B36] transition-colors hover:bg-[#0B3B36] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="font-editorial mt-6 text-4xl font-normal text-[#1A1A1A]">
                  {drawerItem.title}
                </h3>

                <p className="mt-4 text-sm leading-[1.8] text-[#595650]">
                  {drawerItem.description}
                </p>

                <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-[#0B3B36]/12 py-5 text-xs">
                  <div>
                    <dt className="text-[#8A6D44]">Recommended Cadence</dt>
                    <dd className="mt-1 font-medium text-[#1A1A1A]">{drawerItem.sessions}</dd>
                  </div>
                  <div>
                    <dt className="text-[#8A6D44]">Recovery Window</dt>
                    <dd className="mt-1 font-medium text-[#1A1A1A]">{drawerItem.downtime}</dd>
                  </div>
                </dl>

                <div className="mt-6">
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0B3B36]">
                    Ideal For
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#595650]">
                    {drawerItem.idealFor}
                  </p>
                </div>

                <div className="mt-6">
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0B3B36]">
                    In-Clinic Protocol
                  </p>
                  <ol className="mt-3 space-y-3">
                    {drawerItem.protocolSteps.map((step, i) => (
                      <li key={step} className="flex items-start gap-3 text-sm text-[#1A1A1A]">
                        <span className="mt-0.5 font-mono text-xs text-[#9E8156] tabular-nums">
                          0{i + 1}
                        </span>
                        <span className="leading-relaxed text-[#595650]">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-6 rounded-2xl border border-[#0B3B36]/12 bg-white p-5">
                  <p className="text-xs font-semibold text-[#0B3B36]">Expected Clinical Outcome</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#595650]">
                    {drawerItem.clinicalOutcome}
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-[#0B3B36]/12 pt-6">
                <button
                  type="button"
                  onClick={() => handleBookFromDrawer(drawerItem.title)}
                  className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0B3B36] px-6 py-3.5 text-sm font-medium text-[#F7F5F0] transition-colors hover:bg-[#072B27]"
                >
                  <span>Pre-Fill &amp; Book {drawerItem.title}</span>
                  <ArrowRight className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
