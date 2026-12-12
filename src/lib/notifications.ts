import type { EnquiryRecord } from '../types/clinic.ts';

export interface NotificationResult {
  whatsappSent: boolean;
  emailSent: boolean;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function sendWhatsAppOwnerAlert(enquiry: EnquiryRecord): Promise<boolean> {
  const phoneNumberId = process.env['WHATSAPP_PHONE_NUMBER_ID']?.trim();
  const accessToken = process.env['WHATSAPP_ACCESS_TOKEN']?.trim();
  const ownerNumber = process.env['OWNER_WHATSAPP_NUMBER']?.trim();

  if (!phoneNumberId || !accessToken || !ownerNumber) {
    return false;
  }

  // Validate numeric phoneNumberId to keep URL path strict
  if (!/^\d{5,25}$/.test(phoneNumberId)) {
    console.warn('Invalid WHATSAPP_PHONE_NUMBER_ID format; skipping WhatsApp alert.');
    return false;
  }

  const cleanedOwner = ownerNumber.replace(/\D/g, '');
  if (cleanedOwner.length < 10 || cleanedOwner.length > 15) {
    console.warn('Invalid OWNER_WHATSAPP_NUMBER format; skipping WhatsApp alert.');
    return false;
  }

  const bodyLines = [
    `New Appointment Request — Kayal Clinic (${enquiry.reference_id})`,
    `Patient: ${enquiry.patient_name}`,
    `WhatsApp: +91 ${enquiry.whatsapp_phone}`,
    `Concern: ${enquiry.concern_category}`,
    `Preferred: ${enquiry.preferred_date} (${enquiry.preferred_slot})`,
    enquiry.notes ? `Notes: ${enquiry.notes}` : null,
  ].filter(Boolean);

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: cleanedOwner,
          type: 'text',
          text: {
            preview_url: false,
            body: bodyLines.join('\n'),
          },
        }),
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error('WhatsApp Cloud API non-2xx response:', response.status, errorText);
      return false;
    }

    return true;
  } catch (err) {
    console.error('WhatsApp Cloud API alert failed (non-blocking):', err);
    return false;
  }
}

async function sendResendOwnerEmail(enquiry: EnquiryRecord): Promise<boolean> {
  const apiKey = process.env['RESEND_API_KEY']?.trim();
  const fromEmail = process.env['RESEND_FROM_EMAIL']?.trim();
  const ownerEmail = process.env['OWNER_EMAIL']?.trim();

  if (!apiKey || !fromEmail || !ownerEmail) {
    return false;
  }

  const safeRef = escapeHtml(enquiry.reference_id);
  const safeName = escapeHtml(enquiry.patient_name);
  const safePhone = escapeHtml(enquiry.whatsapp_phone);
  const safeConcern = escapeHtml(enquiry.concern_category);
  const safeDate = escapeHtml(enquiry.preferred_date);
  const safeSlot = escapeHtml(enquiry.preferred_slot);
  const safeNotes = enquiry.notes ? escapeHtml(enquiry.notes) : 'None provided';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0F172A; max-width: 560px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0F766E; color: #FFFFFF; padding: 20px 24px;">
        <p style="margin: 0; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.85;">New Patient Booking</p>
        <h2 style="margin: 6px 0 0; font-size: 20px; font-weight: 600;">Kayal Skin, Hair and Laser Clinic</h2>
      </div>
      <div style="padding: 24px; background: #FFFFFF;">
        <p style="margin: 0 0 16px; color: #475569; font-size: 14px;">A new appointment request has been submitted online.</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #64748B; width: 140px;">Reference ID</td><td style="padding: 8px 0; font-weight: 600;">${safeRef}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">Patient Name</td><td style="padding: 8px 0; font-weight: 600;">${safeName}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">WhatsApp Phone</td><td style="padding: 8px 0;">+91 ${safePhone}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">Concern</td><td style="padding: 8px 0;">${safeConcern}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">Preferred Date</td><td style="padding: 8px 0;">${safeDate}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748B;">Preferred Slot</td><td style="padding: 8px 0;">${safeSlot}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748B; vertical-align: top;">Notes</td><td style="padding: 8px 0;">${safeNotes}</td></tr>
        </table>
      </div>
    </div>
  `;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        subject: `New Appointment (${enquiry.reference_id}): ${enquiry.patient_name} — ${enquiry.concern_category}`,
        html,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error('Resend API non-2xx response:', response.status, errorText);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Resend email alert failed (non-blocking):', err);
    return false;
  }
}

export async function dispatchBookingNotifications(
  enquiry: EnquiryRecord,
): Promise<NotificationResult> {
  const [whatsappRes, emailRes] = await Promise.allSettled([
    sendWhatsAppOwnerAlert(enquiry),
    sendResendOwnerEmail(enquiry),
  ]);

  return {
    whatsappSent: whatsappRes.status === 'fulfilled' && whatsappRes.value,
    emailSent: emailRes.status === 'fulfilled' && emailRes.value,
  };
}
