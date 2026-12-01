type IconProps = { size?: number; strokeWidth?: number };

const base = (props: IconProps) => ({ width: props.size ?? 20, height: props.size ?? 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: props.strokeWidth ?? 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export function SearchIcon(props: IconProps) { return <svg {...base(props)}><circle cx="11" cy="11" r="6.8" /><path d="m16.2 16.2 4.2 4.2" /></svg>; }
export function BagIcon(props: IconProps) { return <svg {...base(props)}><path d="M5.5 8.5h13l1 11H4.5l1-11Z" /><path d="M9 9V6.5a3 3 0 0 1 6 0V9" /></svg>; }
export function UserIcon(props: IconProps) { return <svg {...base(props)}><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20c.7-3.2 2.9-5 6.5-5s5.8 1.8 6.5 5" /></svg>; }
export function MenuIcon(props: IconProps) { return <svg {...base(props)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>; }
export function XIcon(props: IconProps) { return <svg {...base(props)}><path d="m6 6 12 12M18 6 6 18" /></svg>; }
export function ArrowRightIcon(props: IconProps) { return <svg {...base(props)}><path d="M4 12h15M13 6l6 6-6 6" /></svg>; }
export function ArrowUpRightIcon(props: IconProps) { return <svg {...base(props)}><path d="M6 18 18 6M8 6h10v10" /></svg>; }
export function ChevronDownIcon(props: IconProps) { return <svg {...base(props)}><path d="m6 9 6 6 6-6" /></svg>; }
export function PlusIcon(props: IconProps) { return <svg {...base(props)}><path d="M12 5v14M5 12h14" /></svg>; }
export function MinusIcon(props: IconProps) { return <svg {...base(props)}><path d="M5 12h14" /></svg>; }
export function TrashIcon(props: IconProps) { return <svg {...base(props)}><path d="M4 7h16M10 11v5M14 11v5M6.5 7l.7 13h9.6l.7-13M9 7V4h6v3" /></svg>; }
export function CheckIcon(props: IconProps) { return <svg {...base(props)}><path d="m5 12 4.2 4L19 6.8" /></svg>; }
export function SparkleIcon(props: IconProps) { return <svg {...base(props)}><path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4L12 3ZM19 16l.6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6L19 16Z" /></svg>; }
export function TruckIcon(props: IconProps) { return <svg {...base(props)}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="1.8" /><circle cx="18" cy="18" r="1.8" /></svg>; }
export function ShieldIcon(props: IconProps) { return <svg {...base(props)}><path d="M12 3 19 6v5c0 4.2-2.5 7.8-7 10-4.5-2.2-7-5.8-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></svg>; }
export function HeartIcon(props: IconProps) { return <svg {...base(props)}><path d="M20 8.8c0 5.2-8 10.2-8 10.2S4 14 4 8.8A4.3 4.3 0 0 1 12 6a4.3 4.3 0 0 1 8 2.8Z" /></svg>; }
export function MailIcon(props: IconProps) { return <svg {...base(props)}><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>; }
export function InstagramIcon(props: IconProps) { return <svg {...base(props)}><rect x="4" y="4" width="16" height="16" rx="4" /><circle cx="12" cy="12" r="3.5" /><path d="M17.5 6.7h.01" /></svg>; }
