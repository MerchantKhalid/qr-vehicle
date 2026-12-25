const paths = {
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  car: "M5 16H3v-4l2-6h14l2 6v4h-2M3 12h18M7 16h10M7 16v3M17 16v3",
  chat: "M4 4h16v12H9l-5 4z",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  block: "M12 21a9 9 0 100-18 9 9 0 000 18zM6 6l12 12",
  parking: "M4 3h16v18H4zM9 17V7h4a3 3 0 010 6H9",
  bulb: "M9 18h6M10 21h4M8 14a6 6 0 118 0l-1 1H9z",
  bell: "M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  phone: "M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  eyeOff: "M3 3l18 18M10 5c7-1 12 7 12 7a18 18 0 01-3 4M6 7c-3 2-4 5-4 5s4 7 10 7a10 10 0 004-1",
  check: "M5 12l5 5L20 7",
  download: "M12 3v12M7 10l5 5 5-5M4 21h16",
};
export type IconName = keyof typeof paths;
export default function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
