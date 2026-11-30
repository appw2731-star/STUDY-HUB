import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDaysUntilIsoDate,
  formatExamCalendarDate,
  getExamUrgencyStatus,
  GOVT_EXAM_CALENDAR,
  prioritizeGovtExams,
} from './govtExamCalendar';

test('prioritizeGovtExams places Diploma (BTEB/DTE/DUET) exams before School/College exams when prioritizeDiploma is true', () => {
  const refDate = new Date(2026, 10, 29); // Nov 29, 2026
  const sorted = prioritizeGovtExams(GOVT_EXAM_CALENDAR, {
    streamFilter: 'all',
    prioritizeDiploma: true,
    referenceDate: refDate,
  });

  assert.ok(sorted.length >= 6);
  const firstNonDiplomaIdx = sorted.findIndex((e) => !e.isDiplomaPriority);
  assert.ok(firstNonDiplomaIdx > 0, 'Diploma exams must appear first');

  // Every exam before the first non-Diploma item must be a Diploma exam
  for (let i = 0; i < firstNonDiplomaIdx; i++) {
    assert.equal(sorted[i].stream, 'diploma');
    assert.equal(sorted[i].isDiplomaPriority, true);
  }

  // Nearest Diploma deadline comes very first
  assert.equal(sorted[0].id, 'bteb-diploma-semester-final');
  assert.equal(sorted[0].daysUntilDeadline, 11);
  assert.equal(sorted[0].urgency, 'deadline-soon');
});

test('prioritizeGovtExams sorts purely by nearest deadline when prioritizeDiploma is false', () => {
  const refDate = new Date(2026, 10, 29); // Nov 29, 2026
  const sorted = prioritizeGovtExams(GOVT_EXAM_CALENDAR, {
    streamFilter: 'all',
    prioritizeDiploma: false,
    referenceDate: refDate,
  });

  // Ensure strictly non-decreasing deadline days among open/upcoming exams
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i - 1].urgency !== 'closed' && sorted[i].urgency !== 'closed') {
      assert.ok(
        sorted[i - 1].daysUntilDeadline <= sorted[i].daysUntilDeadline,
        `Expected ${sorted[i - 1].id} (${sorted[i - 1].daysUntilDeadline}d) <= ${sorted[i].id} (${sorted[i].daysUntilDeadline}d)`
      );
    }
  }
});

test('prioritizeGovtExams filters accurately by stream and bilingual search queries', () => {
  const refDate = new Date(2026, 10, 29);
  const onlyCollege = prioritizeGovtExams(GOVT_EXAM_CALENDAR, {
    streamFilter: 'college',
    referenceDate: refDate,
  });
  assert.ok(onlyCollege.length >= 2);
  assert.ok(onlyCollege.every((e) => e.stream === 'college'));

  const bnSearch = prioritizeGovtExams(GOVT_EXAM_CALENDAR, {
    searchQuery: 'ডুয়েট',
    referenceDate: refDate,
  });
  assert.equal(bnSearch.length, 1);
  assert.equal(bnSearch[0].id, 'duet-bsc-admission-diploma');

  const enSearch = prioritizeGovtExams(GOVT_EXAM_CALENDAR, {
    searchQuery: 'Stipend',
    referenceDate: refDate,
  });
  assert.equal(enSearch.length, 1);
  assert.equal(enSearch[0].id, 'dte-diploma-stipend-cycle');
});

test('computeDaysUntilIsoDate, getExamUrgencyStatus, and formatExamCalendarDate work accurately in EN and BN', () => {
  const refDate = new Date(2026, 10, 29); // 2026-11-29
  assert.equal(computeDaysUntilIsoDate('2026-12-10', refDate), 11);
  assert.equal(computeDaysUntilIsoDate('2026-11-20', refDate), -9);

  assert.equal(getExamUrgencyStatus({ applicationDeadline: '2026-12-10' }, refDate), 'deadline-soon');
  assert.equal(getExamUrgencyStatus({ applicationDeadline: '2027-01-15' }, refDate), 'open');
  assert.equal(getExamUrgencyStatus({ applicationDeadline: '2027-05-30' }, refDate), 'upcoming');
  assert.equal(getExamUrgencyStatus({ applicationDeadline: '2026-11-01' }, refDate), 'closed');

  assert.equal(formatExamCalendarDate('2026-12-10', 'en'), '10 Dec 2026');
  assert.equal(formatExamCalendarDate('2026-12-10', 'bn'), '১০ ডিসেম্বর ২০২৬');
});
