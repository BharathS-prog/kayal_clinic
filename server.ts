import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  checkLoginRateLimit,
  claimInitialAdminPasscode,
  getAdminAuthStatus,
  issueAdminSessionToken,
  resetLoginRateLimit,
  verifyAdminPasscode,
  verifyAdminSessionToken,
} from './src/lib/admin-auth.ts';
import { dispatchBookingNotifications } from './src/lib/notifications.ts';
import {
  createEnquiry,
  isSupabaseConfigured,
  listEnquiries,
  updateEnquiryNotificationFlags,
  updateEnquiryStatus,
} from './src/lib/supabase.ts';
import {
  ALL_CONCERN_CATEGORIES,
  ALLOWED_SLOTS,
  ALLOWED_STATUSES,
  type ConcernCategory,
  type EnquiryStatus,
  type PreferredSlot,
} from './src/types/clinic.ts';

const PORT = Number(process.env['PORT'] || 3000);
const IS_PROD = process.env['NODE_ENV'] === 'production';

const PHONE_REGEX = /^[6-9]\d{9}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const UUID_OR_ID_REGEX = /^[a-zA-Z0-9-]{4,64}$/;

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyAdminSessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Public Appointment Booking Endpoint
  app.post('/api/enquiries', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const patientName = typeof body['patient_name'] === 'string' ? body['patient_name'].trim() : '';
      const rawPhone = typeof body['whatsapp_phone'] === 'string' ? body['whatsapp_phone'].replace(/\D/g, '') : '';
      const whatsappPhone = rawPhone.length === 12 && rawPhone.startsWith('91') ? rawPhone.slice(2) : rawPhone;
      const concernCategory =
        typeof body['concern_category'] === 'string' ? body['concern_category'].trim() : '';
      const preferredDate =
        typeof body['preferred_date'] === 'string' ? body['preferred_date'].trim() : '';
      const preferredSlot =
        typeof body['preferred_slot'] === 'string' ? body['preferred_slot'].trim() : '';
      const notes = typeof body['notes'] === 'string' ? body['notes'].trim() : '';

      if (patientName.length < 2 || patientName.length > 120) {
        res.status(400).json({ error: 'Please enter a valid patient name (2–120 characters).' });
        return;
      }

      if (!PHONE_REGEX.test(whatsappPhone)) {
        res
          .status(400)
          .json({ error: 'Please enter a valid 10-digit Indian WhatsApp mobile number.' });
        return;
      }

      if (!ALL_CONCERN_CATEGORIES.includes(concernCategory as ConcernCategory)) {
        res.status(400).json({ error: 'Please select a valid skin, hair, or laser concern.' });
        return;
      }

      if (!ISO_DATE_REGEX.test(preferredDate) || Number.isNaN(Date.parse(preferredDate))) {
        res.status(400).json({ error: 'Please choose a valid preferred appointment date.' });
        return;
      }

      if (!ALLOWED_SLOTS.includes(preferredSlot as PreferredSlot)) {
        res.status(400).json({ error: 'Please choose a valid consultation slot.' });
        return;
      }

      if (notes.length > 1000) {
        res.status(400).json({ error: 'Notes must be 1,000 characters or fewer.' });
        return;
      }

      const enquiry = await createEnquiry({
        patient_name: patientName,
        whatsapp_phone: whatsappPhone,
        concern_category: concernCategory as ConcernCategory,
        preferred_date: preferredDate,
        preferred_slot: preferredSlot as PreferredSlot,
        notes,
      });

      // Fire non-blocking notifications (WhatsApp Cloud API + Resend email)
      const notificationResult = await dispatchBookingNotifications(enquiry);
      if (notificationResult.whatsappSent || notificationResult.emailSent) {
        void updateEnquiryNotificationFlags(enquiry.id, {
          whatsapp_notified: notificationResult.whatsappSent,
          email_notified: notificationResult.emailSent,
        });
      }

      res.status(201).json({
        enquiry: {
          ...enquiry,
          whatsapp_notified: notificationResult.whatsappSent,
          email_notified: notificationResult.emailSent,
        },
        notifications: notificationResult,
      });
    } catch (err: unknown) {
      console.error('Error creating appointment enquiry:', err);
      res.status(500).json({
        error: 'We could not complete your booking right now. Please call 084386 37347 directly.',
      });
    }
  });

  // Reception Admin Auth Status (never exposes secrets)
  app.get('/api/admin/status', async (_req: Request, res: Response) => {
    try {
      const authStatus = await getAdminAuthStatus();
      res.json({
        requiresSetup: authStatus.requiresSetup,
        storageMode: isSupabaseConfigured() ? 'supabase' : 'local',
      });
    } catch (err) {
      console.error('Admin status check error:', err);
      res.status(500).json({ error: 'Unable to check reception portal status.' });
    }
  });

  // First-Run One-Time Admin Passcode Claim (only active when ADMIN_PASSCODE env is unset & unclaimed)
  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const passcode = typeof body['passcode'] === 'string' ? body['passcode'] : '';
      const result = await claimInitialAdminPasscode(passcode);

      if (!result.ok) {
        res.status(409).json({ error: result.error ?? 'Setup is no longer available.' });
        return;
      }

      const session = issueAdminSessionToken();
      res.status(201).json({
        token: session.token,
        expiresAt: session.expiresAt,
      });
    } catch (err) {
      console.error('Admin setup error:', err);
      res.status(500).json({ error: 'Unable to initialize reception passcode.' });
    }
  });

  // Reception Admin Login
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || 'unknown';
      const rate = checkLoginRateLimit(clientIp);
      if (!rate.allowed) {
        res.status(429).json({
          error: `Too many login attempts. Please wait ${rate.retryAfterSec ?? 60} seconds.`,
        });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const passcode = typeof body['passcode'] === 'string' ? body['passcode'] : '';

      const valid = await verifyAdminPasscode(passcode);
      if (!valid) {
        res.status(401).json({ error: 'Invalid reception passcode.' });
        return;
      }

      resetLoginRateLimit(clientIp);
      const session = issueAdminSessionToken();
      res.json({
        token: session.token,
        expiresAt: session.expiresAt,
      });
    } catch (err) {
      console.error('Admin login error:', err);
      res.status(500).json({ error: 'Unable to sign in right now.' });
    }
  });

  // Reception Admin: List Enquiries
  app.get('/api/admin/enquiries', requireAdmin, async (req: Request, res: Response) => {
    try {
      const statusParam = typeof req.query['status'] === 'string' ? req.query['status'] : 'All';
      const concernParam = typeof req.query['concern'] === 'string' ? req.query['concern'] : 'All';
      const searchParam = typeof req.query['search'] === 'string' ? req.query['search'] : '';

      const statusFilter =
        statusParam === 'All' || ALLOWED_STATUSES.includes(statusParam as EnquiryStatus)
          ? (statusParam as EnquiryStatus | 'All')
          : 'All';

      const enquiries = await listEnquiries({
        status: statusFilter,
        concern: concernParam,
        search: searchParam,
      });

      res.json({ enquiries });
    } catch (err) {
      console.error('Admin list enquiries error:', err);
      res.status(500).json({ error: 'Unable to fetch bookings.' });
    }
  });

  // Reception Admin: Update Enquiry Status
  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const id = req.params['id'] ?? '';
      if (!UUID_OR_ID_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid booking identifier.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const status = typeof body['status'] === 'string' ? body['status'].trim() : '';
      if (!ALLOWED_STATUSES.includes(status as EnquiryStatus)) {
        res.status(400).json({ error: 'Invalid status value.' });
        return;
      }

      const updated = await updateEnquiryStatus(id, status as EnquiryStatus);
      if (!updated) {
        res.status(404).json({ error: 'Booking record not found.' });
        return;
      }

      res.json({ enquiry: updated });
    } catch (err) {
      console.error('Admin status update error:', err);
      res.status(500).json({ error: 'Unable to update booking status.' });
    }
  });

  // Frontend Serving (Vite Dev Middleware or Production Static Dist)
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));

    const indexHtmlPath = path.resolve(distDir, 'index.html');
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtmlPath)) {
        res.sendFile(indexHtmlPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kayal Clinic server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
