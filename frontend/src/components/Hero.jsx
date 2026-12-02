import { motion, MotionConfig } from "framer-motion";
import "./Hero.css";

const bgVariants = {
  hidden: { opacity: 0, scale: 1.05 },
  show: { opacity: 1, scale: 1, transition: { duration: 1.8, ease: [0.22, 1, 0.36, 1] } },
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.3 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
  show: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { type: "spring", damping: 24, stiffness: 100 },
  },
};

const titleLineVariants = {
  hidden: { opacity: 0, y: 40, filter: "blur(12px)" },
  show: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { type: "spring", damping: 28, stiffness: 80, mass: 1.2 },
  },
};

export default function Hero({ onGetStarted }) {
  return (
    <MotionConfig reducedMotion="user">
      <section className="hero" id="home">
        <motion.div className="hero-bg" variants={bgVariants} initial="hidden" animate="show" />

        <div className="hero-inner">
          <main className="hero-main">
            <motion.div
              className="hero-content"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              <motion.div variants={itemVariants}>
                <div className="hero-badge">
                  <span className="hero-badge-dot" />
                  <span>AI-powered invoicing</span>
                </div>
              </motion.div>

              <h1 className="hero-title">
                <motion.span variants={titleLineVariants}>Get Paid Faster With</motion.span>
                <motion.span variants={titleLineVariants}>Intelligent Invoicing</motion.span>
              </h1>

              <motion.p className="hero-sub" variants={itemVariants}>
                Create invoices, predict late payments and send smart reminders,
                all in one place.
              </motion.p>

              <motion.div className="hero-buttons" variants={itemVariants}>
                <button className="hero-btn hero-btn-primary" onClick={onGetStarted}>
                  Get Started
                </button>
                <a className="hero-btn hero-btn-secondary" href="#about">
                  Learn More
                </a>
              </motion.div>
            </motion.div>
          </main>
        </div>
      </section>
    </MotionConfig>
  );
}