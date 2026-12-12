export type EnquiryStatus = 'New' | 'Confirmed' | 'Visited';

export type PreferredSlot = 'Morning: 10 AM – 1 PM' | 'Evening: 5 PM – 8 PM';

export type QuickConcern =
  | 'Hair Fall'
  | 'Acne / Scars'
  | 'Laser Treatment'
  | 'Skin Allergy / Pigmentation';

export type TreatmentCategory =
  | 'Laser Hair Reduction'
  | 'Acne & Scar Removal'
  | 'PRP Hair Regrowth'
  | 'Pigmentation & Chemical Peels'
  | 'Clinical Dermatology';

export type ConcernCategory = TreatmentCategory | QuickConcern;

export interface EnquiryRecord {
  id: string;
  reference_id: string;
  patient_name: string;
  whatsapp_phone: string;
  concern_category: ConcernCategory;
  preferred_date: string;
  preferred_slot: PreferredSlot;
  notes: string;
  status: EnquiryStatus;
  whatsapp_notified: boolean;
  email_notified: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateEnquiryInput {
  patient_name: string;
  whatsapp_phone: string;
  concern_category: ConcernCategory;
  preferred_date: string;
  preferred_slot: PreferredSlot;
  notes?: string;
}

export const CLINIC_INFO = {
  name: 'Kayal Skin, Hair and Laser Clinic',
  shortName: 'KAYAL.',
  addressLine1: 'B91, Sampath Nagar Main Road',
  addressLine2: 'Opp. to Pazhamudir Nilayam',
  cityStatePin: 'Erode, Tamil Nadu 638011',
  fullAddress: 'B91, Sampath Nagar Main Road, Opp. to Pazhamudir Nilayam, Erode, Tamil Nadu 638011',
  phoneDisplay: '084386 37347',
  phoneHref: 'tel:+918438637347',
  whatsappNumberE164: '918438637347',
  whatsappDisplay: '+91 84386 37347',
  hoursShort: 'Mon–Sat: 10 AM – 8 PM',
  hoursFull: 'Mon–Sat: 10:00 AM – 8:00 PM | Sun: Closed',
  googleRating: '4.9',
  googleReviewCount: '570+',
  mapsQuery:
    'Kayal Skin, Hair and Laser Clinic, B91, Sampath Nagar Main Road, Opp. to Pazhamudir Nilayam, Erode, Tamil Nadu 638011',
} as const;

export const ALLOWED_SLOTS: readonly PreferredSlot[] = [
  'Morning: 10 AM – 1 PM',
  'Evening: 5 PM – 8 PM',
] as const;

export const ALLOWED_STATUSES: readonly EnquiryStatus[] = [
  'New',
  'Confirmed',
  'Visited',
] as const;

export const QUICK_CONCERNS: readonly {
  label: QuickConcern;
  mappedTreatment: TreatmentCategory;
  hint: string;
}[] = [
  {
    label: 'Hair Fall',
    mappedTreatment: 'PRP Hair Regrowth',
    hint: 'Thinning, shedding & scalp care',
  },
  {
    label: 'Acne / Scars',
    mappedTreatment: 'Acne & Scar Removal',
    hint: 'Breakouts & post-acne texture',
  },
  {
    label: 'Laser Treatment',
    mappedTreatment: 'Laser Hair Reduction',
    hint: 'US-FDA diode hair reduction',
  },
  {
    label: 'Skin Allergy / Pigmentation',
    mappedTreatment: 'Pigmentation & Chemical Peels',
    hint: 'Melasma, tanning & rashes',
  },
] as const;

export const ALL_CONCERN_CATEGORIES: readonly ConcernCategory[] = [
  'Laser Hair Reduction',
  'Acne & Scar Removal',
  'PRP Hair Regrowth',
  'Pigmentation & Chemical Peels',
  'Clinical Dermatology',
  'Hair Fall',
  'Acne / Scars',
  'Laser Treatment',
  'Skin Allergy / Pigmentation',
] as const;

export interface TreatmentItem {
  index: string;
  id: string;
  title: TreatmentCategory;
  kicker: string;
  description: string;
  sessions: string;
  downtime: string;
  idealFor: string;
  clinicalOutcome: string;
  protocolSteps: readonly string[];
  featured?: boolean;
}

export const TREATMENTS: readonly TreatmentItem[] = [
  {
    index: '01',
    id: 'laser-hair-reduction',
    title: 'Laser Hair Reduction',
    kicker: 'US-FDA Approved Diode Technology',
    description:
      'Calibrated triple-wavelength diode laser protocols tailored for Indian skin phototypes (Fitzpatrick IV–V), delivering smooth, progressive reduction with integrated sapphire contact cooling.',
    sessions: '6–8 sessions · 4–6 week intervals',
    downtime: 'Zero downtime',
    idealFor: 'Facial hair, underarms, arms, legs, and full-body smooth reduction with minimal discomfort.',
    clinicalOutcome: 'Up to 85–90% lasting reduction in coarse terminal hair with refined, ingrown-free skin texture.',
    protocolSteps: [
      'Dermatologist Fitzpatrick skin & hair-density calibration',
      'Sapphire chill-tip laser pass customized to follicle depth',
      'Soothing post-laser thermal calming & broad-spectrum SPF care',
    ],
    featured: true,
  },
  {
    index: '02',
    id: 'acne-scar-removal',
    title: 'Acne & Scar Removal',
    kicker: 'Medical & Fractional Protocols',
    description:
      'Root-cause sebaceous regulation for stubborn teenage and adult acne, paired with fractional CO₂ laser, microneedling RF, and precision subcision for rolling and boxcar scars.',
    sessions: '4–6 sessions · Customized cadence',
    downtime: '24–72 hr mild redness',
    idealFor: 'Active hormonal breakouts, pitted post-acne scarring, enlarged pores, and uneven skin texture.',
    clinicalOutcome: 'Calmer sebaceous balance and progressive dermal collagen remodeling for visibly smoother cheeks.',
    protocolSteps: [
      'Active lesion control & medical barrier restoration first',
      'Targeted fractional resurfacing or RF microneedling for scar depth',
      'Structured barrier repair & pigment-safe home maintenance',
    ],
  },
  {
    index: '03',
    id: 'prp-hair-regrowth',
    title: 'PRP Hair Regrowth',
    kicker: 'Autologous Growth-Factor Therapy',
    description:
      'Double-spin Platelet-Rich Plasma and GFC scalp restoration combined with digital trichoscopy to arrest pattern hair loss, awaken miniaturized follicles, and restore natural density.',
    sessions: '4–6 sessions · Monthly',
    downtime: 'Resume routine same day',
    idealFor: 'Early-to-moderate male & female pattern thinning, postpartum shedding, and widening hair partitions.',
    clinicalOutcome: 'Noticeable reduction in daily shedding within 6–8 weeks followed by thicker follicular caliber.',
    protocolSteps: [
      'Digital trichoscopy imaging to quantify miniaturization',
      'Sterile closed-system concentration of autologous growth factors',
      'Precision micro-infusion with bespoke nutritional & topical guidance',
    ],
  },
  {
    index: '04',
    id: 'pigmentation-peels',
    title: 'Pigmentation & Chemical Peels',
    kicker: 'Melasma & Tone Correction',
    description:
      'Dermatologist-compounded glycolic, mandelic, lactic, and Q-switched laser toning sessions targeting melasma, sun tan, post-inflammatory marks, and dull complexion.',
    sessions: '3–6 sessions · Bi-weekly',
    downtime: 'Minimal flaking',
    idealFor: 'Cheekbone melasma, stubborn sun tan, dark acne marks, and dull uneven radiance.',
    clinicalOutcome: 'Clearer, luminous skin tone without harsh bleaching or rebound sensitivity.',
    protocolSteps: [
      'Wood’s lamp & pigment-depth classification (epidermal vs dermal)',
      'Controlled clinical peel or gentle Q-switched toning pass',
      'Barrier-calming recovery mask and pigment-stabilizing home regimen',
    ],
  },
  {
    index: '05',
    id: 'clinical-dermatology',
    title: 'Clinical Dermatology',
    kicker: 'Comprehensive Medical Skin Care',
    description:
      'Evidence-based diagnosis and long-term management of eczema, psoriasis, fungal infections, urticaria, pediatric rashes, vitiligo, and nail disorders by specialist dermatologists.',
    sessions: 'Single consult + follow-up',
    downtime: 'Medical management',
    idealFor: 'Chronic itching, recurring allergies, scalp dandruff, pediatric skin concerns, and fungal infections.',
    clinicalOutcome: 'Accurate clinical diagnosis with minimal, targeted prescriptions and lasting flare prevention.',
    protocolSteps: [
      'Comprehensive history, clinical dermatology & dermoscopy review',
      'Targeted evidence-based prescription free of unnecessary steroids',
      'Clear trigger avoidance plan and scheduled progress check-in',
    ],
  },
] as const;

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleaned = phoneDigits.replace(/\D/g, '');
  const e164 = cleaned.length === 10 ? `91${cleaned}` : cleaned;
  return `https://wa.me/${e164}?text=${encodeURIComponent(message)}`;
}
