// WhatsApp click-to-chat helpers (no API key needed)
export const waNumber = (p = '') => { const d = String(p).replace(/\D/g, '').replace(/^0+/, ''); return d.length === 10 ? `91${d}` : d; };
export const waLink = (phone, text = '') => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
export const waShare = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
