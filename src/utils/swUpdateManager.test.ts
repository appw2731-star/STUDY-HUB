import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_SW_UPDATE_STATE,
  getSyncStatusDescriptor,
  shouldPollForUpdate,
  shouldShowUpdatePrompt,
  swUpdateReducer,
} from './swUpdateManager';

test('swUpdateReducer transitions cleanly through update discovery, dismissal, reopen, and apply', () => {
  assert.equal(shouldShowUpdatePrompt(INITIAL_SW_UPDATE_STATE), false);

  // New Service Worker waiting triggers visible update prompt
  const available = swUpdateReducer(INITIAL_SW_UPDATE_STATE, { type: 'NEED_REFRESH' });
  assert.equal(available.status, 'update-available');
  assert.equal(available.needRefresh, true);
  assert.equal(available.dismissed, false);
  assert.equal(shouldShowUpdatePrompt(available), true);

  // Dismissing hides the toast but preserves needRefresh so Settings can still apply it
  const dismissed = swUpdateReducer(available, { type: 'DISMISS' });
  assert.equal(dismissed.needRefresh, true);
  assert.equal(dismissed.dismissed, true);
  assert.equal(shouldShowUpdatePrompt(dismissed), false);

  // Reopening brings the prompt back
  const reopened = swUpdateReducer(dismissed, { type: 'REOPEN_PROMPT' });
  assert.equal(reopened.dismissed, false);
  assert.equal(reopened.status, 'update-available');
  assert.equal(shouldShowUpdatePrompt(reopened), true);

  // Starting apply enters updating state
  const updating = swUpdateReducer(reopened, { type: 'APPLY_UPDATE_START' });
  assert.equal(updating.status, 'updating');
  assert.equal(shouldShowUpdatePrompt(updating), true);
});

test('swUpdateReducer preserves retry capability on apply error and handles manual checks', () => {
  const checking = swUpdateReducer(INITIAL_SW_UPDATE_STATE, { type: 'CHECK_START' });
  assert.equal(checking.status, 'checking');

  const upToDate = swUpdateReducer(checking, {
    type: 'CHECK_COMPLETE',
    hasUpdate: false,
    now: 1_700_000_000_000,
  });
  assert.equal(upToDate.status, 'up-to-date');
  assert.equal(upToDate.needRefresh, false);
  assert.equal(upToDate.lastCheckedAt, 1_700_000_000_000);
  assert.equal(shouldShowUpdatePrompt(upToDate), false);

  const found = swUpdateReducer(upToDate, {
    type: 'CHECK_COMPLETE',
    hasUpdate: true,
    now: 1_700_000_060_000,
  });
  assert.equal(found.status, 'update-available');
  assert.equal(found.needRefresh, true);
  assert.equal(shouldShowUpdatePrompt(found), true);

  const errored = swUpdateReducer(found, {
    type: 'APPLY_UPDATE_ERROR',
    message: 'Activation timed out',
  });
  assert.equal(errored.status, 'error');
  assert.equal(errored.needRefresh, true);
  assert.equal(errored.errorMessage, 'Activation timed out');
  assert.equal(shouldShowUpdatePrompt(errored), true);
});

test('swUpdateReducer prioritizes update-available over offline-ready notice', () => {
  const offline = swUpdateReducer(INITIAL_SW_UPDATE_STATE, { type: 'OFFLINE_READY' });
  assert.equal(offline.status, 'offline-ready');
  assert.equal(offline.offlineReady, true);
  assert.equal(shouldShowUpdatePrompt(offline), true);

  const cleared = swUpdateReducer(offline, { type: 'CLEAR_OFFLINE_READY' });
  assert.equal(cleared.offlineReady, false);
  assert.equal(cleared.status, 'idle');
  assert.equal(shouldShowUpdatePrompt(cleared), false);

  // If update is already available, offline-ready should not overwrite status
  const withUpdate = swUpdateReducer(INITIAL_SW_UPDATE_STATE, { type: 'NEED_REFRESH' });
  const afterOffline = swUpdateReducer(withUpdate, { type: 'OFFLINE_READY' });
  assert.equal(afterOffline.status, 'update-available');
  assert.equal(afterOffline.needRefresh, true);
});

test('shouldPollForUpdate enforces online, visibility, and minimum interval guards', () => {
  const now = 10_000_000;
  const fiveMin = 5 * 60 * 1000;

  assert.equal(
    shouldPollForUpdate({ now, lastCheckedAt: null, minIntervalMs: fiveMin, isOnline: true, isVisible: true }),
    true
  );
  assert.equal(
    shouldPollForUpdate({ now, lastCheckedAt: null, minIntervalMs: fiveMin, isOnline: false, isVisible: true }),
    false
  );
  assert.equal(
    shouldPollForUpdate({ now, lastCheckedAt: null, minIntervalMs: fiveMin, isOnline: true, isVisible: false }),
    false
  );
  assert.equal(
    shouldPollForUpdate({
      now,
      lastCheckedAt: now - 60_000,
      minIntervalMs: fiveMin,
      isOnline: true,
      isVisible: true,
    }),
    false
  );
  assert.equal(
    shouldPollForUpdate({
      now,
      lastCheckedAt: now - fiveMin,
      minIntervalMs: fiveMin,
      isOnline: true,
      isVisible: true,
    }),
    true
  );
});

test('getSyncStatusDescriptor maps online cloud sync and offline states accurately in EN and BN', () => {
  const cloudEn = getSyncStatusDescriptor({ isOnline: true, isCloudSignedIn: true, lang: 'en' });
  assert.equal(cloudEn.mode, 'cloud-sync');
  assert.equal(cloudEn.tone, 'emerald');
  assert.match(cloudEn.label, /syncing with cloud/i);

  const localOnline = getSyncStatusDescriptor({ isOnline: true, isCloudSignedIn: false, lang: 'en' });
  assert.equal(localOnline.mode, 'online-local');
  assert.equal(localOnline.tone, 'emerald');

  const offlineEn = getSyncStatusDescriptor({ isOnline: false, isCloudSignedIn: true, lang: 'en' });
  assert.equal(offlineEn.mode, 'offline');
  assert.equal(offlineEn.tone, 'amber');
  assert.match(offlineEn.label, /offline mode/i);

  const offlineBn = getSyncStatusDescriptor({ isOnline: false, isCloudSignedIn: false, lang: 'bn' });
  assert.equal(offlineBn.mode, 'offline');
  assert.equal(offlineBn.tone, 'amber');
  assert.match(offlineBn.label, /অফলাইন/);
});
