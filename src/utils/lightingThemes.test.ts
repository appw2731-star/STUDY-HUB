import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  LIGHTING_THEMES,
  LIGHTING_THEME_ORDER,
  parseLightingTheme,
  formatBytes,
  detectInstallEnvironment,
  validateBackupPayload,
  generatePinkNoiseSamples,
  generateBrownNoiseSamples,
  buildAppLauncherHtml,
} from './lightingThemes.ts';

describe('Lighting themes metadata & parsing', () => {
  it('defines all 5 requested lighting environments with accurate dark/light polarity', () => {
    assert.deepEqual(LIGHTING_THEME_ORDER, [
      'cyber-rgb',
      'warm-lamp',
      'aurora-neon',
      'pastel-daylight',
      'pure-midnight',
    ]);
    assert.equal(LIGHTING_THEMES['cyber-rgb'].isDark, true);
    assert.equal(LIGHTING_THEMES['warm-lamp'].isDark, true);
    assert.equal(LIGHTING_THEMES['aurora-neon'].isDark, true);
    assert.equal(LIGHTING_THEMES['pastel-daylight'].isDark, false);
    assert.equal(LIGHTING_THEMES['pure-midnight'].isDark, true);
  });

  it('parses valid theme IDs and falls back safely for unknown values', () => {
    assert.equal(parseLightingTheme('cyber-rgb'), 'cyber-rgb');
    assert.equal(parseLightingTheme('warm-lamp'), 'warm-lamp');
    assert.equal(parseLightingTheme('unknown-theme', 'aurora-neon'), 'aurora-neon');
    assert.equal(parseLightingTheme(null), 'pastel-daylight');
  });
});

describe('formatBytes', () => {
  it('formats storage usage and quotas cleanly', () => {
    assert.equal(formatBytes(0), '0 B');
    assert.equal(formatBytes(-50), '0 B');
    assert.equal(formatBytes(512), '512 B');
    assert.equal(formatBytes(1536), '1.50 KB');
    assert.equal(formatBytes(12 * 1024 * 1024), '12.0 MB');
    assert.equal(formatBytes(2.5 * 1024 * 1024 * 1024), '2.50 GB');
  });
});

describe('detectInstallEnvironment', () => {
  it('identifies iOS Safari, macOS Safari, Android Chrome, Firefox, and in-app browsers', () => {
    const ios = detectInstallEnvironment(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      false
    );
    assert.equal(ios.isIOS, true);
    assert.equal(ios.recommendedPlatform, 'ios');
    assert.equal(ios.isInAppBrowser, false);

    const macSafari = detectInstallEnvironment(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
      false
    );
    assert.equal(macSafari.isMacSafari, true);
    assert.equal(macSafari.recommendedPlatform, 'macos-safari');

    const igInApp = detectInstallEnvironment(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 310.0',
      false
    );
    assert.equal(igInApp.isIOS, true);
    assert.equal(igInApp.isInAppBrowser, true);

    const firefox = detectInstallEnvironment(
      'Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0',
      false
    );
    assert.equal(firefox.isFirefox, true);
    assert.equal(firefox.recommendedPlatform, 'firefox');
  });
});

describe('validateBackupPayload', () => {
  it('accepts valid Study Hub JSON exports and reports accurate counts', () => {
    const result = validateBackupPayload({
      version: 1,
      exportedAt: '2026-11-29T10:00:00.000Z',
      app: 'STUDY HUB',
      data: {
        notes: [{ id: 'n1', title: 'Thermo' }],
        flashcards: [{ id: 'f1', front: 'Q', back: 'A' }, { id: 'f2', front: 'Q2', back: 'A2' }],
        planner: [{ id: 't1', title: 'Revise' }],
        quizzes: [],
        mindmaps: [],
        sessions: [],
        activityLogs: [],
      },
    });
    assert.equal(result.valid, true);
    assert.equal(result.summary?.notes, 1);
    assert.equal(result.summary?.flashcards, 2);
    assert.equal(result.summary?.tasks, 1);
  });

  it('rejects malformed or empty backup JSON safely', () => {
    assert.equal(validateBackupPayload(null).valid, false);
    assert.equal(validateBackupPayload({ nope: true }).valid, false);
    assert.equal(validateBackupPayload({ data: { notes: [] } }).valid, false);
  });
});

describe('Procedural Web Audio noise generators', () => {
  it('generates bounded Pink Noise and Brown Noise Float32Arrays without NaN', () => {
    const pink = generatePinkNoiseSamples(4096, 42);
    const brown = generateBrownNoiseSamples(4096, 42);

    assert.equal(pink.length, 4096);
    assert.equal(brown.length, 4096);

    let pinkEnergy = 0;
    let brownEnergy = 0;
    for (let i = 0; i < 4096; i += 1) {
      assert.ok(Number.isFinite(pink[i]), 'pink sample must be finite');
      assert.ok(pink[i] >= -1 && pink[i] <= 1, 'pink sample within [-1, 1]');
      assert.ok(Number.isFinite(brown[i]), 'brown sample must be finite');
      assert.ok(brown[i] >= -1 && brown[i] <= 1, 'brown sample within [-1, 1]');
      pinkEnergy += Math.abs(pink[i]);
      brownEnergy += Math.abs(brown[i]);
    }
    assert.ok(pinkEnergy > 10, 'pink noise must contain non-zero signal');
    assert.ok(brownEnergy > 10, 'brown noise must contain non-zero signal');
  });
});

describe('buildAppLauncherHtml', () => {
  it('generates a safe standalone HTML launcher redirecting to the live app URL', () => {
    const html = buildAppLauncherHtml('https://studyhub.example.com/', 'STUDY HUB');
    assert.ok(html.includes('https://studyhub.example.com/'));
    assert.ok(html.includes('<title>STUDY HUB — Launching App</title>'));
    const fallback = buildAppLauncherHtml('javascript:alert(1)', 'STUDY HUB');
    assert.ok(!fallback.includes('javascript:alert(1)'));
    assert.ok(fallback.includes('https://studyhub.app/'));
  });
});

