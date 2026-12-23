/** Mirrors the backend formatter so the screen and the bill image agree. */
export function formatINR(value: number | string, decimals = 2): string {
  const n = Number(value) || 0;
  const neg = n < 0;
  const fixed = Math.abs(n).toFixed(decimals);
  const [intRaw, fracRaw = ""] = fixed.split(".");
  const frac = fracRaw.replace(/0+$/, "");

  let grouped: string;
  if (intRaw.length <= 3) {
    grouped = intRaw;
  } else {
    const last3 = intRaw.slice(-3);
    const rest = intRaw.slice(0, -3);
    grouped = `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${last3}`;
  }

  return `${neg ? "-" : ""}${grouped}${frac ? `.${frac}` : ""}`;
}

export function formatQty(value: number | string): string {
  const n = Number(value) || 0;
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(3)));
}

export function formatDate(value: string | Date): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${d.getFullYear()}`;
}

export function formatDateTime(value: string | Date | null): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${formatDate(d)} ${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

/** yyyy-mm-dd for <input type="date">, in local time. */
export function toDateInput(value: string | Date = new Date()): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}
