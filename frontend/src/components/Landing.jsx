import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Sparkles, Wallet, ChartNoAxesCombined, Star, LogOut } from "lucide-react";
import logo from "../assets/logo.gif";
import Hero from "./Hero";
import PinnedFeatures from "./PinnedFeatures";
import "./Landing.css";

// Fade-and-rise used by section headings and simple cards
const REVEAL = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
};

const NAV_LINKS = [
  ["home", "Home"],
  ["about", "About"],
  ["features", "Features"],
  ["reviews", "Reviews"],
];

const ABOUT = [
  {
    icon: Sparkles,
    title: "Describe it, do not type it",
    text: "Tell the AI about the job in plain words. It drafts the invoice and you review it before anything is sent.",
  },
  {
    icon: Wallet,
    title: "Sent through PayPal",
    text: "Invoices go out through PayPal and every one is tracked in a single dashboard.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Know what will be late",
    text: "Forecasts predict when each invoice will be paid and flag the ones likely to run late.",
  },
];

// PLACEHOLDERS: these are sample reviews so the section has content.
// Replace them with real feedback from real users before you publish.
const REVIEWS = [
  {
    name: "Aarav Mehta",
    role: "Freelance designer",
    text: "I describe the job in one line and the invoice is ready to review. It takes the boring part out of billing.",
  },
  {
    name: "Sara Khan",
    role: "Studio owner",
    text: "The overdue page shows me exactly who to follow up with, and the reminder is already written.",
  },
  {
    name: "Rohan Verma",
    role: "Consultant",
    text: "The forecast makes it easy to see what cash is coming in next week and what might slip.",
  },
];

// Logged out: pass onLogin and onSignup.
// Logged in: also pass user ({ name, initial }), onOpenDashboard and onLogout.
export default function Landing({ onLogin, onSignup, user, onOpenDashboard, onLogout }) {
  // Highlights the navbar link of the section you are currently looking at
  const [active, setActive] = useState("home");

  useEffect(() => {
    const sections = ["home", "about", "features", "reviews", "cta"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -54% 0px" } // a thin line across the middle of the screen
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Get Started / Create account buttons: sign up when logged out, open the dashboard when logged in
  const primaryAction = user ? onOpenDashboard : onSignup;

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing">
        {/* Fixed navbar */}
        <header className="lnav">
          <a className="lnav-brand" href="#home">
            <img src={logo} alt="" />
            <span>PayEasy</span>
          </a>

          <nav className="lnav-links">
            {NAV_LINKS.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={active === id ? "active" : ""}>
                {label}
              </a>
            ))}
          </nav>

          <div className="lnav-actions">
            {user ? (
              <>
                <button className="top-user" onClick={onOpenDashboard} aria-label="Open dashboard">
                  <span className="avatar">{user.initial}</span>
                  <span>{user.name}</span>
                </button>
                <button className="logout-btn" onClick={onLogout} aria-label="Log out">
                  <LogOut size={16} />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <>
                <button className="lnav-login" onClick={onLogin}>
                  Log in
                </button>
                <button className="lnav-cta" onClick={onSignup}>
                  Sign up
                </button>
              </>
            )}
          </div>
        </header>

        {/* 1. Hero */}
        <Hero onGetStarted={primaryAction} />

        {/* 2. About */}
        <section className="lsection" id="about">
          <motion.div className="lsection-head" {...REVEAL}>
            <span className="eyebrow">About PayEasy</span>
            <h2>Invoicing that chases the money for you</h2>
            <p>
              PayEasy is an AI-assisted invoicing workspace built on PayPal. Describe the job,
              review the draft, send it, and let PayEasy watch for late payments and forecast
              what is coming in.
            </p>
          </motion.div>

          <div className="about-grid">
            {ABOUT.map(({ icon: Icon, title, text }, i) => (
              <motion.div
                className="about-item"
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="ico">
                  <Icon size={22} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 3. Features: scroll-pinned section (Invoices, Overdue, Forecast) */}
        <PinnedFeatures />

        {/* 4. Reviews */}
        <section className="lsection" id="reviews">
          <motion.div className="lsection-head" {...REVEAL}>
            <span className="eyebrow">Reviews</span>
            <h2>What people say</h2>
            <p>Feedback from people who use PayEasy to run their billing.</p>
          </motion.div>

          <div className="reviews-grid">
            {REVIEWS.map((review, i) => (
              <motion.figure
                className="review-card"
                key={review.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="stars" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={16} />
                  ))}
                </div>
                <blockquote>{review.text}</blockquote>
                <figcaption>
                  <span className="review-avatar">{review.name.charAt(0)}</span>
                  <span>
                    <strong>{review.name}</strong>
                    <small>{review.role}</small>
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </section>

        {/* 5. Call to action */}
        <section className="lsection" id="cta">
          <motion.div className="cta-card" {...REVEAL}>
            <h2>Ready to get paid faster?</h2>
            <p>
              {user
                ? "Pick up where you left off in your dashboard."
                : "Create your account and send your first invoice in minutes."}
            </p>
            <div className="cta-actions">
              {user ? (
                <button className="hero-btn hero-btn-primary" onClick={onOpenDashboard}>
                  Open dashboard
                </button>
              ) : (
                <>
                  <button className="hero-btn hero-btn-primary" onClick={onSignup}>
                    Create account
                  </button>
                  <button className="hero-btn hero-btn-secondary" onClick={onLogin}>
                    Log in
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </section>

        <footer className="lfooter">
          <span>&copy; 2026 PayEasy</span>
          <nav>
            <a href="#about">About</a>
            <a href="#features">Features</a>
            <a href="#reviews">Reviews</a>
          </nav>
        </footer>
      </div>
    </MotionConfig>
  );
}