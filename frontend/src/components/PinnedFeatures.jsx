import { useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { FileText, Clock, ChartNoAxesCombined } from "lucide-react";
import "./PinnedFeatures.css";

// The rows inside each panel are sample data, only used to illustrate the feature.
const STEPS = [
  {
    icon: FileText,
    title: "Invoices",
    text: "Describe the job in plain words and AI drafts the invoice. Review it, send it through PayPal, and watch its status update.",
    panelTitle: "All invoices",
    panelSub: "Draft, sent, paid, overdue",
    rows: [
      { a: "INV-0021", b: "Acme Studios", c: "$1,200", s: "paid" },
      { a: "INV-0022", b: "Northwind Co", c: "$860", s: "sent" },
      { a: "INV-0023", b: "Bright Labs", c: "$2,450", s: "draft" },
    ],
  },
  {
    icon: Clock,
    title: "Overdue",
    text: "See every unpaid invoice past its due date, let AI draft a follow-up, edit it, and send the reminder in one click.",
    panelTitle: "Needs a follow-up",
    panelSub: "Unpaid and past due",
    rows: [
      { a: "INV-0014", b: "Bright Labs", note: "12 days late", c: "$1,980", s: "overdue" },
      { a: "INV-0017", b: "Northwind Co", note: "5 days late", c: "$640", s: "overdue" },
      { a: "INV-0019", b: "Acme Studios", note: "2 days late", c: "$320", s: "overdue" },
    ],
  },
  {
    icon: ChartNoAxesCombined,
    title: "Forecast",
    text: "See what is coming in and which invoices need attention, grouped by when each one is predicted to be paid.",
    panelTitle: "Expected cash in",
    panelSub: "Grouped by predicted payment date",
    rows: [
      { a: "Next 7 days", c: "$3,100", bar: 85 },
      { a: "8 to 14 days", c: "$1,400", bar: 40 },
      { a: "15 to 30 days", c: "$600", bar: 18 },
      { a: "After 30 days", c: "$0", bar: 0 },
    ],
  },
];

export default function PinnedFeatures() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);

  // 0 when the section reaches the top of the screen, 1 when it is about to leave
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length));
    setActive((current) => (current === next ? current : next));
  });
  // Clicking a list item scrolls to the middle of that step
  const goTo = (index) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const distance = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((index + 0.5) / STEPS.length) * distance, behavior: "smooth" });
  };

  return (
    <section className="pf" id="features" ref={ref}>
      <div className="pf-pin">
        <div className="pf-left">
          <div className="pf-head">
            <span className="eyebrow">Features</span>
            <h2>Everything you need to get paid</h2>
          </div>

          <div className="pf-list">
            {STEPS.map((step, i) => (
              <button
                key={step.title}
                className={`pf-item ${i === active ? "active" : ""}`}
                onClick={() => goTo(i)}
              >
                <span className="pf-num">{String(i + 1).padStart(2, "0")}.</span>
                <span className="pf-title">{step.title}</span>
                <span className="pf-desc">
                  <p>{step.text}</p>
                </span>
                <span className="pf-line" />
              </button>
            ))}
          </div>
        </div>

        <div className="pf-stage">
          <motion.div className="pf-slides" >
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const state = i === active ? "is-active" : i < active ? "is-prev" : "is-next";
              return (
                <div className={`pf-slide ${state}`} key={step.title}>
                  <div className="pf-slide-inner">
                    <div className="pf-slide-head">
                      <div className="pf-slide-icon">
                        <Icon size={22} />
                      </div>
                      <div>
                        <h3>{step.panelTitle}</h3>
                        <p>{step.panelSub}</p>
                      </div>
                    </div>

                    <div className="pf-rows">
                      {step.rows.map((row) => (
                        <div className="pf-row" key={row.a}>
                          <div className="pf-row-main">
                            <strong>{row.a}</strong>
                            {row.b && (
                              <span>
                                {row.b}
                                {row.note ? ` \u00b7 ${row.note}` : ""}
                              </span>
                            )}
                            {row.bar !== undefined && (
                              <div className="pf-bar">
                                <div style={{ width: `${row.bar}%` }} />
                              </div>
                            )}
                          </div>
                          <div className="pf-row-side">
                            <strong>{row.c}</strong>
                            {row.s && (
                              <span className={`status-badge ${row.s}`}>{row.s.toUpperCase()}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
            <motion.div className="pf-progress" style={{ scaleX: scrollYProgress }} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}