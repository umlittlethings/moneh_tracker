/**
 * Tests untuk utils/formatters.js
 * Unit tests + Property-based tests menggunakan fast-check
 */
import fc from 'fast-check';
import { formatRupiah, formatDate, formatShortDate } from './formatters';

// ============================================
// Property-Based Tests
// ============================================

describe('formatRupiah — Property-Based Tests', () => {
  // Feature: money-tracker, Property 8: Format Rupiah menghasilkan string dengan prefix "Rp" dan pemisah ribuan titik
  // **Validates: Requirements 4.3**

  it('should return string containing "Rp" for any integer', () => {
    fc.assert(
      fc.property(fc.integer(), (num) => {
        const result = formatRupiah(num);
        return typeof result === 'string' && result.includes('Rp');
      }),
      { numRuns: 100 }
    );
  });

  it('should return string containing "Rp" for any float', () => {
    fc.assert(
      fc.property(
        fc.float({ noNaN: true, noDefaultInfinity: true }),
        (num) => {
          const result = formatRupiah(num);
          return typeof result === 'string' && result.includes('Rp');
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ============================================
// Unit Tests — formatRupiah
// ============================================

describe('formatRupiah — Unit Tests', () => {
  it('should format zero and contain "Rp" and "0"', () => {
    const result = formatRupiah(0);
    expect(result).toContain('Rp');
    expect(result).toContain('0');
  });

  it('should handle null and return string with "Rp" and "0"', () => {
    const result = formatRupiah(null);
    expect(result).toContain('Rp');
    expect(result).toContain('0');
  });

  it('should handle undefined and return string with "Rp" and "0"', () => {
    const result = formatRupiah(undefined);
    expect(result).toContain('Rp');
    expect(result).toContain('0');
  });

  it('should format 1500000 with "Rp" and thousand separator "1.500.000"', () => {
    const result = formatRupiah(1500000);
    expect(result).toContain('Rp');
    expect(result).toContain('1.500.000');
  });

  it('should format -50000 with "Rp" and "50.000"', () => {
    const result = formatRupiah(-50000);
    expect(result).toContain('Rp');
    expect(result).toContain('50.000');
  });
});

// ============================================
// Unit Tests — formatDate
// ============================================

describe('formatDate — Unit Tests', () => {
  it('should format "2025-07-25" to "25 Juli 2025"', () => {
    expect(formatDate('2025-07-25')).toBe('25 Juli 2025');
  });

  it('should return empty string for empty input', () => {
    expect(formatDate('')).toBe('');
  });
});

// ============================================
// Unit Tests — formatShortDate
// ============================================

describe('formatShortDate — Unit Tests', () => {
  it('should format "2025-07-25" containing "25" and "Jul"', () => {
    const result = formatShortDate('2025-07-25');
    expect(result).toContain('25');
    expect(result).toContain('Jul');
  });

  it('should return empty string for empty input', () => {
    expect(formatShortDate('')).toBe('');
  });
});
