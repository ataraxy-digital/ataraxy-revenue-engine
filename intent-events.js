/* Commercial-intent clicks for the PostHog intent funnel.
   Same file on every language page, next to the PostHog snippet.
   PostHog is only initialized on *.ataraxydigital.com, so every capture
   is guarded and this file does nothing on preview or local hosts.
   Properties come from the link itself. Form values, names, and email
   addresses are never copied onto the event. */
(function () {
  var INTENT_TEXT = /(?:^|\b)(?:contact(?:o|anos)?|contato|cont[aá]ctanos|fale conosco|talk to us|get in touch|hablemos|book(?:ing| a call)?|agendar|agende|demo|demonstration|demostraci[oó]n|demonstra[cç][aã]o|case stud(?:y|ies)|estudo de caso|caso de [eé]xito)(?:\b|$)/i;

  function capture(eventName, props) {
    try {
      var ph = window.posthog;
      if (!ph || typeof ph.capture !== 'function') return;
      ph.capture(eventName, props);
    } catch (err) {}
  }

  function decodePart(value) {
    try {
      return decodeURIComponent(value);
    } catch (err) {
      return value;
    }
  }

  function hostOf(href) {
    try {
      return new URL(href, window.location.href).hostname.toLowerCase();
    } catch (err) {
      return '';
    }
  }

  function visibleLabel(el) {
    var aria = el.getAttribute('aria-label');
    if (aria && aria.trim()) return aria;
    if (el.querySelector('p, h1, h2, h3, h4, h5, div, article, ul, li')) return '';
    return el.textContent || '';
  }

  function cleanText(value) {
    return String(value || '')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, 'email')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
  }

  function cleanHref(href) {
    var value = String(href || '').trim();
    if (/^mailto:/i.test(value)) return 'mailto:';
    return value.slice(0, 300);
  }

  function isWhatsapp(href, host) {
    if (/^whatsapp:/i.test(href)) return true;
    if (host === 'wa.me' || host === 'api.whatsapp.com') return true;
    return /(^|\.)whatsapp\.com$/.test(host);
  }

  function isCommercial(el) {
    var href = (el.getAttribute('href') || '').trim();
    var host = hostOf(href);
    if (/^mailto:/i.test(href) || /^tel:/i.test(href)) return true;
    if (isWhatsapp(href, host)) return true;
    if (host === 'calendly.com' || host.endsWith('.calendly.com')) return true;
    if (host === 'meet.ataraxydigital.com') return true;
    var text = cleanText(visibleLabel(el));
    return !!text && INTENT_TEXT.test(text);
  }

  function pageArea() {
    var parts = (window.location.pathname || '/').split('/').filter(Boolean);
    if (parts.length && /^(en|es|pt)$/i.test(parts[0])) parts.shift();
    if (!parts.length || /^index\.html$/i.test(parts[0])) return 'home';
    var head = decodePart(parts[0]).toLowerCase();
    var rest = parts.slice(1).map(decodePart).join('/');
    if (/^(case|cases|caso|casos|work)$/.test(head)) return 'case:' + (rest || head);
    if (/^(service|services|servicio|servicios)$/.test(head)) return 'service:' + (rest || head);
    if (head === 'demo' || head === 'demos') return 'demo';
    if (/^(blog|post|posts|article|articles|news)$/.test(head)) return 'blog';
    return head;
  }

  document.addEventListener('click', function (event) {
    var node = event.target;
    if (node && node.nodeType === 3) node = node.parentElement;
    if (!node || !node.closest) return;
    var el = node.closest('a, button');
    if (!el || !isCommercial(el)) return;
    capture('cta_click', {
      cta_text: cleanText(visibleLabel(el)),
      cta_href: cleanHref(el.getAttribute('href') || ''),
      page_area: pageArea(),
      page_path: window.location.pathname || '/'
    });
  }, true);
})();
