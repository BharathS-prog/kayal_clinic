-- Kayal Skin, Hair and Laser Clinic
-- Supabase PostgreSQL Schema for Patient Appointment Enquiries

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id TEXT NOT NULL UNIQUE,
  patient_name TEXT NOT NULL CHECK (char_length(trim(patient_name)) BETWEEN 2 AND 120),
  whatsapp_phone TEXT NOT NULL CHECK (whatsapp_phone ~ '^[6-9][0-9]{9}$'),
  concern_category TEXT NOT NULL CHECK (
    concern_category IN (
      'Laser Hair Reduction',
      'Acne & Scar Removal',
      'PRP Hair Regrowth',
      'Pigmentation & Chemical Peels',
      'Clinical Dermatology',
      'Hair Fall',
      'Acne / Scars',
      'Laser Treatment',
      'Skin Allergy / Pigmentation'
    )
  ),
  preferred_date DATE NOT NULL,
  preferred_slot TEXT NOT NULL CHECK (
    preferred_slot IN (
      'Morning: 10 AM – 1 PM',
      'Evening: 5 PM – 8 PM'
    )
  ),
  notes TEXT DEFAULT '' CHECK (char_length(notes) <= 1000),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Confirmed', 'Visited')),
  whatsapp_notified BOOLEAN NOT NULL DEFAULT FALSE,
  email_notified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for Reception Dashboard filtering & daily view
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries (status);
CREATE INDEX IF NOT EXISTS idx_enquiries_preferred_date ON public.enquiries (preferred_date);
CREATE INDEX IF NOT EXISTS idx_enquiries_concern ON public.enquiries (concern_category);

-- Automatically maintain updated_at timestamp
CREATE OR REPLACE FUNCTION public.set_enquiries_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_enquiries_updated_at();

-- Row Level Security (RLS)
-- All reads and status updates flow through server-side API routes authenticated via service role.
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Allow public appointment submissions via anon role ONLY with status='New'
DROP POLICY IF EXISTS "Allow public insert of new enquiries" ON public.enquiries;
CREATE POLICY "Allow public insert of new enquiries"
  ON public.enquiries
  FOR INSERT
  TO anon
  WITH CHECK (status = 'New');

-- Deny direct public reads, updates, and deletes (enforced server-side via service_role)
DROP POLICY IF EXISTS "Block anon select on enquiries" ON public.enquiries;
CREATE POLICY "Block anon select on enquiries"
  ON public.enquiries
  FOR SELECT
  TO anon
  USING (FALSE);

DROP POLICY IF EXISTS "Block anon update on enquiries" ON public.enquiries;
CREATE POLICY "Block anon update on enquiries"
  ON public.enquiries
  FOR UPDATE
  TO anon
  USING (FALSE);

DROP POLICY IF EXISTS "Block anon delete on enquiries" ON public.enquiries;
CREATE POLICY "Block anon delete on enquiries"
  ON public.enquiries
  FOR DELETE
  TO anon
  USING (FALSE);
