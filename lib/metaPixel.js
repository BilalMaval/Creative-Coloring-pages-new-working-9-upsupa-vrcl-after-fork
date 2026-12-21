// Meta (Facebook) Pixel helpers. Client-side only; every function is safe to call anywhere (server, no pixel configured, ad blocker).
// The pixel itself is loaded once by components/MetaPixel.js (in the brand layout). Events fired before it is ready are kept in a
// small buffer and sent as soon as it starts, so a fast click never loses an event.

export const PIXEL_CURRENCY = 'USD'; // the shop charges in US dollars (see app/api/stripe/create-checkout)

const BUFFER_MAX = 20;

// The same small "queue" function Meta's own snippet creates. fbevents.js picks up whatever was queued when it loads.
export function ensureFbq() {
  if (typeof window === 'undefined') return null;
  if (window.fbq) return window.fbq;
  const n = function () {
    if (n.callMethod) n.callMethod.apply(n, arguments);
    else n.queue.push(arguments);
  };
  window.fbq = n;
  if (!window._fbq) window._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = '2.0';
  n.queue = [];
  return n;
}

function send(args) {
  if (typeof window === 'undefined') return;
  try {
    if (window.__ccpPixelId) {
      ensureFbq()(...args);
      return;
    }
    // Pixel not started yet (or this brand has none): keep a few events, MetaPixel flushes them on start
    const buf = (window.__ccpPixelBuf = window.__ccpPixelBuf || []);
    if (buf.length < BUFFER_MAX) buf.push(args);
  } catch {
    // never let tracking break the page
  }
}

export function flushPixelBuffer() {
  if (typeof window === 'undefined') return;
  const buf = window.__ccpPixelBuf || [];
  window.__ccpPixelBuf = [];
  buf.forEach((args) => send(args));
}

export function pixelPageView() { send(['track', 'PageView']); }

// Standard events: fbq('track', name, params, { eventID })
export function pixelTrack(name, params, eventID) {
  send(eventID ? ['track', name, params || {}, { eventID }] : ['track', name, params || {}]);
}

// Custom events (not one of Meta's standard names)
export function pixelTrackCustom(name, params) { send(['trackCustom', name, params || {}]); }

const money = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Product or bundle -> the fields Meta wants. `price` is what the customer actually pays.
export function contentParams(item, qty = 1) {
  const price = money(item.salePrice || item.price);
  return {
    content_ids: [String(item.id)],
    content_name: item.title,
    content_type: 'product',
    contents: [{ id: String(item.id), quantity: qty }],
    value: money(price * qty),
    currency: PIXEL_CURRENCY,
  };
}

// A whole cart: items are { id, title, price, quantity }
export function cartParams(items, valueOverride) {
  const list = Array.isArray(items) ? items : [];
  const value = list.reduce((s, i) => s + (parseFloat(i.price) || 0) * (i.quantity || 1), 0);
  return {
    content_ids: list.map((i) => String(i.id)),
    contents: list.map((i) => ({ id: String(i.id), quantity: i.quantity || 1 })),
    content_type: 'product',
    num_items: list.reduce((s, i) => s + (i.quantity || 1), 0),
    value: money(valueOverride ?? value),
    currency: PIXEL_CURRENCY,
  };
}

// Once per order, even if the thank-you page is reloaded or reopened (the order number is also sent as eventID, which lets Meta
// drop a duplicate if a server-side event is ever added later).
export function pixelPurchaseOnce(orderNumber, params) {
  if (typeof window === 'undefined' || !orderNumber) return;
  const key = `fbq_purchase_${orderNumber}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
  } catch {
    // storage blocked: still send once for this page view
  }
  pixelTrack('Purchase', params, `purchase_${orderNumber}`);
}
