import { afterEach, describe, expect, it, vi } from 'vitest';
import { earlyPageViewScript, trackPageView, trackPurchase } from './metaPixel';

const book = { slug: 'smart-protocol', title: 'بروتوكول SMART', price: 1000 };

// Pas d'environnement DOM dans ce dépôt : `window` est simulé à la main.
function fakeWindow(url) {
  const { hostname, search } = new URL(url);
  globalThis.window = { location: { hostname, search }, fbq: vi.fn() };
  return globalThis.window;
}

describe('trackPurchase', () => {
  afterEach(() => { delete globalThis.window; });

  it('sends Purchase once with the amount to pay and the order number as eventID', () => {
    const w = fakeWindow('http://localhost/books/smart-protocol?pixel=1');
    trackPurchase(book, 1, { reference: 'A-001', total: 1400 });
    expect(w.fbq).toHaveBeenCalledTimes(1);
    expect(w.fbq).toHaveBeenCalledWith('track', 'Purchase', {
      value: 1400, currency: 'DZD', content_ids: ['smart-protocol'], content_name: 'بروتوكول SMART', content_type: 'product', num_items: 1,
    }, { eventID: 'A-001' });
  });

  it('falls back to the copies price when the delivery fee is not known yet', () => {
    const w = fakeWindow('http://localhost/books/smart-protocol?pixel=1');
    trackPurchase(book, 2, { reference: 'A-002', total: null });
    expect(w.fbq.mock.calls[0][2]).toMatchObject({ value: 2000, num_items: 2 });
  });

  it('sends nothing on localhost without ?pixel=1', () => {
    const w = fakeWindow('http://localhost/books/smart-protocol');
    trackPurchase(book, 1, { reference: 'A-002', total: 1400 });
    expect(w.fbq).not.toHaveBeenCalled();
  });
});

describe('PageView — parti du HTML, jamais deux fois', () => {
  afterEach(() => { delete globalThis.window; });

  /** Exécute le script du <head> dans une fausse page ; rend ce que le pixel a reçu. */
  function runEarly(url, slug = 'smart-protocol') {
    const { hostname, search } = new URL(url);
    const w = { location: { hostname, search } };
    const loaded = [];
    const d = { createElement: () => ({}), head: { appendChild: (tag) => loaded.push(tag.src) } };
    new Function('window', 'document', earlyPageViewScript(slug))(w, d);
    return { w, loaded, sent: w.fbq ? Array.from(w.fbq.queue, (a) => Array.from(a)) : [] };
  }

  it('the head script loads the pixel and sends PageView at once', () => {
    const { sent, loaded, w } = runEarly('https://smarter-academy.com/books/smart-protocol?fbclid=x');
    expect(loaded).toEqual(['https://connect.facebook.net/en_US/fbevents.js']);
    expect(sent).toEqual([['init', '29440028942323985'], ['track', 'PageView']]);
    expect(w.__SA_PIXEL_PAGEVIEW__).toBe('smart-protocol');
  });

  it('the head script sends nothing on localhost without ?pixel=1', () => {
    expect(runEarly('http://localhost/books/smart-protocol').sent).toEqual([]);
    expect(runEarly('http://localhost/books/smart-protocol?pixel=1').sent).toHaveLength(2);
  });

  it('the head script cannot close its own <script> tag', () => {
    expect(earlyPageViewScript('</script><b>')).not.toContain('</script>');
  });

  it('the page does not repeat a PageView the HTML already sent, but sends the next one', () => {
    const w = fakeWindow('https://smarter-academy.com/books/smart-protocol');
    w.__SA_PIXEL_PAGEVIEW__ = 'smart-protocol';
    trackPageView('smart-protocol');
    expect(w.fbq).not.toHaveBeenCalled();
    trackPageView('smart-protocol');
    expect(w.fbq).toHaveBeenCalledWith('track', 'PageView', undefined);
  });

  it('the page sends PageView itself when the HTML sent it for another book, or not at all', () => {
    const w = fakeWindow('https://smarter-academy.com/books/other');
    w.__SA_PIXEL_PAGEVIEW__ = 'smart-protocol';
    trackPageView('other');
    expect(w.fbq).toHaveBeenCalledTimes(1);
  });
});
