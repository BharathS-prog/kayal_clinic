import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthorityStrip } from './components/AuthorityStrip';
import { BookingSection } from './components/BookingSection';
import { ClinicGallerySection } from './components/ClinicGallerySection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MobileStickyBar } from './components/MobileStickyBar';
import { TreatmentsSection } from './components/TreatmentsSection';
import type { ConcernCategory, PreferredSlot, TreatmentCategory } from './types/clinic';

function resolveRouteFromPath(pathname: string): 'home' | 'admin' {
  return pathname.startsWith('/admin') ? 'admin' : 'home';
}

export default function App() {
  const [route, setRoute] = useState<'home' | 'admin'>(() =>
    resolveRouteFromPath(window.location.pathname),
  );
  // Admin Bearer token is kept strictly in JS/React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [selectedConcern, setSelectedConcern] = useState<ConcernCategory>('Laser Hair Reduction');
  const [selectedSlot, setSelectedSlot] = useState<PreferredSlot>('Morning: 10 AM – 1 PM');

  useEffect(() => {
    const handlePopState = () => {
      setRoute(resolveRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const scrollToSection = useCallback((sectionId?: string) => {
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  const handleNavigate = useCallback(
    (nextRoute: 'home' | 'admin', sectionId?: string) => {
      const targetPath = nextRoute === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      setRoute(nextRoute);

      if (nextRoute === 'home') {
        window.setTimeout(() => scrollToSection(sectionId), 30);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [scrollToSection],
  );

  const handleSelectTreatment = useCallback(
    (treatment: TreatmentCategory) => {
      setSelectedConcern(treatment);
      scrollToSection('book-appointment');
    },
    [scrollToSection],
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1A1A1A]">
      <Header currentRoute={route} onNavigate={handleNavigate} />

      {route === 'admin' ? (
        <AdminDashboard
          token={adminToken}
          onAuthToken={setAdminToken}
          onBackToSite={() => handleNavigate('home')}
        />
      ) : (
        <>
          <main>
            <HeroSection onBookClick={() => scrollToSection('book-appointment')} />
            <AuthorityStrip />
            <TreatmentsSection
              selectedConcern={selectedConcern}
              onSelectTreatment={handleSelectTreatment}
            />
            <ClinicGallerySection />
            <BookingSection
              selectedConcern={selectedConcern}
              selectedSlot={selectedSlot}
              onSelectConcern={setSelectedConcern}
              onSelectSlot={setSelectedSlot}
            />
          </main>
          <Footer onNavigate={handleNavigate} />
          <MobileStickyBar />
        </>
      )}
    </div>
  );
}
