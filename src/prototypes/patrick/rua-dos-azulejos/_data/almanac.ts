// What the empty house wears each day. It's worked out from the date, so the street changes daily with nothing to run
// or publish, and everyone sees the same house on the same day.
import { ERAS } from './eras';
import { FIRST_CHOICE, type HouseChoice, motifsOf } from './houseChoice';

export interface DaysHouse {
  choice: HouseChoice;
  /** Why this house today, when there's a reason. */
  why: string | null;
}

type Day = { styleIds: string[]; subject: string; colors?: string[]; why: string | null };

/** Days with a house of their own, by month and day. */
const SPECIAL: Record<string, Day> = {
  '04-25': {
    styleIds: ['estampilha-camelia-lapa'],
    subject: 'flower',
    colors: ['#b3262e', '#1f7a4d'],
    why: 'Red flowers for April 25, when carnations marked the 1974 revolution.',
  },
  '05-06': { styleIds: ['hispano-moresque'], subject: 'star', why: 'It’s Portugal’s National Azulejo Day.' },
  '06-10': {
    styleIds: ['azul-e-branco'],
    subject: 'swallow',
    colors: ['#1f7a4d', '#b3262e'],
    why: 'In green and red, for Portugal Day.',
  },
  '06-12': { styleIds: ['viuva-lamego-intendente'], subject: 'sardines', why: 'Tonight Lisbon celebrates Santo António.' },
  '06-13': { styleIds: ['azul-e-branco'], subject: 'sardines', why: 'It’s Santo António, Lisbon’s own saint’s day.' },
};

/** What's in season each month, January first, for the days with a picture. */
const SEASON: { subject: string; why: string }[] = [
  { subject: 'lemons', why: 'Lemons are ripe in January.' },
  { subject: 'stork', why: 'Storks are back on their nests.' },
  { subject: 'swallow', why: 'The swallows are coming back.' },
  { subject: 'swallow', why: 'The swallows are back under the eaves.' },
  { subject: 'stork', why: 'The young storks are growing.' },
  { subject: 'sardines', why: 'It’s sardine season.' },
  { subject: 'cork-oak', why: 'Cork is cut from the trees in summer.' },
  { subject: 'sardines', why: 'It’s sardine season.' },
  { subject: 'grapes', why: 'It’s the grape harvest.' },
  { subject: 'grapes', why: 'The new wine is in the cellars.' },
  { subject: 'olives', why: 'It’s the olive harvest.' },
  { subject: 'olives', why: 'The last olives are being picked.' },
];

const PICTURED = ['azul-e-branco', 'viuva-lamego-intendente'];
const PATTERNED = ERAS.map(era => era.id).filter(id => !PICTURED.includes(id));

/** Every third day has a picture from the season. The rest have patterns, from each tradition in turn. */
function ordinaryDay(day: number, month: number): Day {
  if (day % 3 === 0) return { styleIds: [PICTURED[(day / 3) % 2]!], ...SEASON[month - 1]! };
  const styleIds = [PATTERNED[day % PATTERNED.length]!];
  const motifs = motifsOf(styleIds);
  // Steps through the patterns at another pace than the traditions, so a pair rarely comes back soon.
  return { styleIds, subject: motifs[Math.floor(day / PATTERNED.length) % motifs.length]!.id, why: null };
}

/** The house for a date, by Lisbon's calendar. */
export function houseOf(date: Date): DaysHouse {
  const [year, month, dayOfMonth] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' })
    .format(date)
    .split('-')
    .map(Number) as [number, number, number];
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = Date.UTC(year, month - 1, dayOfMonth) / 86_400_000;
  const { why, ...house } = SPECIAL[`${pad(month)}-${pad(dayOfMonth)}`] ?? ordinaryDay(day, month);
  return { choice: { ...FIRST_CHOICE, ...house }, why };
}
