import { MessageCircle, Phone } from 'lucide-react';
import { CLINIC_INFO, buildWhatsAppUrl } from '../types/clinic';

export function MobileStickyBar() {
  const whatsappUrl = buildWhatsAppUrl(
    CLINIC_INFO.whatsappNumberE164,
    'Hello Kayal Skin, Hair and Laser Clinic, I would like to book an appointment.',
  );

  return (
    <div
      aria-label="Quick contact bar"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#0B3B36]/12 bg-[#F7F5F0]/95 px-3 py-2 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <a
          href={CLINIC_INFO.phoneHref}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#0B3B36]/20 bg-white px-3 py-2 text-xs font-semibold text-[#0B3B36] whitespace-nowrap"
        >
          <Phone className="h-3.5 w-3.5 text-[#9E8156]" aria-hidden="true" />
          <span>Call Clinic</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#0B3B36] px-3 py-2 text-xs font-semibold text-[#F7F5F0] whitespace-nowrap"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
