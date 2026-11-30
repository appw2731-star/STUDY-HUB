import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toBengaliDigits,
  formatDigitalClock,
  formatAlarmTime,
  checkDueAlarms,
  computeSnoozeTimestamp,
  type StudyAlarm,
} from './clockAlarmEngine.ts';
import { GOVT_STUDENT_PORTALS, filterGovtPortals } from '../data/govtPortals.ts';

test('toBengaliDigits converts all ASCII digits to Bengali numerals', () => {
  assert.equal(toBengaliDigits('0123456789'), '০১২৩৪৫৬৭৮৯');
  assert.equal(toBengaliDigits('08:46:09'), '০৮:৪৬:০৯');
  assert.equal(toBengaliDigits(333), '৩৩৩');
});

test('formatDigitalClock formats Bengali 12-hour and 24-hour times cleanly', () => {
  const morningDate = new Date(2026, 10, 30, 8, 46, 5); // Monday, Nov 30, 2026 08:46:05
  const bn12 = formatDigitalClock(morningDate, 'bn', false);
  assert.equal(bn12.timeText, '০৮:৪৬');
  assert.equal(bn12.secondsText, '০৫');
  assert.equal(bn12.periodText, 'সকাল');
  assert.equal(bn12.weekdayText, 'সোমবার');
  assert.equal(bn12.dateText, '৩০ নভেম্বর, ২০২৬');
  assert.equal(bn12.hhmm24, '08:46');

  const en12 = formatDigitalClock(morningDate, 'en', false);
  assert.equal(en12.timeText, '08:46');
  assert.equal(en12.secondsText, '05');
  assert.equal(en12.periodText, 'AM');
  assert.equal(en12.weekdayText, 'Monday');
  assert.equal(en12.dateText, 'November 30, 2026');

  const eveningDate = new Date(2026, 10, 30, 21, 15, 0);
  const bn24 = formatDigitalClock(eveningDate, 'bn', true);
  assert.equal(bn24.timeText, '২১:১৫');
  assert.equal(bn24.periodText, '');
});

test('formatAlarmTime switches between English and Bengali formats', () => {
  assert.equal(formatAlarmTime('06:30', 'bn', false), '০৬:৩০ সকাল');
  assert.equal(formatAlarmTime('14:05', 'en', false), '02:05 PM');
  assert.equal(formatAlarmTime('14:05', 'en', true), '14:05');
});

test('checkDueAlarms triggers matching enabled alarms once per minute and respects snooze', () => {
  const now = new Date(2026, 10, 30, 6, 30, 12);
  const alarms: StudyAlarm[] = [
    { id: 'a1', time: '06:30', label: 'ফজরের পর পড়া', enabled: true, repeat: 'daily' },
    {
      id: 'a2',
      time: '06:30',
      label: 'Already rang',
      enabled: true,
      repeat: 'daily',
      lastTriggeredMinute: '2026-11-30 06:30',
    },
    { id: 'a3', time: '06:30', label: 'Disabled', enabled: false, repeat: 'once' },
    {
      id: 'a4',
      time: '06:15',
      label: 'Snoozed',
      enabled: true,
      repeat: 'once',
      snoozeUntilMs: now.getTime() - 1000,
    },
  ];

  const due = checkDueAlarms(alarms, now);
  assert.deepEqual(
    due.map((a) => a.id),
    ['a1', 'a4']
  );

  const snoozeAt = computeSnoozeTimestamp(now.getTime(), 5);
  assert.equal(snoozeAt - now.getTime(), 5 * 60 * 1000);
});

test('filterGovtPortals supports category filtering and Bengali/English search', () => {
  assert.ok(GOVT_STUDENT_PORTALS.length >= 10);

  const diplomaPortals = filterGovtPortals(GOVT_STUDENT_PORTALS, 'diploma', '');
  assert.ok(diplomaPortals.length >= 2);
  assert.ok(diplomaPortals.every((p) => p.category === 'diploma'));

  const btebSearchBn = filterGovtPortals(GOVT_STUDENT_PORTALS, 'all', 'কারিগরি');
  assert.ok(btebSearchBn.some((p) => p.id === 'bteb-portal'));

  const nctbSearchEn = filterGovtPortals(GOVT_STUDENT_PORTALS, 'all', 'nctb.gov.bd');
  assert.equal(nctbSearchEn.length, 1);
  assert.equal(nctbSearchEn[0].id, 'nctb-books');
});
