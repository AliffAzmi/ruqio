import { describe, expect, it } from 'vitest';
import { apiError, apiSuccess } from '../src/contracts/api';

const requestId = '7b47a1e6-80dc-4fb1-bd63-6d97e058899e';
describe('API envelopes', () => {
  it('preserves payload and correlation in the documented envelope', () => {
    expect(apiSuccess({ status: 'live' }, requestId)).toEqual({
      data: { status: 'live' },
      meta: { requestId },
    });
  });
  it('returns only explicit safe error metadata', () => {
    expect(apiError('NOT_READY', 'errors.notReady', requestId)).toEqual({
      error: { code: 'NOT_READY', messageKey: 'errors.notReady' },
      meta: { requestId },
    });
  });
  it('rejects malformed correlation identifiers', () => {
    expect(() => apiSuccess(null, 'untrusted\nheader')).toThrow();
    expect(() => apiError('NOT_READY', 'errors.notReady', '')).toThrow();
  });
});
