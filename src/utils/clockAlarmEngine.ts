export interface StudyAlarm {
  id: string;
  time: string; // 24-hour "HH:MM"
  label: string;
  enabled: boolean;
  repeat: 'daily' | 'once';
  lastTriggeredMinute?: string; // "YYYY-MM-DD HH:MM"
  snoozeUntilMs?: number;
}

export interface FormattedClock {
  timeText: string;
  secondsText: string;
  periodText: string;
  dateText: string;
  weekdayText: string;
  hhmm24: string;
  minuteKey: string;
}

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BN_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

const EN_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const ALARMS_STORAGE_KEY = 'studyhub_alarms_v1';
export const CLOCK_FORMAT_STORAGE_KEY = 'studyhub_clock_24h';

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function localizeDigits(input: string | number, lang: 'en' | 'bn'): string {
  return lang === 'bn' ? toBengaliDigits(input) : String(input);
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function getBengaliPeriod(hour24: number): string {
  if (hour24 >= 5 && hour24 < 12) return 'সকাল';
  if (hour24 >= 12 && hour24 < 16) return 'দুপুর';
  if (hour24 >= 16 && hour24 < 18) return 'বিকাল';
  if (hour24 >= 18 && hour24 < 20) return 'সন্ধ্যা';
  return 'রাত';
}

export function getMinuteKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function formatDigitalClock(
  date: Date,
  lang: 'en' | 'bn',
  use24Hour: boolean
): FormattedClock {
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const hhmm24 = `${pad2(hours24)}:${pad2(minutes)}`;
  const minuteKey = getMinuteKey(date);

  const displayHour = use24Hour ? hours24 : hours24 % 12 || 12;
  const rawTime = `${pad2(displayHour)}:${pad2(minutes)}`;
  const rawSeconds = pad2(seconds);

  const periodText = use24Hour
    ? ''
    : lang === 'bn'
    ? getBengaliPeriod(hours24)
    : hours24 >= 12
    ? 'PM'
    : 'AM';

  const day = date.getDate();
  const monthIdx = date.getMonth();
  const year = date.getFullYear();
  const weekdayIdx = date.getDay();

  const weekdayText = lang === 'bn' ? BN_WEEKDAYS[weekdayIdx] : EN_WEEKDAYS[weekdayIdx];
  const dateText =
    lang === 'bn'
      ? `${toBengaliDigits(day)} ${BN_MONTHS[monthIdx]}, ${toBengaliDigits(year)}`
      : `${EN_MONTHS[monthIdx]} ${day}, ${year}`;

  return {
    timeText: localizeDigits(rawTime, lang),
    secondsText: localizeDigits(rawSeconds, lang),
    periodText,
    dateText,
    weekdayText,
    hhmm24,
    minuteKey,
  };
}

export function formatAlarmTime(
  hhmm: string,
  lang: 'en' | 'bn',
  use24Hour: boolean
): string {
  const [hStr, mStr] = hhmm.split(':');
  const h24 = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h24) || Number.isNaN(m)) return hhmm;

  const displayHour = use24Hour ? h24 : h24 % 12 || 12;
  const timeStr = localizeDigits(`${pad2(displayHour)}:${pad2(m)}`, lang);
  if (use24Hour) return timeStr;
  const period = lang === 'bn' ? getBengaliPeriod(h24) : h24 >= 12 ? 'PM' : 'AM';
  return `${timeStr} ${period}`;
}

export function checkDueAlarms(alarms: StudyAlarm[], now: Date): StudyAlarm[] {
  const hhmm24 = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  const minuteKey = getMinuteKey(now);
  const nowMs = now.getTime();

  return alarms.filter((alarm) => {
    if (!alarm.enabled) return false;
    if (typeof alarm.snoozeUntilMs === 'number' && nowMs >= alarm.snoozeUntilMs) {
      return true;
    }
    if (alarm.time === hhmm24 && alarm.lastTriggeredMinute !== minuteKey) {
      return true;
    }
    return false;
  });
}

export function computeSnoozeTimestamp(nowMs: number, minutes = 5): number {
  return nowMs + minutes * 60 * 1000;
}

export function loadStoredAlarms(): StudyAlarm[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ALARMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StudyAlarm =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.time === 'string' &&
        typeof item.label === 'string' &&
        typeof item.enabled === 'boolean'
    );
  } catch {
    return [];
  }
}

export function saveStoredAlarms(alarms: StudyAlarm[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(alarms));
    window.dispatchEvent(new CustomEvent('studyhub-alarms-updated'));
  } catch {
    // Ignore storage quota errors
  }
}

export function playAlarmChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const startTime = ctx.currentTime + 0.02;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + idx * 0.16);

      gain.gain.setValueAtTime(0.0001, startTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.18, startTime + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + idx * 0.16 + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime + idx * 0.16);
      osc.stop(startTime + idx * 0.16 + 0.45);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Graceful no-op when audio is blocked
  }
}
