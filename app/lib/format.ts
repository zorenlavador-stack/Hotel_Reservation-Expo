const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s: string) => new Date(s.slice(0, 10) + 'T00:00:00');
export const addDays = (s: string, n: number) => {
  const d = fromISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
};
export const today = () => toISO(new Date());
export const nightsBetween = (a: string, b: string) =>
  Math.max(0, Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / 86400000));

export const money = (n: number) =>
  '₱' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const shortMoney = (n: number) => '₱' + n.toLocaleString('en-US');
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const shortDate = (s: string) =>
  fromISO(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const newKey = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
