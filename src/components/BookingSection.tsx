import { type FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  ALL_CONCERN_CATEGORIES,
  ALLOWED_SLOTS,
  CLINIC_INFO,
  QUICK_CONCERNS,
  buildWhatsAppUrl,
  type ConcernCategory,
  type EnquiryRecord,
  type PreferredSlot,
} from '../types/clinic';

interface BookingSectionProps {
  selectedConcern: ConcernCategory;
  selectedSlot: PreferredSlot;
  onSelectConcern: (concern: ConcernCategory) => void;
  onSelectSlot: (slot: PreferredSlot) => void;
}

function getDefaultClinicDate(): string {
  const now = new Date();
  if (now.getDay() === 0) {
    now.setDate(now.getDate() + 1);
  }
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function isSundayDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay() === 0;
}

export function BookingSection({
  selectedConcern,
  selectedSlot,
  onSelectConcern,
  onSelectSlot,
}: BookingSectionProps) {
  const [patientName, setPatientName] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState<string>(getDefaultClinicDate);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedEnquiry, setConfirmedEnquiry] = useState<EnquiryRecord | null>(null);

  const minDate = useMemo(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const sundayWarning = isSundayDate(preferredDate);

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    CLINIC_INFO.mapsQuery,
  )}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    CLINIC_INFO.mapsQuery,
  )}`;

  const handlePhoneChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 10);
    setWhatsappPhone(digitsOnly);
    if (formError) setFormError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = patientName.trim();
    if (trimmedName.length < 2) {
      setFormError('Please enter the patient’s full name.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(whatsappPhone)) {
      setFormError(
        'Please enter a valid 10-digit Indian WhatsApp mobile number (starting with 6–9).',
      );
      return;
    }

    if (sundayWarning) {
      setFormError('Our clinic is closed on Sundays. Please choose a Monday–Saturday date.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_name: trimmedName,
          whatsapp_phone: whatsappPhone,
          concern_category: selectedConcern,
          preferred_date: preferredDate,
          preferred_slot: selectedSlot,
          notes: notes.trim(),
        }),
      });

      const data = (await response.json()) as {
        enquiry?: EnquiryRecord;
        error?: string;
      };

      if (!response.ok || !data.enquiry) {
        setFormError(data.error ?? 'Could not submit your booking. Please try again.');
        return;
      }

      setConfirmedEnquiry(data.enquiry);
    } catch {
      setFormError(
        'Network issue while submitting your booking. Please try again or call 084386 37347.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmedEnquiry(null);
    setPatientName('');
    setWhatsappPhone('');
    setNotes('');
    setFormError(null);
    setPreferredDate(getDefaultClinicDate());
  };

  return (
    <section id="book-appointment" className="scroll-mt-28 bg-[#F7F5F0] py-24 md:pt-28 lg:py-28">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8A6D44]">
            Private Appointment Desk
          </p>
          <h2 className="font-editorial mt-3 text-4xl font-normal tracking-[-0.02em] text-[#1A1A1A] sm:text-5xl">
            Reserve Your Consultation{' '}
            <span className="italic text-[#0B3B36]">in Erode</span>
          </h2>
        </motion.div>

        {/* Sleek Split-Screen Luxury Two-Column Card */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 overflow-hidden rounded-[2rem] border border-[#0B3B36]/15 bg-white shadow-[0_28px_70px_rgba(11,59,54,0.09)] lg:grid-cols-12"
        >
          {/* LEFT COLUMN: Deep Forest Teal Address, Direct Contact & Interactive Google Map */}
          <div className="flex flex-col justify-between bg-[#0B3B36] p-7 text-[#F7F5F0] sm:p-10 lg:col-span-5">
            <div>
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#C8A97E]">
                Sampath Nagar Flagship
              </p>
              <h3 className="font-editorial mt-2 text-3xl font-normal text-[#F7F5F0]">
                {CLINIC_INFO.name}
              </h3>

              <div className="mt-7 space-y-5 text-sm text-[#F7F5F0]/80">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A97E]" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#F7F5F0]">{CLINIC_INFO.addressLine1}</p>
                    <p>{CLINIC_INFO.addressLine2}</p>
                    <p>{CLINIC_INFO.cityStatePin}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A97E]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#C8A97E]">Direct Reception</p>
                    <a
                      href={CLINIC_INFO.phoneHref}
                      className="mt-0.5 inline-block font-medium text-[#F7F5F0] hover:text-[#C8A97E] tabular-nums"
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </a>
                    <span className="mx-2 text-[#F7F5F0]/30" aria-hidden="true">
                      ·
                    </span>
                    <a
                      href={buildWhatsAppUrl(
                        CLINIC_INFO.whatsappNumberE164,
                        `Hello Kayal Clinic, I would like to book for ${selectedConcern} (${selectedSlot}).`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C8A97E] hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A97E]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#C8A97E]">Consultation Hours</p>
                    <p className="mt-0.5 tabular-nums">{CLINIC_INFO.hoursFull}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Google Map inside Left Teal Panel */}
            <div className="mt-8">
              <div className="overflow-hidden rounded-2xl border border-[#C8A97E]/25 bg-[#072B27]">
                <iframe
                  title="Kayal Skin, Hair and Laser Clinic — Sampath Nagar, Erode Map"
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-[210px] w-full border-0"
                />
              </div>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[#C8A97E]/40 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-[#F7F5F0] transition-colors hover:border-[#C8A97E] hover:bg-[#C8A97E]/15"
              >
                <span>Get Directions on Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN: Crisp White Form with Tactile Pill Selectors & Clean Editorial Inputs */}
          <div className="bg-white p-7 sm:p-10 lg:col-span-7">
            {confirmedEnquiry ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex h-full flex-col justify-between py-2"
              >
                <div>
                  <div className="inline-flex items-center gap-2.5 text-[#0B3B36]">
                    <CheckCircle2 className="h-6 w-6 text-[#0B3B36]" aria-hidden="true" />
                    <span className="text-xs font-semibold tracking-[0.12em] uppercase">
                      Consultation Requested
                    </span>
                  </div>

                  <h3 className="font-editorial mt-4 text-4xl font-normal text-[#1A1A1A]">
                    We look forward to welcoming you,{' '}
                    <span className="italic text-[#0B3B36]">{confirmedEnquiry.patient_name}</span>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#595650]">
                    Your request is registered with our Sampath Nagar reception desk. We will
                    confirm your exact slot on WhatsApp at{' '}
                    <span className="font-medium text-[#1A1A1A] tabular-nums">
                      +91 {confirmedEnquiry.whatsapp_phone}
                    </span>
                    .
                  </p>

                  <dl className="mt-8 divide-y divide-[#0B3B36]/10 rounded-2xl border border-[#0B3B36]/12 bg-[#F7F5F0] px-6 py-2 text-sm">
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt className="text-[#595650]">Booking Reference</dt>
                      <dd className="font-mono font-semibold text-[#0B3B36] tabular-nums">
                        {confirmedEnquiry.reference_id}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt className="text-[#595650]">Concern / Specialty</dt>
                      <dd className="font-medium text-[#1A1A1A]">
                        {confirmedEnquiry.concern_category}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt className="text-[#595650]">Preferred Date</dt>
                      <dd className="font-medium text-[#1A1A1A] tabular-nums">
                        {confirmedEnquiry.preferred_date}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt className="text-[#595650]">Preferred Slot</dt>
                      <dd className="font-medium text-[#1A1A1A]">
                        {confirmedEnquiry.preferred_slot}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      CLINIC_INFO.whatsappNumberE164,
                      `Hello Kayal Clinic, I just requested a visit.\nRef: ${confirmedEnquiry.reference_id}\nName: ${confirmedEnquiry.patient_name}\nConcern: ${confirmedEnquiry.concern_category}\nDate: ${confirmedEnquiry.preferred_date} (${confirmedEnquiry.preferred_slot})`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0B3B36] px-6 py-3 text-sm font-medium text-[#F7F5F0] transition-colors hover:bg-[#072B27] whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                    <span>Confirm via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#0B3B36]/20 bg-white px-5 py-3 text-sm font-medium text-[#1A1A1A] transition-colors hover:border-[#0B3B36] hover:text-[#0B3B36] whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Book Another Visit</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Tactile Concern Pill Selector */}
                <div>
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A6D44]">
                    01 · Primary Concern
                  </p>
                  <div
                    role="group"
                    aria-label="Quick concern selection"
                    className="mt-3 flex flex-wrap gap-2"
                  >
                    {QUICK_CONCERNS.map((item) => {
                      const active =
                        selectedConcern === item.label || selectedConcern === item.mappedTreatment;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => onSelectConcern(item.label)}
                          aria-pressed={active}
                          className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap ${
                            active
                              ? 'bg-[#0B3B36] text-[#F7F5F0]'
                              : 'border border-[#0B3B36]/18 bg-[#F7F5F0]/70 text-[#1A1A1A] hover:border-[#0B3B36]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tactile Slot Pill Selector */}
                <div>
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A6D44]">
                    02 · Preferred Window
                  </p>
                  <div
                    role="group"
                    aria-label="Preferred consultation window"
                    className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                  >
                    {ALLOWED_SLOTS.map((slot) => {
                      const active = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => onSelectSlot(slot)}
                          aria-pressed={active}
                          className={`flex min-h-[46px] cursor-pointer items-center justify-center rounded-full px-4 py-2.5 text-xs font-medium transition-all duration-150 whitespace-nowrap tabular-nums ${
                            active
                              ? 'bg-[#0B3B36] text-[#F7F5F0]'
                              : 'border border-[#0B3B36]/18 bg-[#F7F5F0]/70 text-[#1A1A1A] hover:border-[#0B3B36]'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#0B3B36]/10 pt-5">
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#8A6D44]">
                    03 · Patient Details
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Patient Name */}
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-medium text-[#595650]"
                      >
                        Patient Full Name <span className="text-[#0B3B36]">*</span>
                      </label>
                      <input
                        id="booking-name"
                        name="patient_name"
                        type="text"
                        required
                        maxLength={120}
                        autoComplete="name"
                        placeholder="Kavitha Subramanian"
                        value={patientName}
                        onChange={(e) => {
                          setPatientName(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        className="mt-1.5 block w-full rounded-xl border border-transparent bg-[#F7F5F0] px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#9A958C] transition-colors focus:border-[#0B3B36] focus:bg-white focus:outline-none"
                      />
                    </div>

                    {/* WhatsApp Phone */}
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-medium text-[#595650]"
                      >
                        WhatsApp Number <span className="text-[#0B3B36]">*</span>
                      </label>
                      <div className="mt-1.5 flex items-center rounded-xl border border-transparent bg-[#F7F5F0] transition-colors focus-within:border-[#0B3B36] focus-within:bg-white">
                        <span className="pl-4 pr-2 text-sm font-medium text-[#595650] tabular-nums">
                          +91
                        </span>
                        <input
                          id="booking-phone"
                          name="whatsapp_phone"
                          type="tel"
                          inputMode="numeric"
                          required
                          maxLength={10}
                          placeholder="98427 00000"
                          value={whatsappPhone}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          className="block w-full bg-transparent py-3 pr-4 text-sm text-[#1A1A1A] placeholder:text-[#9A958C] focus:outline-none tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Exact Concern / Treatment Dropdown */}
                    <div>
                      <label
                        htmlFor="booking-concern"
                        className="block text-xs font-medium text-[#595650]"
                      >
                        Treatment / Concern Category
                      </label>
                      <select
                        id="booking-concern"
                        name="concern_category"
                        value={selectedConcern}
                        onChange={(e) => onSelectConcern(e.target.value as ConcernCategory)}
                        className="mt-1.5 block w-full rounded-xl border border-transparent bg-[#F7F5F0] px-4 py-3 text-sm text-[#1A1A1A] transition-colors focus:border-[#0B3B36] focus:bg-white focus:outline-none"
                      >
                        {ALL_CONCERN_CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Preferred Date */}
                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-xs font-medium text-[#595650]"
                      >
                        Preferred Date <span className="text-[#0B3B36]">*</span>
                      </label>
                      <input
                        id="booking-date"
                        name="preferred_date"
                        type="date"
                        required
                        min={minDate}
                        value={preferredDate}
                        onChange={(e) => {
                          setPreferredDate(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        className="mt-1.5 block w-full rounded-xl border border-transparent bg-[#F7F5F0] px-4 py-3 text-sm text-[#1A1A1A] transition-colors focus:border-[#0B3B36] focus:bg-white focus:outline-none tabular-nums"
                      />
                      {sundayWarning && (
                        <p className="mt-1 text-xs font-medium text-amber-800">
                          Clinic is closed on Sundays. Please pick Monday–Saturday.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="mt-5">
                    <label
                      htmlFor="booking-notes"
                      className="block text-xs font-medium text-[#595650]"
                    >
                      Clinical Notes <span className="text-[#9A958C]">(Optional)</span>
                    </label>
                    <textarea
                      id="booking-notes"
                      name="notes"
                      rows={2}
                      maxLength={1000}
                      placeholder="Duration of skin/hair concern or any prior treatments..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="mt-1.5 block w-full resize-none rounded-xl border border-transparent bg-[#F7F5F0] px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#9A958C] transition-colors focus:border-[#0B3B36] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[#595650]">
                    No advance fee · Confirmed via WhatsApp
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0B3B36] px-7 py-3 text-sm font-medium text-[#F7F5F0] transition-colors duration-200 hover:bg-[#072B27] disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap shrink-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#C8A97E]" aria-hidden="true" />
                        <span>Reserving Slot...</span>
                      </>
                    ) : (
                      <span>Confirm Appointment Request</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
