const paths = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  projects: "M3 7h7l2 2h9v11H3z M3 7V5h7l2 2h7",
  experience: "M3 8h18v12H3z M8 8V4h8v4 M3 13h18 M10 13v2h4v-2",
  skills: "m9 6-6 6 6 6m6-12 6 6-6 6m-2-15-2 18",
  profile: "M20 21v-2a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  next: "m10 6 6 6-6 6",
  pin: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z",
  back: "m14 6-6 6 6 6",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  mail: "M3 5h18v14H3z m0 1 9 7 9-7",
  spark: "M12 2l1.8 7.2L21 12l-7.2 1.8L12 22l-1.8-8.2L3 12l7.2-2.8L12 2z",
  replay: "M4 11a8 8 0 1 1 2.5 6M4 5v6h6",
  close: "m6 6 12 12M6 18 18 6",
  external: "M13 4h7v7m0-7-9 9m8 1v6H4V5h6",
  layers: "m12 3 9 5-9 5-9-5z M3 12l9 5 9-5M3 16l9 5 9-5",
  terminal: "M3 4h18v16H3z M7 8l4 4-4 4m6 0h4",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none"
      stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
