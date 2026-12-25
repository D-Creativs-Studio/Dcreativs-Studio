import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { OPEN_COOKIE_SETTINGS } from "@/components/utils/cookieSettings";

const button =
  "min-h-11 flex-1 rounded-full bg-[#4100F5] px-6 py-2.5 font-heading text-sm font-semibold text-white transition-colors hover:bg-[#5212FF]";

const never = () => () => {};
const undecided = () => Boolean(window.dcCookies) && !window.dcCookies.choice();

/* Asks before Google Analytics starts. The switch itself is public/gtag-init.js. */
export function CookieNotice() {
  // Not part of the ready-made HTML: whether to ask depends on this visitor's saved choice
  const needsChoice = useSyncExternalStore(never, undecided, () => false);
  const [override, setOpen] = useState(null);
  const open = override ?? needsChoice;
  const [reopened, setReopened] = useState(false);
  const noticeRef = useRef(null);

  useEffect(() => {
    const onOpen = () => { setReopened(true); setOpen(true); noticeRef.current?.focus(); };
    window.addEventListener(OPEN_COOKIE_SETTINGS, onOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, onOpen);
  }, []);

  // Opened from the footer link: move the keyboard to it
  useEffect(() => { if (open && reopened) noticeRef.current?.focus(); }, [open, reopened]);

  if (!open) return null;
  const choose = (accepted) => { window.dcCookies?.choose(accepted); setOpen(false); };

  return (
    <section
      ref={noticeRef}
      tabIndex={-1}
      aria-label="Cookie choices"
      className="fixed inset-x-3 bottom-3 z-[45] rounded-3xl border border-[#4100F5]/15 bg-white p-5 text-[#030412] shadow-[0_20px_60px_-15px_rgba(3,4,18,0.45)] outline-none sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[25rem] sm:p-6"
    >
      <h2 className="font-heading text-base font-bold text-[#4100F5]">Can we use cookies?</h2>
      <p className="mt-2 font-body text-sm leading-relaxed text-slate-700">
        Google Analytics cookies show us which pages are useful. They stay off unless you accept.{" "}
        <Link to="/privacy" className="font-semibold text-[#4100F5] underline underline-offset-4">Privacy Policy</Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={() => choose(false)} className={button}>Decline</button>
        <button type="button" onClick={() => choose(true)} className={button}>Accept</button>
      </div>
    </section>
  );
}
