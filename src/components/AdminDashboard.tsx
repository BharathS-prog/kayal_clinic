import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  KeyRound,
  Loader2,
  LogOut,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ALL_CONCERN_CATEGORIES,
  ALLOWED_STATUSES,
  CLINIC_INFO,
  buildWhatsAppUrl,
  type EnquiryRecord,
  type EnquiryStatus,
} from '../types/clinic';

interface AdminDashboardProps {
  token: string | null;
  onAuthToken: (token: string | null) => void;
  onBackToSite: () => void;
}

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  New: 'text-amber-900 bg-amber-50 border-amber-200/80',
  Confirmed: 'text-[#0B3B36] bg-[#0B3B36]/[0.07] border-[#0B3B36]/25',
  Visited: 'text-neutral-700 bg-neutral-100 border-neutral-200',
};

export function AdminDashboard({ token, onAuthToken, onBackToSite }: AdminDashboardProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [requiresSetup, setRequiresSetup] = useState(false);

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | 'All'>('All');
  const [concernFilter, setConcernFilter] = useState<string>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function checkStatus() {
      setStatusLoading(true);
      try {
        const res = await fetch('/api/admin/status');
        if (res.ok) {
          const data = (await res.json()) as { requiresSetup?: boolean };
          if (active) {
            setRequiresSetup(Boolean(data.requiresSetup));
          }
        }
      } catch {
        // Keep login view on transient error
      } finally {
        if (active) setStatusLoading(false);
      }
    }
    void checkStatus();
    return () => {
      active = false;
    };
  }, []);

  const fetchEnquiries = useCallback(async () => {
    if (!token) return;
    setLoadingEnquiries(true);
    setListError(null);
    try {
      const res = await fetch('/api/admin/enquiries', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        onAuthToken(null);
        setAuthError('Your reception session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as { enquiries?: EnquiryRecord[]; error?: string };
      if (!res.ok) {
        setListError(data.error ?? 'Unable to load bookings.');
        return;
      }
      setEnquiries(data.enquiries ?? []);
    } catch {
      setListError('Network error while loading bookings.');
    } finally {
      setLoadingEnquiries(false);
    }
  }, [token, onAuthToken]);

  useEffect(() => {
    if (token) {
      void fetchEnquiries();
    }
  }, [token, fetchEnquiries]);

  const handleAuthSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);

    const trimmed = passcode.trim();
    if (requiresSetup) {
      if (trimmed.length < 6) {
        setAuthError('Please choose a passcode of at least 6 characters.');
        return;
      }
      if (trimmed !== confirmPasscode.trim()) {
        setAuthError('Passcodes do not match.');
        return;
      }
    } else if (!trimmed) {
      setAuthError('Please enter your reception passcode.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = requiresSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmed }),
      });
      const data = (await res.json()) as { token?: string; error?: string };

      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Authentication failed.');
        if (res.status === 409) {
          setRequiresSetup(false);
        }
        return;
      }

      setRequiresSetup(false);
      setPasscode('');
      setConfirmPasscode('');
      onAuthToken(data.token);
    } catch {
      setAuthError('Unable to reach server. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    if (!token) return;
    setUpdatingId(id);
    setListError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        onAuthToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }

      const data = (await res.json()) as { enquiry?: EnquiryRecord; error?: string };
      if (!res.ok || !data.enquiry) {
        setListError(data.error ?? 'Failed to update status.');
        return;
      }

      setEnquiries((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...data.enquiry! } : row)),
      );
      setSavedId(id);
      window.setTimeout(() => {
        setSavedId((current) => (current === id ? null : current));
      }, 1500);
    } catch {
      setListError('Network error while updating booking status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const kpis = useMemo(() => {
    let countNew = 0;
    let countConfirmed = 0;
    let countVisited = 0;
    for (const row of enquiries) {
      if (row.status === 'New') countNew += 1;
      else if (row.status === 'Confirmed') countConfirmed += 1;
      else if (row.status === 'Visited') countVisited += 1;
    }
    return {
      total: enquiries.length,
      newCount: countNew,
      confirmedCount: countConfirmed,
      visitedCount: countVisited,
    };
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((row) => {
      if (statusFilter !== 'All' && row.status !== statusFilter) return false;
      if (concernFilter !== 'All' && row.concern_category !== concernFilter) return false;
      if (q) {
        const matches =
          row.patient_name.toLowerCase().includes(q) ||
          row.whatsapp_phone.includes(q) ||
          row.reference_id.toLowerCase().includes(q) ||
          row.concern_category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [enquiries, searchQuery, statusFilter, concernFilter]);

  if (!token) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-4 pt-28 pb-16 sm:px-6 md:pt-32">
        <div className="w-full max-w-[420px] rounded-2xl border border-neutral-200 bg-white p-8 shadow-[0_12px_40px_rgba(11,59,54,0.06)]">
          <div className="flex items-center gap-2 text-[#0B3B36]">
            {requiresSetup ? (
              <ShieldCheck className="h-4 w-4 text-[#9E8156]" aria-hidden="true" />
            ) : (
              <KeyRound className="h-4 w-4 text-[#9E8156]" aria-hidden="true" />
            )}
            <span className="text-[11px] font-semibold tracking-[0.12em] uppercase">
              {requiresSetup ? 'Initial Reception Setup' : 'Kayal Reception Workspace'}
            </span>
          </div>

          <h1 className="mt-3 text-xl font-semibold tracking-tight text-neutral-950 font-sans">
            {requiresSetup ? 'Set Reception Passcode' : 'Sign in to Reception'}
          </h1>

          <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-500">
            {requiresSetup
              ? 'Create a secure passcode to protect daily patient bookings. You can also manage ADMIN_PASSCODE via environment secrets.'
              : 'Enter the clinic passcode to view incoming enquiries, filter treatments, and confirm patient appointments.'}
          </p>

          {statusLoading ? (
            <div className="mt-8 flex items-center justify-center py-6 text-xs text-neutral-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0B3B36]" />
              <span>Verifying workspace status...</span>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block text-xs font-medium text-neutral-700"
                >
                  {requiresSetup ? 'New Passcode' : 'Passcode'}
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  autoComplete={requiresSetup ? 'new-password' : 'current-password'}
                  required
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder={requiresSetup ? 'Minimum 6 characters' : 'Enter reception passcode'}
                  className="mt-1.5 block w-full rounded-lg border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-sm text-neutral-950 transition-colors focus:border-[#0B3B36] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B36]/12"
                />
              </div>

              {requiresSetup && (
                <div>
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block text-xs font-medium text-neutral-700"
                  >
                    Confirm Passcode
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => {
                      setConfirmPasscode(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Re-enter passcode"
                    className="mt-1.5 block w-full rounded-lg border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-sm text-neutral-950 transition-colors focus:border-[#0B3B36] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B36]/12"
                  />
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B3B36] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#072B27] disabled:opacity-70"
              >
                {authSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>{requiresSetup ? 'Save Passcode & Continue' : 'Continue to Reception'}</span>
                )}
              </button>

              <button
                type="button"
                onClick={onBackToSite}
                className="block w-full cursor-pointer pt-1 text-center text-xs text-neutral-500 transition-colors hover:text-neutral-900"
              >
                Back to {CLINIC_INFO.name}
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] pt-28 pb-16 text-neutral-900 md:pt-32">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Linear/Stripe Workspace Top Row */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-neutral-500">
              <span>{CLINIC_INFO.shortName}</span>
              <span className="mx-1.5 text-neutral-300" aria-hidden="true">
                /
              </span>
              <span className="text-[#0B3B36]">Reception Bookings</span>
            </p>
            <h1 className="mt-1.5 font-sans text-2xl font-semibold tracking-tight text-neutral-950">
              Patient Enquiries &amp; Schedule
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void fetchEnquiries()}
              disabled={loadingEnquiries}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-neutral-500 ${loadingEnquiries ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => onAuthToken(null)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-600 transition-colors hover:border-red-200 hover:text-red-700 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Crisp 4-Column Metric Bar */}
        <div className="mt-6 grid grid-cols-2 divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-white sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="p-5">
            <p className="text-xs font-medium text-neutral-500">Total Bookings</p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-neutral-950 tabular-nums">
              {kpis.total}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-neutral-500">New Requests</p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-amber-700 tabular-nums">
              {kpis.newCount}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-neutral-500">Confirmed</p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#0B3B36] tabular-nums">
              {kpis.confirmedCount}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-neutral-500">Visited</p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-neutral-600 tabular-nums">
              {kpis.visitedCount}
            </p>
          </div>
        </div>

        {/* Linear-style Filter Bar */}
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by patient name, phone, or Ref ID..."
              aria-label="Search patient bookings"
              className="block h-9 w-full rounded-lg border border-neutral-200 bg-neutral-50/70 pr-3 pl-8.5 text-xs text-neutral-950 placeholder:text-neutral-400 transition-colors focus:border-[#0B3B36] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Filter by booking status"
              className="inline-flex items-center gap-0.5 rounded-lg border border-neutral-200 bg-neutral-50 p-0.5"
            >
              {(['All', ...ALLOWED_STATUSES] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-neutral-950 shadow-2xs'
                        : 'text-neutral-500 hover:text-neutral-900'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <select
              aria-label="Filter by treatment category"
              value={concernFilter}
              onChange={(e) => setConcernFilter(e.target.value)}
              className="h-8 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 focus:border-[#0B3B36] focus:outline-none"
            >
              <option value="All">All Treatments</option>
              {ALL_CONCERN_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {listError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{listError}</span>
          </div>
        )}

        {/* High-Density Stripe/Linear Data Table */}
        <div className="mt-4 overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50/80 font-medium text-neutral-500">
                  <th className="px-5 py-3">Patient &amp; Reference</th>
                  <th className="px-4 py-3">WhatsApp</th>
                  <th className="px-4 py-3">Treatment &amp; Notes</th>
                  <th className="px-4 py-3">Preferred Slot</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {loadingEnquiries && enquiries.length === 0 ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={`skeleton-${idx}`} className="animate-pulse">
                      <td className="px-5 py-3.5">
                        <div className="h-3.5 w-32 rounded bg-neutral-200" />
                        <div className="mt-1.5 h-3 w-24 rounded bg-neutral-100" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="h-3.5 w-24 rounded bg-neutral-200" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="h-3.5 w-40 rounded bg-neutral-200" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="h-3.5 w-28 rounded bg-neutral-200" />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="h-7 w-24 rounded bg-neutral-200" />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="ml-auto h-7 w-28 rounded bg-neutral-200" />
                      </td>
                    </tr>
                  ))
                ) : filteredEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-14 text-center">
                      <p className="text-sm font-medium text-neutral-900">
                        No bookings match the active filters.
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        Adjust your search query or reset status filters to see all enquiries.
                      </p>
                      {(searchQuery || statusFilter !== 'All' || concernFilter !== 'All') && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('All');
                            setConcernFilter('All');
                          }}
                          className="mt-4 inline-flex cursor-pointer items-center rounded-lg border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-800 hover:border-neutral-300"
                        >
                          Clear Filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredEnquiries.map((row) => {
                    const waConfirmMsg = `Hello ${row.patient_name}, greetings from Kayal Skin, Hair and Laser Clinic (Sampath Nagar, Erode). Your appointment request (${row.reference_id}) for ${row.concern_category} on ${row.preferred_date} (${row.preferred_slot}) is received. Please reply to confirm your visit.`;
                    const waUrl = buildWhatsAppUrl(row.whatsapp_phone, waConfirmMsg);

                    return (
                      <tr key={row.id} className="transition-colors hover:bg-neutral-50/70">
                        <td className="px-5 py-3.5 align-top">
                          <p className="text-[13px] font-medium text-neutral-950">
                            {row.patient_name}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-neutral-500 tabular-nums">
                            {row.reference_id}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <p className="font-mono text-xs text-neutral-800 tabular-nums">
                            +91 {row.whatsapp_phone}
                          </p>
                        </td>

                        <td className="max-w-xs px-4 py-3.5 align-top">
                          <p className="font-medium text-neutral-900">{row.concern_category}</p>
                          {row.notes && (
                            <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-500 line-clamp-2">
                              {row.notes}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <p className="font-mono text-xs font-medium text-neutral-900 tabular-nums">
                            {row.preferred_date}
                          </p>
                          <p className="mt-0.5 text-[11px] text-neutral-500">{row.preferred_slot}</p>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <div className="flex items-center gap-1.5">
                            <select
                              aria-label={`Status for ${row.patient_name}`}
                              value={row.status}
                              disabled={updatingId === row.id}
                              onChange={(e) =>
                                void handleStatusChange(row.id, e.target.value as EnquiryStatus)
                              }
                              className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus:border-[#0B3B36] focus:outline-none ${STATUS_STYLE[row.status]}`}
                            >
                              {ALLOWED_STATUSES.map((s) => (
                                <option key={s} value={s} className="bg-white text-neutral-900">
                                  {s}
                                </option>
                              ))}
                            </select>
                            {updatingId === row.id && (
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin text-[#0B3B36]"
                                aria-label="Saving"
                              />
                            )}
                            {savedId === row.id && (
                              <Check className="h-3.5 w-3.5 text-[#0B3B36]" aria-label="Saved" />
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-right align-top">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#0B3B36]/20 bg-white px-3 text-xs font-medium text-[#0B3B36] transition-colors hover:bg-[#0B3B36] hover:text-white whitespace-nowrap"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>WhatsApp Patient</span>
                          </a>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
