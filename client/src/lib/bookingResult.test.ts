import { describe, expect, it } from 'vitest';
import { bestEffort, BOOKING_RESULT_KEY, classifyBookingResponse, readBookingResult, storeBookingResult } from './bookingResult';

const context = { service_name: 'خدمة تجريبية', method: 'remote' as const, duration: 30 };
const body = { ok: true, reference_no: 'TEST-001', date: '2027-01-03', time: '10:00', duration_minutes: 45 };
const result = { reference_no: 'TEST-001', date: '2027-01-03', time: '10:00', ...context, duration: 45 };

describe('booking confirmation evidence', () => {
  it('accepts a confirmed response and stores only receipt fields', () => {
    expect(classifyBookingResponse(200, { ...body, name: 'private', phone: 'private', meeting_link: 'private' }, context))
      .toEqual({ kind: 'confirmed', result });
  });
  it('accepts the documented duplicate response without guessing a new reference', () => {
    expect(classifyBookingResponse(200, { ok: true, duplicate: true, reference_no: 'TEST-001', date: '2027-01-03', time: '10:00' }, context))
      .toEqual({ kind: 'confirmed', result: { ...result, duration: 30 } });
  });
  it('keeps a valid confirmation reference even when date and time are missing or unusable', () => {
    expect(classifyBookingResponse(200, { ...body, date: '2027-02-30', time: '32:99' }, context))
      .toEqual({ kind: 'confirmed', result: { ...result, date: null, time: null } });
  });
  it.each([null, [], 'bad', {}, { ok: true }, { reference_no: 'TEST-001' }, { ok: false, reference_no: 'TEST-001' }, { ok: true, reference_no: '  ' }, { ...body, error: 'unexpected' }, { ok: true, reference_no: 17 }])
    ('does not claim confirmation for malformed body %j', data => {
      expect(classifyBookingResponse(200, data, context)).toEqual({ kind: 'unknown' });
    });
  it('retains slot rejection and filters malformed times without a crash', () => {
    expect(classifyBookingResponse(409, { error: 'غير متاح', slots: ['11:00', '99:00', null] }, context))
      .toEqual({ kind: 'slot_taken', message: 'غير متاح', slots: ['11:00'] });
  });
  it.each([400, 403, 413, 429])('permits retry only for a documented rejection (%i)', status => {
    expect(classifyBookingResponse(status, { error: 'رفض' }, context))
      .toEqual({ kind: 'rejected', message: 'رفض', reason: status === 429 ? 'rate_limited' : 'server_error' });
  });
  it.each([500, 502, 503, 504, 408, 409, 422])('treats ambiguous HTTP %i as unknown', status => {
    expect(classifyBookingResponse(status, status === 409 ? {} : { error: 'غير معروف' }, context))
      .toEqual({ kind: 'unknown' });
  });
});
describe('optional browser effects', () => {
  it('contains a throwing analytics action', () => {
    expect(bestEffort(() => { throw new Error('tracker'); })).toBe(false);
  });
  it('validates stored JSON and rejects missing or corrupt receipt', () => {
    expect(readBookingResult(JSON.stringify(result))).toEqual(result);
    expect(readBookingResult(null)).toBeNull();
    expect(readBookingResult('{')).toBeNull();
    expect(readBookingResult(JSON.stringify({ ...result, reference_no: '' }))).toBeNull();
  });
  it('stores and checks the exact receipt without additional properties', () => {
    const map = new Map<string, string>();
    expect(storeBookingResult(result, {
      setItem: (k, v) => { map.set(k, v); },
      getItem: k => map.get(k) ?? null,
    })).toBe(true);
    expect(readBookingResult(map.get(BOOKING_RESULT_KEY)!)).toEqual(result);
  });
  it('does not navigate when receipt writing or readback fails', () => {
    expect(storeBookingResult(result, { setItem: () => { throw new Error('blocked'); }, getItem: () => null })).toBe(false);
    expect(storeBookingResult(result, { setItem: () => {}, getItem: () => null })).toBe(false);
    expect(storeBookingResult(result, { setItem: () => {}, getItem: () => { throw new Error('blocked'); } })).toBe(false);
  });
});
