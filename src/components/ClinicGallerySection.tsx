import { useState } from 'react';
import { Expand, MapPin, Star, X } from 'lucide-react';
import { motion } from 'motion/react';
import { CLINIC_GALLERY_MEDIA, type ClinicMediaItem } from '../lib/clinic-media';
import { CLINIC_INFO } from '../types/clinic';
import { ClinicImage } from './ClinicImage';

interface PatientReview {
  id: string;
  name: string;
  locality: string;
  treatment: string;
  quote: string;
}

const ERODE_PATIENT_REVIEWS: readonly PatientReview[] = [
  {
    id: 'rev-1',
    name: 'Anitha Rajendran',
    locality: 'Sampath Nagar, Erode',
    treatment: 'Laser Hair Reduction',
    quote:
      'The doctor explained every laser fluence setting for Indian skin before starting. Five sessions in, my skin feels calm and remarkably smooth with zero irritation.',
  },
  {
    id: 'rev-2',
    name: 'Vigneshwaran P.',
    locality: 'Perundurai Road, Erode',
    treatment: 'PRP Hair Regrowth',
    quote:
      'Spotless rooms, punctual slots, and honest guidance. Shedding settled after the second PRP visit and crown density is visibly fuller at six months.',
  },
  {
    id: 'rev-3',
    name: 'Meenakshi Sundaram',
    locality: 'Thindal, Erode',
    treatment: 'Acne & Scar Removal',
    quote:
      'Years of stubborn acne marks faded steadily under a gentle clinical peel and simplified home routine. Refreshingly unhurried, trustworthy care.',
  },
];

export function ClinicGallerySection() {
  const [activePhoto, setActivePhoto] = useState<ClinicMediaItem | null>(null);

  return (
    <section
      id="clinic-gallery"
      className="scroll-mt-28 border-y border-[#C8A97E]/25 bg-[#0B3B36] py-24 text-[#F7F5F0] md:pt-28 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#C8A97E]">
              Inside Our Erode Clinic
            </p>
            <h2 className="font-editorial mt-3 text-4xl font-normal tracking-[-0.02em] text-[#F7F5F0] sm:text-5xl">
              An Atelier of Sterile{' '}
              <span className="italic text-[#C8A97E]">Calm &amp; Craft</span>
            </h2>
          </div>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLINIC_INFO.mapsQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#C8A97E]/35 px-5 py-2.5 text-xs font-medium text-[#F7F5F0] transition-colors hover:border-[#C8A97E] hover:bg-[#C8A97E]/12 whitespace-nowrap shrink-0"
          >
            <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
            <span>View clinic photos on Google Maps</span>
          </a>
        </motion.div>

        {/* Curated Masonry / Bento Gallery with Champagne-Gold Shimmer Borders */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
          {CLINIC_GALLERY_MEDIA.map((photo, idx) => (
            <motion.figure
              key={photo.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
              className={`group shimmer-gold-frame rounded-3xl p-[2px] ${photo.spanClass}`}
            >
              <button
                type="button"
                onClick={() => setActivePhoto(photo)}
                aria-label={`Inspect ${photo.title}`}
                className="relative block h-full w-full cursor-pointer overflow-hidden rounded-[calc(1.5rem-2px)] bg-[#072B27] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A97E]"
              >
                <div className={`relative w-full ${photo.aspectClass} min-h-[250px]`}>
                  <ClinicImage
                    src={photo.src}
                    fallbackSrc={photo.fallbackSrc}
                    alt={photo.title}
                    containerClassName="h-full w-full"
                    className="transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#072B27]/90 via-[#072B27]/20 to-transparent transition-opacity duration-300"
                  />

                  <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#0B3B36]/75 text-[#F7F5F0] opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </div>

                  <figcaption className="absolute right-6 bottom-5 left-6">
                    <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#C8A97E]">
                      {photo.category}
                    </p>
                    <p className="font-editorial mt-1 text-2xl font-normal text-[#F7F5F0]">
                      {photo.title}
                    </p>
                    <p className="mt-1 max-w-md text-xs leading-relaxed text-[#F7F5F0]/80 opacity-90 transition-opacity duration-200 group-hover:opacity-100">
                      {photo.caption}
                    </p>
                  </figcaption>
                </div>
              </button>
            </motion.figure>
          ))}
        </div>

        {/* Erode Patient Voices on Deep Teal */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 border-t border-[#C8A97E]/20 pt-14"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#C8A97E]">
                Patient Voices
              </p>
              <h3 className="font-editorial mt-2 text-3xl font-normal text-[#F7F5F0]">
                Trusted Across Erode
              </h3>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#F7F5F0]/80">
              <div className="flex items-center gap-0.5 text-[#C8A97E]" aria-label="4.9 out of 5 stars">
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
              </div>
              <span className="font-semibold text-[#F7F5F0] tabular-nums">
                {CLINIC_INFO.googleRating}
              </span>
              <span className="text-[#C8A97E]" aria-hidden="true">
                ·
              </span>
              <span>{CLINIC_INFO.googleReviewCount} Google Reviews</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {ERODE_PATIENT_REVIEWS.map((review) => (
              <blockquote
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-[#C8A97E]/20 bg-white/[0.03] p-6"
              >
                <p className="text-sm leading-[1.8] text-[#F7F5F0]/88">“{review.quote}”</p>
                <footer className="mt-6 border-t border-[#C8A97E]/15 pt-4">
                  <p className="font-editorial text-lg font-medium text-[#F7F5F0]">
                    {review.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#C8A97E]/90">
                    <span>{review.treatment}</span>
                    <span className="mx-1.5 text-[#F7F5F0]/35" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#F7F5F0]/65">{review.locality}</span>
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setActivePhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#C8A97E]/30 bg-[#0B3B36]"
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photo preview"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#0B3B36]/90 text-[#F7F5F0] border border-[#C8A97E]/35 hover:bg-[#072B27]"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-[16/10] w-full bg-[#072B27]">
              <ClinicImage
                src={activePhoto.src}
                fallbackSrc={activePhoto.fallbackSrc}
                alt={activePhoto.title}
                containerClassName="h-full w-full"
              />
            </div>
            <div className="flex flex-col justify-between gap-2 px-7 py-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#C8A97E]">
                  {activePhoto.category}
                </p>
                <h4 className="font-editorial mt-0.5 text-2xl font-normal text-[#F7F5F0]">
                  {activePhoto.title}
                </h4>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-[#F7F5F0]/75">
                {activePhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
