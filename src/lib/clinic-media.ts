export interface ClinicMediaItem {
  id: string;
  /**
   * Drop your real Google Maps clinic photos into `public/images/clinic-1.jpg` ... `clinic-4.jpg`.
   * The UI automatically renders your real clinic photo as soon as the file exists,
   * and seamlessly displays our curated architectural fallback otherwise.
   */
  src: string;
  fallbackSrc: string;
  title: string;
  caption: string;
  category: string;
  spanClass: string;
  aspectClass: string;
}

export const HERO_MEDIA = {
  src: '/images/clinic-hero.jpg',
  fallbackSrc: '/src/assets/images/arch_hero_atelier_1797003238828.jpg',
  alt: 'Kayal Skin, Hair and Laser Clinic sunlit travertine consultation and skincare alcove in Sampath Nagar, Erode',
} as const;

export const FEATURED_LASER_MEDIA = {
  src: '/images/clinic-laser-feature.jpg',
  fallbackSrc: '/src/assets/images/hero_dermatology_suite_1796997589584.jpg',
  alt: 'Kayal Clinic private US-FDA approved medical diode laser suite in Erode',
} as const;

export const CLINIC_GALLERY_MEDIA: readonly ClinicMediaItem[] = [
  {
    id: 'clinic-reception',
    src: '/images/clinic-1.jpg',
    fallbackSrc: '/src/assets/images/clinic_reception_erode_1796997592069.jpg',
    title: 'Reception & Patient Lounge',
    caption: 'Calm architectural welcome at B91, Sampath Nagar Main Road, Opp. Pazhamudir Nilayam.',
    category: 'Arrival',
    spanClass: 'md:col-span-7',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'clinic-laser-suite',
    src: '/images/clinic-2.jpg',
    fallbackSrc: '/src/assets/images/clinic_laser_room_1796997593448.jpg',
    title: 'US-FDA Laser Procedure Suite',
    caption: 'Private diode & fractional laser room calibrated for Indian skin phototypes.',
    category: 'Laser Suite',
    spanClass: 'md:col-span-5',
    aspectClass: 'aspect-[4/3] md:aspect-auto md:h-full',
  },
  {
    id: 'clinic-consultation',
    src: '/images/clinic-3.jpg',
    fallbackSrc: '/src/assets/images/clinic_consultation_desk_1796997593897.jpg',
    title: 'Specialist Consultation & Trichoscopy',
    caption: 'Unrushed dermatologist diagnostics with digital skin & scalp analysis.',
    category: 'Diagnostics',
    spanClass: 'md:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'clinic-formulations',
    src: '/images/clinic-4.jpg',
    fallbackSrc: '/src/assets/images/clinic_skincare_lab_1796997593054.jpg',
    title: 'Clinical Peels & Barrier Apothecary',
    caption: 'Evidence-backed medical formulations curated for post-treatment recovery.',
    category: 'Formulations',
    spanClass: 'md:col-span-7',
    aspectClass: 'aspect-[16/10] md:aspect-auto md:h-full',
  },
] as const;
