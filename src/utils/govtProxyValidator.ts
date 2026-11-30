/**
 * Strict SSRF-safe allowlist validator and HTML rewriter for the
 * Bangladesh Government Education In-App Portal Viewer (`/api/govt-portal/view`).
 */

export const ALLOWED_GOVT_DOMAINS: readonly string[] = [
  'moedu.gov.bd',
  'shed.gov.bd',
  'tmed.gov.bd',
  'bteb.gov.bd',
  'btebadmission.gov.bd',
  'techedu.gov.bd',
  'nctb.gov.bd',
  'dshe.gov.bd',
  'educationboardresults.gov.bd',
  'eboardresults.com',
  'xiclassadmission.gov.bd',
  'muktopaath.gov.bd',
  'pmeat.gov.bd',
  'bangladesh.gov.bd',
  'bdris.gov.bd',
  'nhd.gov.bd',
  'duet.ac.bd',
  'admission.duetbd.org',
  'dhakaeducationboard.gov.bd',
  'moedu.portal.gov.bd',
  'bteb.portal.gov.bd',
  'techedu.portal.gov.bd',
  'nctb.portal.gov.bd',
  'dshe.portal.gov.bd',
  'tmed.portal.gov.bd',
  'shed.portal.gov.bd',
  'pmeat.portal.gov.bd',
];

const IPV4_PATTERN = /^\d{1,3}(\.\d{1,3}){3}$/;

export interface GovtUrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  hostname?: string;
  reason?: string;
}

/**
 * Checks whether a hostname matches or is a direct subdomain of an allowlisted
 * Bangladesh government education domain.
 */
export function isAllowedGovtHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!host) return false;
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    return false;
  }
  if (IPV4_PATTERN.test(host) || host.includes(':')) {
    return false;
  }
  return ALLOWED_GOVT_DOMAINS.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`)
  );
}

/**
 * Strictly validates an untrusted URL before the backend proxy fetches it.
 * Blocks non-HTTP(S) schemes, credentials, custom ports, private/loopback IPs,
 * and any host outside the curated Bangladesh government education allowlist.
 */
export function validateGovtProxyUrl(rawUrl: string): GovtUrlValidationResult {
  if (typeof rawUrl !== 'string' || !rawUrl.trim() || rawUrl.length > 1200) {
    return { valid: false, reason: 'Missing or oversized URL.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, reason: 'Malformed URL.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, reason: 'Only HTTP and HTTPS protocols are allowed.' };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: 'Embedded credentials are not permitted.' };
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    return { valid: false, reason: 'Non-standard ports are not permitted.' };
  }

  if (!isAllowedGovtHostname(parsed.hostname)) {
    return { valid: false, reason: 'Host is not in the official Bangladesh govt portal allowlist.' };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    hostname: parsed.hostname.toLowerCase(),
  };
}

/**
 * Escapes HTML special characters for safe embedding inside attributes/text.
 */
export function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Rewrites fetched government portal HTML so relative assets resolve cleanly
 * via `<base>`, same-allowlist navigation stays inside the in-app proxy viewer,
 * external/PDF links open safely in a new tab, and frame-busting scripts cannot
 * break out of the sandboxed iframe.
 */
export function prepareProxiedGovtHtml(html: string, finalUrl: string): string {
  let baseOriginUrl: URL;
  try {
    baseOriginUrl = new URL(finalUrl);
  } catch {
    return html;
  }

  // Strip upstream CSP / X-Frame-Options meta tags that block framing
  let cleaned = html
    .replace(/<meta[^>]+http-equiv=["']?(?:Content-Security-Policy|X-Frame-Options)["']?[^>]*>/gi, '')
    // Neutralize common frame-busting top.location / parent.location redirects
    .replace(/\b(?:window\.)?(?:top|parent)\.location(?:\.href|\.replace)?\s*(?:=|\()/gi, 'void(');

  // Rewrite anchor hrefs so allowlisted govt page links stay inside the in-app viewer
  // while downloadable PDFs or external domains open safely in a new tab.
  cleaned = cleaned.replace(
    /<a\b([^>]*?)\bhref=(["'])([^"']+)\2([^>]*)>/gi,
    (fullMatch, before, quote, rawHref, after) => {
      const trimmed = rawHref.trim();
      if (
        !trimmed ||
        trimmed.startsWith('#') ||
        /^javascript:/i.test(trimmed) ||
        /^mailto:/i.test(trimmed) ||
        /^tel:/i.test(trimmed)
      ) {
        return fullMatch;
      }

      let resolved: URL;
      try {
        resolved = new URL(trimmed, baseOriginUrl);
      } catch {
        return fullMatch;
      }

      const isDownloadable = /\.(pdf|docx?|xlsx?|pptx?|zip|rar|png|jpe?g|webp)(\?.*)?$/i.test(
        resolved.pathname
      );

      // Strip any existing target attribute to apply deterministic routing
      const cleanAttrs = `${before} ${after}`.replace(/\btarget=(["'])[^"']*\1/gi, '').trim();

      if (!isDownloadable && isAllowedGovtHostname(resolved.hostname)) {
        const proxiedHref = `/api/govt-portal/view?url=${encodeURIComponent(resolved.toString())}`;
        return `<a ${cleanAttrs} href=${quote}${proxiedHref}${quote} target="_self">`;
      }

      if (resolved.protocol === 'https:' || resolved.protocol === 'http:') {
        return `<a ${cleanAttrs} href=${quote}${escapeHtmlText(resolved.toString())}${quote} target="_blank" rel="noopener noreferrer">`;
      }

      return fullMatch;
    }
  );

  // Helper to route allowlisted govt static assets (CSS, JS, images) through our CORP-safe asset proxy
  const rewriteAssetAttr = (
    match: string,
    tagPrefix: string,
    attrName: string,
    quote: string,
    rawVal: string,
    tagSuffix: string
  ): string => {
    const trimmed = rawVal.trim();
    if (
      !trimmed ||
      trimmed.startsWith('#') ||
      /^data:/i.test(trimmed) ||
      /^javascript:/i.test(trimmed) ||
      trimmed.startsWith('/api/govt-portal/')
    ) {
      return match;
    }
    let resolved: URL;
    try {
      resolved = new URL(trimmed, baseOriginUrl);
    } catch {
      return match;
    }
    if (isAllowedGovtHostname(resolved.hostname)) {
      const proxiedAsset = `/api/govt-portal/asset?url=${encodeURIComponent(resolved.toString())}`;
      return `${tagPrefix}${attrName}=${quote}${proxiedAsset}${quote}${tagSuffix}`;
    }
    if (resolved.protocol === 'https:' || resolved.protocol === 'http:') {
      return `${tagPrefix}${attrName}=${quote}${escapeHtmlText(resolved.toString())}${quote}${tagSuffix}`;
    }
    return match;
  };

  cleaned = cleaned
    .replace(
      /(<link\b[^>]*?\b)(href)=(["'])([^"']+)\3([^>]*>)/gi,
      rewriteAssetAttr
    )
    .replace(
      /(<img\b[^>]*?\b)(src)=(["'])([^"']+)\3([^>]*>)/gi,
      rewriteAssetAttr
    )
    .replace(
      /(<script\b[^>]*?\b)(src)=(["'])([^"']+)\3([^>]*>)/gi,
      rewriteAssetAttr
    );

  // Inject responsive fit styles into <head> (without overriding our own-origin /api/govt-portal/ paths with an external <base>)
  const mobileFixStyle = `<style id="studyhub-proxy-fit">html,body{max-width:100vw;overflow-x:auto;}img,table,iframe{max-width:100%;}</style>`;

  if (/<head\b[^>]*>/i.test(cleaned)) {
    cleaned = cleaned.replace(/<head\b[^>]*>/i, (m) => `${m}\n${mobileFixStyle}`);
  } else {
    cleaned = `${mobileFixStyle}\n${cleaned}`;
  }

  return cleaned;
}

/**
 * Rewrites url(...) asset references inside proxied CSS files so fonts and background
 * images from allowlisted Bangladesh govt servers load without CORP/CORS errors.
 */
export function rewriteProxiedGovtCss(css: string, cssFinalUrl: string): string {
  let baseCssUrl: URL;
  try {
    baseCssUrl = new URL(cssFinalUrl);
  } catch {
    return css;
  }

  return css.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, (full, quote, rawRef) => {
    const trimmed = rawRef.trim();
    if (!trimmed || /^data:/i.test(trimmed) || trimmed.startsWith('/api/govt-portal/')) {
      return full;
    }
    let resolved: URL;
    try {
      resolved = new URL(trimmed, baseCssUrl);
    } catch {
      return full;
    }
    if (isAllowedGovtHostname(resolved.hostname)) {
      const proxied = `/api/govt-portal/asset?url=${encodeURIComponent(resolved.toString())}`;
      return `url(${quote}${proxied}${quote})`;
    }
    return full;
  });
}

/**
 * Builds a clean, self-contained bilingual fallback HTML page for the in-app iframe
 * whenever a remote government portal server is temporarily offline or times out.
 */
export function buildProxiedFallbackHtml(params: {
  url: string;
  hostname: string;
  lang?: 'bn' | 'en';
  reason?: string;
}): string {
  const safeUrl = escapeHtmlText(params.url);
  const safeHost = escapeHtmlText(params.hostname);
  const isBn = params.lang !== 'en';
  const heading = isBn
    ? 'সরকারি সার্ভারটি এই মুহূর্তে ধীরগতির বা সাময়িকভাবে সাড়া দিচ্ছে না'
    : 'Government server is temporarily slow or unreachable';
  const subtitle = isBn
    ? `${safeHost} থেকে সরাসরি পেজ লোড হতে সময় লাগছে। আপনি নিচের বাটনে ক্লিক করে সরাসরি নতুন ট্যাবে ওয়েবসাইটটি খুলতে পারেন অথবা আবার চেষ্টা করতে পারেন।`
    : `Could not reach ${safeHost} inside the viewer right now. You can open the official website directly in a new tab or retry below.`;
  const openBtn = isBn ? 'নতুন ট্যাবে অফিশিয়াল ওয়েবসাইট খুলুন ↗' : 'Open Official Website in New Tab ↗';

  return `<!doctype html>
<html lang="${isBn ? 'bn' : 'en'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${safeHost}</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; box-sizing: border-box; }
    .card { max-width: 460px; width: 100%; background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 24px; text-align: center; box-shadow: 0 12px 32px rgba(0,0,0,0.35); }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(16,185,129,0.15); color: #34d399; font-size: 12px; font-weight: 600; margin-bottom: 12px; }
    h1 { font-size: 17px; margin: 0 0 10px; line-height: 1.45; }
    p { font-size: 13px; color: #cbd5e1; margin: 0 0 20px; line-height: 1.6; }
    a.btn { display: inline-block; background: #059669; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 13px; padding: 10px 18px; border-radius: 10px; }
    a.btn:hover { background: #10b981; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">${safeHost}</div>
    <h1>${heading}</h1>
    <p>${subtitle}</p>
    <a class="btn" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${openBtn}</a>
  </div>
</body>
</html>`;
}
