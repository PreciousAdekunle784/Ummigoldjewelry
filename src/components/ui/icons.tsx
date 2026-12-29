const paths = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  bag: <><path d="M5 8.5h14l1 12H4z" /><path d="M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5" /></>,
  heart: <path d="M12 20S3.5 14.9 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9c0 5.9-8.5 11-8.5 11Z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6" /></>,
  menu: <path d="M3 8h18M3 16h18" />,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  lock: <><rect x="5" y="10.5" width="14" height="10" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
  truck: <><path d="M2.5 6h12v11h-12zM14.5 10h4l3 3.5V17h-7z" /><circle cx="7" cy="18" r="1.8" /><circle cx="17.5" cy="18" r="1.8" /></>,
  back: <path d="M4 9h11a5 5 0 0 1 0 10H9M4 9l4-4M4 9l4 4" />,
  filter: <path d="M4 7h16M7 12h10M10 17h4" />,
  up: <path d="M12 19V5m-6 6 6-6 6 6" />,
  down: <path d="M12 5v14m6-6-6 6-6-6" />,
  star: <path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.7 20l1.1-6-4.4-4.2 6-.8z" />,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.7" /><circle cx="16.5" cy="7.5" r=".6" fill="currentColor" /></>,
  tiktok: <path d="M13.5 4v11.2a3.7 3.7 0 1 1-3.7-3.7M13.5 4c.3 2.8 2 4.6 4.9 4.9" />,
  facebook: <path d="M14 21v-8h3l.5-3.5H14V7.5c0-1.1.5-1.8 1.9-1.8h1.8V3a16 16 0 0 0-2.5-.2c-2.7 0-4.2 1.6-4.2 4.4v2.3H8V13h3v8" />,
  pinterest: <><circle cx="12" cy="12" r="8.5" /><path d="m10 19.5 2.2-9M9.5 13c-1.6-3 .3-5.5 3-5.5 2.4 0 3.8 1.9 3.3 4.2-.7 3.3-3.7 3.8-4.7 1.9" /></>,
  whatsapp: <><path d="M4 20l1.2-4A8 8 0 1 1 8.3 19z" /><path d="M9 8.5c-.3 3 3 6.5 6.3 6.5l.9-1.7-2-1.1-1 .9c-1-.4-1.9-1.3-2.2-2.2l.9-1-1-2z" /></>,
} as const;
export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5", fill = "none" }: { name: IconName; className?: string; fill?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill={fill} stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden>{paths[name]}</svg>;
}
