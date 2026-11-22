import { describe, expect, it } from 'vitest';
import { createCase, csvForCases, initialState, transitionCase } from './index';

describe('demo domain rules', () => {
  it('creates exactly one new submitted case', () => {
    const next = createCase(initialState, { kind: 'service_request', categoryCode: 'new_connection', propertyId: 'prop-home', description: 'A valid new connection request.' });
    expect(next.cases).toHaveLength(initialState.cases.length + 1);
    expect(next.cases[0].status).toBe('submitted');
  });

  it('rejects invalid workflow transitions', () => {
    expect(() => transitionCase(initialState.cases[0], 'closed', 'Closing this request.')).toThrow(/Cannot move/);
  });

  it('neutralizes formula-like CSV values and excludes private text', () => {
    const csv = csvForCases([{ ...initialState.cases[0], reference: '=1+1', description: 'private' }]);
    expect(csv).toContain("'=1+1");
    expect(csv).not.toContain('private');
  });
});
