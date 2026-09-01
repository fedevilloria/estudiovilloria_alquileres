/**
 * Utilidad para parsear fechas string (ej. "2026-08-25") evitando el desfasaje UTC
 * que convierte la fecha en el día anterior (ej. 24 a las 21:00 en UTC-3).
 */
export function parseLocalDate(dateInput?: string | Date | null): Date {
  if (!dateInput) return new Date();
  if (dateInput instanceof Date) return dateInput;

  if (typeof dateInput === 'string') {
    const clean = dateInput.split('T')[0].trim();
    const parts = clean.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
        return new Date(y, m - 1, d, 12, 0, 0);
      }
    }
  }

  return new Date(dateInput);
}
