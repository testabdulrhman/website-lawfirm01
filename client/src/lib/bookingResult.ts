/** Public booking response boundary. A transport failure is not proof that no booking exists. */
export type MeetingMethod = 'remote' | 'onsite';

export interface BookingResult {
  reference_no: string;
  date: string | null;
  time: string | null;
  service_name: string;
  method: MeetingMethod;
  duration: number;
}

type BookingContext = Pick<BookingResult, 'service_name' | 'method' | 'duration'>;
type Reply =
  | { kind: 'confirmed'; result: BookingResult }
  | { kind: 'slot_taken'; message: string; slots: string[] }
  | { kind: 'rejected'; message: string; reason: 'rate_limited' | 'server_error' }
  | { kind: 'unknown' };

export const BOOKING_RESULT_KEY = 'redwan_booking_result';

function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function reference(value: unknown): string | null {
  // The API returns a textual booking reference, not the numeric database ID.
  return typeof value === 'string' && value.trim() && value.length <= 100
    ? value.trim()
    : null;
}

function date(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
    ? value
    : null;
}

function time(value: unknown): string | null {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : null;
}

function minutes(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}

/** Only the contract's affirmative response with a reference is confirmation. */
export function classifyBookingResponse(status: number, body: unknown, context: BookingContext): Reply {
  const data = object(body);
  if (!data) return { kind: 'unknown' };
  const ref = reference(data.reference_no);
  if (status >= 200 && status < 300 && data.ok === true && !data.error && ref) {
    return {
      kind: 'confirmed',
      result: {
        reference_no: ref,
        date: date(data.date),
        time: time(data.time),
        service_name: context.service_name,
        method: context.method,
        duration: minutes(data.duration_minutes) ?? context.duration,
      },
    };
  }

  // These documented statuses reject the request before appointment creation.
  // 5xx may occur after the server commits the appointment.
  const message = typeof data.error === 'string' && data.error.trim() ? data.error : null;
  if (status === 409 && message) {
    return {
      kind: 'slot_taken',
      message,
      slots: Array.isArray(data.slots) ? data.slots.map(time).filter((slot): slot is string => slot !== null) : [],
    };
  }
  if ([400, 403, 413, 429].includes(status) && message) {
    return { kind: 'rejected', message, reason: status === 429 ? 'rate_limited' : 'server_error' };
  }
  return { kind: 'unknown' };
}

/** A missing or malformed stored receipt must not make the confirmation page claim success. */
export function readBookingResult(raw: string | null): BookingResult | null {
  try {
    const data = object(raw ? JSON.parse(raw) : null);
    const ref = reference(data?.reference_no);
    const duration = minutes(data?.duration);
    if (!data || !ref || duration === null || typeof data.service_name !== 'string' ||
        (data.method !== 'remote' && data.method !== 'onsite')) return null;
    return { reference_no: ref, date: date(data.date), time: time(data.time),
      service_name: data.service_name, method: data.method, duration };
  } catch {
    return null;
  }
}

/** Browser storage/navigation/measurement are optional, not booking outcomes. */
export function bestEffort(action: () => void): boolean {
  try {
    action();
    return true;
  } catch {
    return false;
  }
}

export function storeBookingResult(result: BookingResult, storage: Pick<Storage, 'setItem' | 'getItem'>): boolean {
  const raw = JSON.stringify(result);
  return bestEffort(() => storage.setItem(BOOKING_RESULT_KEY, raw)) &&
    bestEffort(() => {
      if (storage.getItem(BOOKING_RESULT_KEY) !== raw) throw new Error('Receipt not stored');
    });
}
