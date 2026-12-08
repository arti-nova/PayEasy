import { useEffect, useRef, useState } from "react";
import "./Preloader.css";

const WORD = "PayEasy";
const makeWave = (period, amp, length = 1400) => {
  let d = `M0 0 Q${period / 4} ${-amp} ${period / 2} 0`;
  for (let x = period; x <= length; x += period / 2) d += ` T${x} 0`;
  return `${d} V260 H0 Z`;
};

const WAVE = makeWave(200, 34); // about 3 ups and downs across the word
const LEAVE_MS = 2100; // fade-out time, keep in sync with Preloader.css

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Preloader({ onDone,onLeave }) {
const [leaving, setLeaving] = useState(false);
const [percent, setPercent] = useState(0);
const levelRef = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
const leaveRef = useRef(onLeave);
leaveRef.current = onLeave;
useEffect(() => {
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  let cancelled = false;
  let raf = 0;
  let ready = false;
  const timers = [];

  const duration = prefersReducedMotion() ? 600 : 3800; // time the fill takes
  const maxTime = 9000; // never wait longer than this

  const pageReady = new Promise((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", resolve, { once: true });
  });
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  Promise.all([pageReady, fontsReady]).then(() => { ready = true; });
  timers.push(setTimeout(() => { ready = true; }, maxTime));

  const start = performance.now();
  let lastPct = -1;

  const tick = (now) => {
    if (cancelled) return;
    const t = Math.min((now - start) / duration, 1);
    const eased = (1 - Math.cos(Math.PI * t)) / 2; // slow start, slow end
    const p = ready ? eased : Math.min(eased, 0.99); // wait at 99% until the page is ready

    // water level and counter come from the same number, so they always match
    levelRef.current?.style.setProperty("transform", `translateY(${190 - 220 * p}px)`);
    const pct = Math.round(p * 100);
    if (pct !== lastPct) { lastPct = pct; setPercent(pct); }

    if (p >= 1) {
      // hold on 100% briefly, then fade out
      timers.push(
        setTimeout(() => {
          if (cancelled) return;
          setLeaving(true);
          leaveRef.current?.();
          timers.push(setTimeout(() => { if (!cancelled) doneRef.current?.(); }, LEAVE_MS));
        }, 250)
      );
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    document.body.style.overflow = previousOverflow;
  };
}, []);

  return (
    <div className={`pl ${leaving ? "leaving" : ""}`} role="status" aria-label="Loading PayEasy">
      <div className="pl-inner">
        <svg className="pl-svg" viewBox="0 0 640 180" aria-hidden="true">
 <defs>
  {/* the water is only visible inside the (rounded, thickened) letters */}
  <mask id="pl-mask" maskUnits="userSpaceOnUse" x="-60" y="-60" width="760" height="300">
    <text className="pl-word pl-shape" x="320" y="108" textAnchor="middle">
      {WORD}
    </text>
  </mask>
  <linearGradient id="pl-grad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor="#8AD3F7" />
    <stop offset="0.55" stopColor="#4EB4E7" />
    <stop offset="1" stopColor="#3767BC" />
  </linearGradient>
</defs>

{/* empty letters */}
<text className="pl-word pl-outline" x="320" y="108" textAnchor="middle">
  {WORD}
</text>

{/* rising water */}
<g mask="url(#pl-mask)">
  <g className="pl-level" ref={levelRef}>
    <path className="pl-wave-a" d={WAVE} fill="url(#pl-grad)" />
  </g>
</g>
        </svg>

       <p className="pl-caption">LOADING.. {percent}%</p>
      </div>
    </div>
  );
}