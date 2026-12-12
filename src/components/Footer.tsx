import { MessageCircle, Phone } from 'lucide-react';
import { CLINIC_INFO, buildWhatsAppUrl } from '../types/clinic';

interface FooterProps {
  onNavigate: (route: 'home' | 'admin', sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    CLINIC_INFO.whatsappNumberE164,
    'Hello Kayal Skin, Hair and Laser Clinic, I would like to enquire about an appointment.',
  );

  return (
    <footer className="border-t border-[#C8A97E]/25 bg-[#0B3B36] pt-16 pb-24 text-[#F7F5F0] md:pb-12">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex flex-col items-start">
              <p className="font-editorial text-3xl font-medium leading-none tracking-[0.12em] text-[#F7F5F0]">
                KAYAL
              </p>
              <p className="mt-1.5 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C8A97E]">
                SKIN, HAIR &amp; LASER CLINIC
              </p>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-[1.75] text-[#F7F5F0]/72">
              Specialist dermatology, US-FDA approved diode laser care, and clinical hair
              restoration in Sampath Nagar, Erode.
            </p>
          </div>

          {/* Address & Hours */}
          <div className="md:col-span-4">
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#C8A97E]">
              Erode Clinic
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#F7F5F0]/85">
              {CLINIC_INFO.addressLine1}
              <br />
              {CLINIC_INFO.addressLine2}
              <br />
              {CLINIC_INFO.cityStatePin}
            </p>
            <p className="mt-3 text-xs text-[#F7F5F0]/65 tabular-nums">{CLINIC_INFO.hoursFull}</p>
          </div>

          {/* Contact & Navigation */}
          <div className="md:col-span-3">
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#C8A97E]">
              Direct Desk
            </p>
            <div className="mt-3 flex flex-col gap-2.5 text-sm">
              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex items-center gap-2 text-[#F7F5F0] transition-colors hover:text-[#C8A97E] tabular-nums"
              >
                <Phone className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                <span>{CLINIC_INFO.phoneDisplay}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#F7F5F0]/85 transition-colors hover:text-[#C8A97E]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                <span>WhatsApp Consultation</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#C8A97E]/18 pt-6 text-xs text-[#F7F5F0]/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {CLINIC_INFO.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('home', 'treatments')}
              className="cursor-pointer transition-colors hover:text-[#F7F5F0]"
            >
              Treatments
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'clinic-gallery')}
              className="cursor-pointer transition-colors hover:text-[#F7F5F0]"
            >
              Clinic Gallery
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'book-appointment')}
              className="cursor-pointer transition-colors hover:text-[#F7F5F0]"
            >
              Book Visit
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="cursor-pointer font-medium text-[#C8A97E] transition-colors hover:text-[#F7F5F0]"
            >
              Reception Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
