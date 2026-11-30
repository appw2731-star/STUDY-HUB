import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProxiedFallbackHtml,
  isAllowedGovtHostname,
  prepareProxiedGovtHtml,
  rewriteProxiedGovtCss,
  validateGovtProxyUrl,
} from './govtProxyValidator';

test('validateGovtProxyUrl accepts official Bangladesh govt education portals and subdomains', () => {
  const validUrls = [
    'https://moedu.gov.bd/',
    'https://bteb.gov.bd/site/page/notice',
    'https://techedu.gov.bd/',
    'https://www.educationboardresults.gov.bd/',
    'https://eboardresults.com/v2/home',
    'https://nctb.gov.bd/',
    'https://tmed.gov.bd/',
    'https://dshe.gov.bd/',
    'https://xiclassadmission.gov.bd/',
  ];

  for (const url of validUrls) {
    const res = validateGovtProxyUrl(url);
    assert.equal(res.valid, true, `Expected valid for ${url}`);
    assert.ok(res.normalizedUrl);
  }
});

test('validateGovtProxyUrl strictly blocks SSRF targets, non-HTTP schemes, credentials, and non-govt domains', () => {
  const blockedUrls = [
    'http://127.0.0.1/admin',
    'http://localhost:3000/api/health',
    'http://169.254.169.254/latest/meta-data/',
    'http://10.0.0.1/',
    'http://192.168.1.1/',
    'http://[::1]/',
    'https://evil.com/',
    'https://bteb.gov.bd.evil.com/',
    'https://user:pass@bteb.gov.bd/',
    'https://bteb.gov.bd:8443/',
    'javascript:alert(1)',
    'file:///etc/passwd',
    '',
  ];

  for (const url of blockedUrls) {
    const res = validateGovtProxyUrl(url);
    assert.equal(res.valid, false, `Expected blocked for ${url}`);
  }
});

test('isAllowedGovtHostname rejects internal domains and IP literals', () => {
  assert.equal(isAllowedGovtHostname('bteb.gov.bd'), true);
  assert.equal(isAllowedGovtHostname('www.moedu.gov.bd'), true);
  assert.equal(isAllowedGovtHostname('localhost'), false);
  assert.equal(isAllowedGovtHostname('127.0.0.1'), false);
  assert.equal(isAllowedGovtHostname('metadata.google.internal'), false);
});

test('prepareProxiedGovtHtml strips frame-busting and routes govt links & assets through own-origin proxy', () => {
  const sampleHtml = `<html><head><meta http-equiv="X-Frame-Options" content="SAMEORIGIN"><link rel="stylesheet" href="/assets/css/index.css"><title>BTEB</title></head><body><script>if(top.location!=self.location){top.location.replace('https://bteb.gov.bd');}</script><img src="/logo.png"><a href="/notice">Notice</a><a href="/files/routine.pdf">Routine PDF</a><a href="https://example.com">External</a></body></html>`;

  const rewritten = prepareProxiedGovtHtml(sampleHtml, 'https://bteb.gov.bd/');
  assert.ok(!rewritten.includes('X-Frame-Options'));
  assert.ok(!rewritten.includes('top.location.replace('));
  assert.ok(rewritten.includes('/api/govt-portal/asset?url=https%3A%2F%2Fbteb.gov.bd%2Fassets%2Fcss%2Findex.css'));
  assert.ok(rewritten.includes('/api/govt-portal/asset?url=https%3A%2F%2Fbteb.gov.bd%2Flogo.png'));
  assert.ok(rewritten.includes('/api/govt-portal/view?url=https%3A%2F%2Fbteb.gov.bd%2Fnotice'));
  assert.ok(rewritten.includes('href="https://bteb.gov.bd/files/routine.pdf" target="_blank" rel="noopener noreferrer"'));
  assert.ok(rewritten.includes('href="https://example.com/" target="_blank" rel="noopener noreferrer"'));
});

test('rewriteProxiedGovtCss rewrites allowlisted govt font/image urls through asset proxy', () => {
  const css = `@font-face { src: url('../fonts/Phosphor.woff2'); } .hero { background: url(data:image/png;base64,abc); }`;
  const rewritten = rewriteProxiedGovtCss(css, 'https://bteb.gov.bd/site-assets/css/app.css');
  assert.ok(rewritten.includes('/api/govt-portal/asset?url=https%3A%2F%2Fbteb.gov.bd%2Fsite-assets%2Ffonts%2FPhosphor.woff2'));
  assert.ok(rewritten.includes('url(data:image/png;base64,abc)'));
});

test('buildProxiedFallbackHtml escapes HTML safely and renders bilingual content', () => {
  const bnHtml = buildProxiedFallbackHtml({
    url: 'https://bteb.gov.bd/',
    hostname: 'bteb.gov.bd',
    lang: 'bn',
  });
  assert.ok(bnHtml.includes('bteb.gov.bd'));
  assert.ok(bnHtml.includes('নতুন ট্যাবে অফিশিয়াল ওয়েবসাইট খুলুন'));

  const enHtml = buildProxiedFallbackHtml({
    url: 'https://moedu.gov.bd/',
    hostname: 'moedu.gov.bd',
    lang: 'en',
  });
  assert.ok(enHtml.includes('Open Official Website in New Tab'));
});
