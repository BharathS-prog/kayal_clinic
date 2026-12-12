import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  ConcernCategory,
  CreateEnquiryInput,
  EnquiryRecord,
  EnquiryStatus,
  PreferredSlot,
} from '../types/clinic.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LOCAL_ENQUIRIES_FILE = path.resolve(DATA_DIR, 'enquiries.json');

interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

function getSupabaseConfig(): SupabaseConfig | null {
  const rawUrl = process.env['SUPABASE_URL']?.trim();
  const serviceRoleKey = process.env['SUPABASE_SERVICE_ROLE_KEY']?.trim();
  if (!rawUrl || !serviceRoleKey) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      console.warn('Ignoring SUPABASE_URL: must use https://');
      return null;
    }
    return {
      url: parsed.origin,
      serviceRoleKey,
    };
  } catch {
    console.warn('Ignoring invalid SUPABASE_URL');
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

function generateReferenceId(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 9999);
  return `KAYAL-${year}-${suffix}`;
}

function getRelativeDateIso(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function createInitialSeedRecords(): EnquiryRecord[] {
  const now = Date.now();
  return [
    {
      id: 'b8a1c301-4d2e-4f10-9a11-000000000001',
      reference_id: 'KAYAL-2026-4108',
      patient_name: 'Priyadharshini S.',
      whatsapp_phone: '9842712345',
      concern_category: 'Laser Hair Reduction',
      preferred_date: getRelativeDateIso(0),
      preferred_slot: 'Morning: 10 AM – 1 PM',
      notes: 'Looking for full face & underarm diode laser package consultation.',
      status: 'New',
      whatsapp_notified: true,
      email_notified: true,
      created_at: new Date(now - 35 * 60 * 1000).toISOString(),
      updated_at: new Date(now - 35 * 60 * 1000).toISOString(),
    },
    {
      id: 'b8a1c301-4d2e-4f10-9a11-000000000002',
      reference_id: 'KAYAL-2026-4105',
      patient_name: 'Karthikeyan M.',
      whatsapp_phone: '9789456120',
      concern_category: 'PRP Hair Regrowth',
      preferred_date: getRelativeDateIso(0),
      preferred_slot: 'Evening: 5 PM – 8 PM',
      notes: 'Crown thinning over the past 8 months. Interested in trichoscopy & PRP.',
      status: 'Confirmed',
      whatsapp_notified: true,
      email_notified: true,
      created_at: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'b8a1c301-4d2e-4f10-9a11-000000000003',
      reference_id: 'KAYAL-2026-4099',
      patient_name: 'Divya Bharathi R.',
      whatsapp_phone: '9443219876',
      concern_category: 'Acne & Scar Removal',
      preferred_date: getRelativeDateIso(1),
      preferred_slot: 'Evening: 5 PM – 8 PM',
      notes: 'Post-acne cheek scars and occasional hormonal breakouts.',
      status: 'Confirmed',
      whatsapp_notified: true,
      email_notified: true,
      created_at: new Date(now - 7 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'b8a1c301-4d2e-4f10-9a11-000000000004',
      reference_id: 'KAYAL-2026-4092',
      patient_name: 'Senthil Nathan K.',
      whatsapp_phone: '9865043210',
      concern_category: 'Clinical Dermatology',
      preferred_date: getRelativeDateIso(-1),
      preferred_slot: 'Morning: 10 AM – 1 PM',
      notes: 'Recurring forearm skin allergy and dryness for 3 weeks.',
      status: 'Visited',
      whatsapp_notified: true,
      email_notified: true,
      created_at: new Date(now - 26 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(now - 18 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'b8a1c301-4d2e-4f10-9a11-000000000005',
      reference_id: 'KAYAL-2026-4087',
      patient_name: 'Nandhini Velusamy',
      whatsapp_phone: '9500765432',
      concern_category: 'Pigmentation & Chemical Peels',
      preferred_date: getRelativeDateIso(2),
      preferred_slot: 'Morning: 10 AM – 1 PM',
      notes: 'Melasma patches near cheekbones; looking for gentle dermatology peel.',
      status: 'New',
      whatsapp_notified: true,
      email_notified: true,
      created_at: new Date(now - 1 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(now - 1 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

async function readLocalEnquiries(): Promise<EnquiryRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_ENQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as EnquiryRecord[];
    }
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== 'ENOENT') {
      console.error('Failed reading local enquiries file:', err);
    }
  }

  const seeded = createInitialSeedRecords();
  await writeLocalEnquiries(seeded);
  return seeded;
}

async function writeLocalEnquiries(records: EnquiryRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${LOCAL_ENQUIRIES_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(records, null, 2), 'utf8');
  await fs.rename(tempFile, LOCAL_ENQUIRIES_FILE);
}

export async function createEnquiry(input: CreateEnquiryInput): Promise<EnquiryRecord> {
  const reference_id = generateReferenceId();
  const nowIso = new Date().toISOString();

  const supabase = getSupabaseConfig();
  if (supabase) {
    const endpoint = new URL('/rest/v1/enquiries', supabase.url);
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabase.serviceRoleKey,
        Authorization: `Bearer ${supabase.serviceRoleKey}`,
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        reference_id,
        patient_name: input.patient_name,
        whatsapp_phone: input.whatsapp_phone,
        concern_category: input.concern_category,
        preferred_date: input.preferred_date,
        preferred_slot: input.preferred_slot,
        notes: input.notes ?? '',
        status: 'New',
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error('Supabase insert enquiry failed:', response.status, errText);
      throw new Error('Unable to save appointment right now. Please try again.');
    }

    const rows = (await response.json()) as EnquiryRecord[];
    if (!rows[0]) {
      throw new Error('Appointment could not be confirmed.');
    }
    return rows[0];
  }

  const records = await readLocalEnquiries();
  const newRecord: EnquiryRecord = {
    id: crypto.randomUUID(),
    reference_id,
    patient_name: input.patient_name,
    whatsapp_phone: input.whatsapp_phone,
    concern_category: input.concern_category as ConcernCategory,
    preferred_date: input.preferred_date,
    preferred_slot: input.preferred_slot as PreferredSlot,
    notes: input.notes ?? '',
    status: 'New',
    whatsapp_notified: false,
    email_notified: false,
    created_at: nowIso,
    updated_at: nowIso,
  };

  records.unshift(newRecord);
  await writeLocalEnquiries(records);
  return newRecord;
}

export async function updateEnquiryNotificationFlags(
  id: string,
  flags: { whatsapp_notified: boolean; email_notified: boolean },
): Promise<void> {
  const supabase = getSupabaseConfig();
  if (supabase) {
    try {
      const endpoint = new URL('/rest/v1/enquiries', supabase.url);
      endpoint.searchParams.set('id', `eq.${id}`);
      await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabase.serviceRoleKey,
          Authorization: `Bearer ${supabase.serviceRoleKey}`,
        },
        body: JSON.stringify(flags),
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      console.error('Non-blocking update of notification flags failed:', err);
    }
    return;
  }

  try {
    const records = await readLocalEnquiries();
    const index = records.findIndex((item) => item.id === id);
    if (index !== -1) {
      records[index] = {
        ...records[index],
        ...flags,
        updated_at: new Date().toISOString(),
      };
      await writeLocalEnquiries(records);
    }
  } catch (err) {
    console.error('Non-blocking local notification flag update failed:', err);
  }
}

export async function listEnquiries(filters?: {
  status?: EnquiryStatus | 'All';
  concern?: string;
  search?: string;
}): Promise<EnquiryRecord[]> {
  let rows: EnquiryRecord[];
  const supabase = getSupabaseConfig();

  if (supabase) {
    const endpoint = new URL('/rest/v1/enquiries', supabase.url);
    endpoint.searchParams.set('select', '*');
    endpoint.searchParams.set('order', 'created_at.desc');
    endpoint.searchParams.set('limit', '200');
    if (filters?.status && filters.status !== 'All') {
      endpoint.searchParams.set('status', `eq.${filters.status}`);
    }
    if (filters?.concern && filters.concern !== 'All') {
      endpoint.searchParams.set('concern_category', `eq.${filters.concern}`);
    }

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        apikey: supabase.serviceRoleKey,
        Authorization: `Bearer ${supabase.serviceRoleKey}`,
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error('Supabase list enquiries failed:', response.status);
      throw new Error('Unable to load appointment enquiries.');
    }

    rows = (await response.json()) as EnquiryRecord[];
  } else {
    rows = await readLocalEnquiries();
    rows = [...rows].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    if (filters?.status && filters.status !== 'All') {
      rows = rows.filter((item) => item.status === filters.status);
    }
    if (filters?.concern && filters.concern !== 'All') {
      rows = rows.filter((item) => item.concern_category === filters.concern);
    }
  }

  if (filters?.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().toLowerCase();
    rows = rows.filter(
      (item) =>
        item.patient_name.toLowerCase().includes(q) ||
        item.whatsapp_phone.includes(q) ||
        item.reference_id.toLowerCase().includes(q) ||
        item.concern_category.toLowerCase().includes(q),
    );
  }

  return rows;
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
): Promise<EnquiryRecord | null> {
  const supabase = getSupabaseConfig();

  if (supabase) {
    const endpoint = new URL('/rest/v1/enquiries', supabase.url);
    endpoint.searchParams.set('id', `eq.${id}`);

    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabase.serviceRoleKey,
        Authorization: `Bearer ${supabase.serviceRoleKey}`,
        Prefer: 'return=representation',
      },
      body: JSON.stringify({ status }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error('Supabase update enquiry status failed:', response.status);
      throw new Error('Unable to update appointment status.');
    }

    const updated = (await response.json()) as EnquiryRecord[];
    return updated[0] ?? null;
  }

  const records = await readLocalEnquiries();
  const index = records.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }

  const updated: EnquiryRecord = {
    ...records[index],
    status,
    updated_at: new Date().toISOString(),
  };
  records[index] = updated;
  await writeLocalEnquiries(records);
  return updated;
}
