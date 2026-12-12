import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  currentRoute: 'home' | 'admin';
  onNavigate: (route: 'home' | 'admin', sectionId?: string) => void;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (route: 'home' | 'admin', sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="fixed inset-x-0 top-3 z-40 px-4 sm:top-4 sm:px-6">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-6 rounded-full border border-[#0B3B36]/10 bg-white/85 px-5 shadow-[0_12px_38px_rgba(11,59,54,0.08)] backdrop-blur-md sm:h-[68px] sm:px-7">
        {/* Zone 1: Full Clinic Brand Lockup */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          aria-label="Kayal Skin, Hair and Laser Clinic — Home"
          className="flex cursor-pointer flex-col items-start text-left shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B3B36]"
        >
          <span className="font-editorial text-[21px] font-semibold leading-none tracking-[0.12em] text-[#0B3B36] whitespace-nowrap sm:text-[23px]">
            KAYAL
          </span>
          <span className="mt-1 text-[8.5px] font-semibold leading-none tracking-[0.22em] uppercase text-[#8A6D44] whitespace-nowrap sm:text-[9.5px]">
            SKIN, HAIR &amp; LASER CLINIC
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8 text-[13.5px] font-medium text-[#3F3D39]"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'treatments')}
            className="cursor-pointer py-1 transition-colors hover:text-[#0B3B36] hover:underline hover:underline-offset-8 decoration-[#C8A97E] whitespace-nowrap shrink-0"
          >
            Treatments
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'clinic-gallery')}
            className="cursor-pointer py-1 transition-colors hover:text-[#0B3B36] hover:underline hover:underline-offset-8 decoration-[#C8A97E] whitespace-nowrap shrink-0"
          >
            Clinic
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'book-appointment')}
            className="cursor-pointer py-1 transition-colors hover:text-[#0B3B36] hover:underline hover:underline-offset-8 decoration-[#C8A97E] whitespace-nowrap shrink-0"
          >
            Visit &amp; Map
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`cursor-pointer py-1 transition-colors hover:text-[#0B3B36] hover:underline hover:underline-offset-8 decoration-[#C8A97E] whitespace-nowrap shrink-0 ${
              currentRoute === 'admin' ? 'text-[#0B3B36] underline underline-offset-8' : ''
            }`}
          >
            Reception
          </button>
        </nav>

        {/* Zone 3: Single Dark Teal Pill Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          {currentRoute === 'home' ? (
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'book-appointment')}
              className="hidden sm:inline-flex cursor-pointer items-center justify-center rounded-full bg-[#0B3B36] px-5 py-2.5 text-[13px] font-medium text-[#F7F5F0] transition-colors duration-200 hover:bg-[#072B27] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B36]"
            >
              Book Visit
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleLinkClick('home')}
              className="hidden sm:inline-flex cursor-pointer items-center justify-center rounded-full border border-[#0B3B36]/25 bg-white px-5 py-2 text-[13px] font-medium text-[#0B3B36] transition-colors duration-200 hover:bg-[#0B3B36] hover:text-[#F7F5F0] whitespace-nowrap shrink-0"
            >
              Clinic Website
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0B3B36]/15 text-[#0B3B36] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Dropdown */}
      {mobileMenuOpen && (
        <div className="mx-auto mt-2 max-w-[1180px] rounded-3xl border border-[#0B3B36]/10 bg-white/95 p-4 shadow-[0_18px_40px_rgba(11,59,54,0.12)] backdrop-blur-lg md:hidden">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'treatments')}
              className="w-full cursor-pointer rounded-2xl px-4 py-3 text-left text-sm font-medium text-[#1A1A1A] hover:bg-[#F7F5F0]"
            >
              Treatments
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'clinic-gallery')}
              className="w-full cursor-pointer rounded-2xl px-4 py-3 text-left text-sm font-medium text-[#1A1A1A] hover:bg-[#F7F5F0]"
            >
              Inside Our Erode Clinic
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'book-appointment')}
              className="w-full cursor-pointer rounded-2xl px-4 py-3 text-left text-sm font-medium text-[#1A1A1A] hover:bg-[#F7F5F0]"
            >
              Book Consultation &amp; Map
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('admin')}
              className="w-full cursor-pointer rounded-2xl px-4 py-3 text-left text-sm font-medium text-[#0B3B36] hover:bg-[#F7F5F0]"
            >
              Reception Dashboard
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
