// Small helpers used everywhere: DOM lookup, safe storage access, text escaping and normalising.
export const safe = fn => { try { return fn(); } catch { return null; } };

export const $ = s => document.querySelector(s);

export const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const cap = s => s[0].toUpperCase() + s.slice(1);
// Today as YYYY-MM-DD on the device's own clock. Event and release dates are local dates (Pokémon GO
// events start and end in local time everywhere), so UTC would be a day off around midnight.
export const localToday = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
