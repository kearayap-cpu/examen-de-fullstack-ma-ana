// Utilidades para RUT chileno
export const cleanRut = (v) => (v || '').replace(/[^0-9kK]/g, '').toUpperCase();

/** Formatea mientras se escribe: 12.345.678-5 */
export const formatRut = (v) => {
  const c = cleanRut(v).slice(0, 9);
  if (c.length <= 1) return c;
  const body = c.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${body}-${c.slice(-1)}`;
};

/** Valida largo y dígito verificador (módulo 11) */
export const isValidRut = (v) => {
  const c = cleanRut(v);
  if (!/^\d{7,8}[0-9K]$/.test(c)) return false;
  const body = c.slice(0, -1);
  let sum = 0, mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const r = 11 - (sum % 11);
  const dv = r === 11 ? '0' : r === 10 ? 'K' : String(r);
  return dv === c.slice(-1);
};

/** Formato que se envía al backend: 12345678-5 */
export const rutForApi = (v) => {
  const c = cleanRut(v);
  return c.length > 1 ? `${c.slice(0, -1)}-${c.slice(-1)}` : c;
};
