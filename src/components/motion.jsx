import { motion } from "framer-motion";

/**
 * Small, consistent motion vocabulary (framer-motion). Used sparingly:
 * entrance on first view, gentle stagger for lists. All of it is disabled automatically for
 * people with "reduce motion" turned on (see <MotionConfig reducedMotion="user"> in App.jsx).
 */
const EASE = [0.22, 1, 0.36, 1]; // easeOutQuint-ish: quick start, soft landing

/** Fades + rises into place the first time it scrolls into view. */
export function Reveal({ children, delay = 0, y = 24, className, as = "div", ...rest }) {
  const Comp = motion[as] ?? motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

const container = (stagger, delay) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

export const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

/**
 * Children wrapped in <StaggerItem> appear one after another.
 * `immediate` animates on mount (hero); otherwise when scrolled into view.
 */
export function Stagger({ children, className, stagger = 0.08, delay = 0, immediate = false, as = "div", ...rest }) {
  const Comp = motion[as] ?? motion.div;
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } };
  return (
    <Comp className={className} variants={container(stagger, delay)} initial="hidden" {...trigger} {...rest}>
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as = "div", ...rest }) {
  const Comp = motion[as] ?? motion.div;
  return (
    <Comp className={className} variants={itemVariants} {...rest}>
      {children}
    </Comp>
  );
}
