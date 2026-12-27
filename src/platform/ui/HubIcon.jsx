// Reusable vector navigation icons; use currentColor to inherit theme/active color.
export default function HubIcon({ name, className = "" }) {
  const shapes = {
    gamepad: <><path fill="currentColor" stroke="none" d="M6.6 5.2h10.8c2.5 0 4 2 4.8 5l1 4.8c.6 3.5-2.5 5.3-4.8 3l-3-3.4H8.6l-3 3.4c-2.3 2.3-5.4.5-4.8-3l1-4.8c.8-3 2.3-5 4.8-5Z"/><path stroke="var(--icon-cutout, white)" strokeWidth="2" d="M7 8.5v5m-2.5-2.5h5"/><circle fill="var(--icon-cutout, white)" stroke="none" cx="16" cy="9" r="1.3"/><circle fill="var(--icon-cutout, white)" stroke="none" cx="18.8" cy="12" r="1.3"/></>,
    trophy: <><path fill="currentColor" stroke="none" d="M7 3h10v6c0 3-1.5 5.3-4 6v3h4v3H7v-3h4v-3c-2.5-.7-4-3-4-6V3Z"/><path d="M7 5H3v3a4 4 0 0 0 5 4m9-7h4v3a4 4 0 0 1-5 4"/></>,
    book: <><path d="M12 6C9.2 3.7 6.2 3.5 3 4.5v14c3.2-1.1 6.2-.8 9 1.5 2.8-2.3 5.8-2.6 9-1.5v-14c-3.2-1-6.2-.8-9 1.5Zm0 0v14"/></>,
    history: <><path d="M3 11a9 9 0 1 1 2 6m-2-6H0.8M3 11l4-4m5 0v5l3 2"/></>,
    grid: <><rect x="2" y="2" width="8.5" height="8.5" rx="2" fill="currentColor" stroke="none"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="2" fill="currentColor" stroke="none"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="2" fill="currentColor" stroke="none"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="2" fill="currentColor" stroke="none"/></>,
    dice: <><rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor" stroke="none"/>{[[7,7],[17,7],[12,12],[7,17],[17,17]].map(([cx,cy])=><circle key={cx+"-"+cy} cx={cx} cy={cy} r="1.6" fill="var(--icon-cutout, white)" stroke="none"/>)}</>,
    chess: <><path fill="currentColor" stroke="none" d="M9 2c1.7.2 3.1 1 4.4 2l.8-2L17 4c4.2 4.1 4.5 10.4.8 14H6.5c.1-3.6 3.8-5.5 5.3-8.3l-3.1 2.5L4 9.8l3.1-5L9 2Zm-3 18h13l1 2H5l1-2Z"/></>,
    arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
    telegram: <><circle cx="12" cy="12" r="11" fill="currentColor" stroke="none"/><path d="m5.5 11.3 12.8-5-2.6 12-4.7-3.7-2.3 2 .6-4.3 6.7-4.1-8 5.2Z" fill="white" stroke="none"/></>,
    users: <><circle cx="9" cy="7" r="3" /><path d="M2.5 21v-3a6.5 6.5 0 0 1 13 0v3m2-16a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 4.6V21"/></>,
    user: <><circle cx="12" cy="7.5" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/></>,
    star: <><path fill="currentColor" stroke="none" d="m12 2 3 6.1 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7L2.3 9.1 9 8.1Z"/></>,
    check: <><circle cx="12" cy="12" r="9.5"/><path d="m7.5 12 3 3.2 6.5-7"/></>,
    activity: <><path d="M3 12h4l3-7 4 14 3-7h4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    enter: <><path d="M10 4h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8M4 12h10m-4-4 4 4-4 4"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5M6 7a8 8 0 0 1 13 1l1 4M4 12l1 4a8 8 0 0 0 13 1"/></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9V6l12-4v3m6 6h-6a3 3 0 0 0 0 6h6"/><circle cx="15" cy="14" r=".7"/></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></>,
  };
  return <svg aria-hidden="true" className={"hub-icon " + className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}
