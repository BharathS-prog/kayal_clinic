import { ArrowRight, MessageCircle, Phone, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { CLINIC_GALLERY_MEDIA, HERO_MEDIA } from '../lib/clinic-media';
import { CLINIC_INFO, buildWhatsAppUrl } from '../types/clinic';
import { ClinicImage } from './ClinicImage';

interface HeroSectionProps {
  onBookClick: () => void;
}

export function HeroSection({ onBookClick }: HeroSectionProps) {
  const whatsappHref = buildWhatsAppUrl(
    CLINIC_INFO.whatsappNumberE164,
    'Hello Kayal Skin, Hair and Laser Clinic, I would like to book a consultation at your Sampath Nagar, Erode clinic.',
  );

  // Softly lit clinical architectural backdrop layered beneath the warm alabaster veil
  const heroBackdrop = CLINIC_GALLERY_MEDIA[0];

  return (
    <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#F7F5F0] pt-32 pb-16 md:pt-36 lg:pb-24">
      {/* Layered Soft-Transparency Spa/Clinic Background Image */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      >
        <img
          src={heroBackdrop.fallbackSrc}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full scale-105 object-cover opacity-45 blur-[1px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5F0]/90 via-[#F7F5F0]/75 to-[#F7F5F0]/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F7F5F0]/88 via-[#F7F5F0]/55 to-[#F7F5F0]/35" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Asymmetric Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D44]">
              Sampath Nagar, Erode · Clinical Dermatology &amp; Laser Atelier
            </p>

            <h1 className="font-editorial mt-5 text-5xl font-normal leading-[1.04] tracking-[-0.025em] text-[#1A1A1A] sm:text-6xl md:text-7xl">
              Clinical Precision.
              <span className="mt-1 block italic font-normal text-[#0B3B36]">
                Timeless Radiance.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-[1.75] text-[#45423D] sm:text-[17px]">
              Kayal Skin, Hair and Laser Clinic unites specialist dermatology with US-FDA approved
              laser technology and unhurried personal care—located at{' '}
              <span className="font-medium text-[#1A1A1A]">
                B91, Sampath Nagar Main Road, Opp. Pazhamudir Nilayam, Erode
              </span>
              .
            </p>

            {/* Primary & Secondary Luxury CTAs */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBookClick}
                className="group inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#0B3B36] px-7 py-3.5 text-sm font-medium text-[#F7F5F0] shadow-[0_12px_30px_rgba(11,59,54,0.18)] transition-all duration-200 hover:bg-[#072B27] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B36]"
              >
                <span>Book Skin &amp; Hair Visit</span>
                <ArrowRight
                  className="h-4 w-4 text-[#C8A97E] transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full border border-[#0B3B36]/22 bg-white/80 px-6 py-3.5 text-sm font-medium text-[#0B3B36] backdrop-blur-xs transition-colors duration-200 hover:border-[#0B3B36] hover:bg-white whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4 text-[#0B3B36]" aria-hidden="true" />
                <span>WhatsApp Desk</span>
              </a>
            </div>

            {/* Quiet Reception Line */}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#0B3B36]/15 pt-6 text-xs text-[#4F4C46] sm:text-sm">
              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex items-center gap-2 font-medium text-[#1A1A1A] transition-colors hover:text-[#0B3B36]"
              >
                <Phone className="h-3.5 w-3.5 text-[#9E8156]" aria-hidden="true" />
                <span className="tabular-nums">{CLINIC_INFO.phoneDisplay}</span>
              </a>
              <span className="text-[#C8A97E]" aria-hidden="true">
                ·
              </span>
              <span>{CLINIC_INFO.hoursShort}</span>
              <span className="text-[#C8A97E]" aria-hidden="true">
                ·
              </span>
              <span>Specialist Dermatologists</span>
            </div>
          </motion.div>

          {/* Right Tall Arch-Framed Editorial Visual with Shimmering Champagne-Gold Border */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-[460px] lg:max-w-none">
              <div className="shimmer-gold-frame rounded-t-[13rem] rounded-b-[2rem] p-[2px]">
                <div className="relative overflow-hidden rounded-t-[calc(13rem-2px)] rounded-b-[calc(2rem-2px)] bg-[#EAE6DC]">
                  <div className="aspect-[3/4] w-full">
                    <ClinicImage
                      src={HERO_MEDIA.src}
                      fallbackSrc={HERO_MEDIA.fallbackSrc}
                      alt={HERO_MEDIA.alt}
                      priority
                      containerClassName="h-full w-full"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Subtle bottom scrim for floating dark-glass rating card */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0B3B36]/65 via-[#0B3B36]/15 to-transparent"
                  />

                  {/* Floating Dark-Glass Rating Card */}
                  <div className="absolute right-4 bottom-4 left-4 rounded-2xl border border-[#C8A97E]/35 bg-[#0B3B36]/84 px-5 py-4 text-[#F7F5F0] backdrop-blur-md sm:right-5 sm:bottom-5 sm:left-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Star
                          className="h-4 w-4 fill-[#D4AF37] text-[#D4AF37] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium tracking-tight tabular-nums">
                          {CLINIC_INFO.googleRating}★ Google Rated
                        </span>
                      </div>
                      <span className="text-xs font-medium text-[#D4AF37] tabular-nums">
                        {CLINIC_INFO.googleReviewCount} Erode Patients
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#F7F5F0]/78">
                      US-FDA Approved Laser Tech · Personalized Dermatology
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
