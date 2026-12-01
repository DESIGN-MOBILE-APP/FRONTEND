// Theme — matches the Tesco Design CRM mobile Figma/artifact design: navy #1E1B4B headers &
// primary, indigo #4338CA accent, light #F4F5FA background, Inter-style typography, #CBD5E1
// borders, 10–16px radii. Single source of truth for every screen.
export const colors = {
  navy: '#1e1b4b',
  navy2: '#312e81',
  accent: '#4338ca',
  accentDark: '#312e81',
  accentInk: '#312e81',
  accentLight: '#eef2ff',
  bg: '#f4f5fa',
  sunk: '#eef1f6',
  card: '#ffffff',
  line: '#cbd5e1',
  lineSoft: '#e2e8f0',
  text: '#0f172a',
  text2: '#334155',
  muted: '#475569',
  faint: '#94a3b8',
  green: '#047857',
  greenSoft: '#ecfdf5',
  amber: '#b45309',
  amberSoft: '#fff7ed',
  red: '#b91c1c',
  redSoft: '#fef2f2',
  blue: '#4338ca',
  blueSoft: '#eef2ff',
  white: '#ffffff',
};

// Maps a request/task/designer status or priority to a badge colour pair.
export const statusColor = (s = '') => {
  const v = String(s).toLowerCase();
  if (/(completed|approved|delivered|done|accepted|active)/.test(v)) return { fg: colors.green, bg: colors.greenSoft };
  if (/(in progress|assigned|pending review|submitted|review|new|ordered)/.test(v)) return { fg: colors.blue, bg: colors.blueSoft };
  if (/(hold|pending|medium|normal|requested|not started)/.test(v)) return { fg: colors.amber, bg: colors.amberSoft };
  if (/(rejected|revision|overdue|urgent|high|delayed|inactive|changes)/.test(v)) return { fg: colors.red, bg: colors.redSoft };
  return { fg: colors.muted, bg: colors.sunk };
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 22 };
export const radius = { sm: 10, md: 12, lg: 16, pill: 999 };

export const type = {
  h1: { fontSize: 22, fontWeight: '800' },
  h2: { fontSize: 18, fontWeight: '800' },
  title: { fontSize: 15.5, fontWeight: '700' },
  body: { fontSize: 14, fontWeight: '400' },
  label: { fontSize: 12, fontWeight: '700' },
};

export const shadowSm = { shadowColor: '#1e1b4b', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 };
export const shadowMd = { shadowColor: '#1e1b4b', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 2 };
export const shadowLg = { shadowColor: '#1e1b4b', shadowOpacity: 0.12, shadowRadius: 22, shadowOffset: { width: 0, height: 10 }, elevation: 7 };
export const shadow = shadowSm;
