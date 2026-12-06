import { animate, stagger } from "https://cdn.jsdelivr.net/npm/motion@latest/+esm";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (reduceMotion.matches) {
  document.documentElement.classList.add("motion-reduced");
} else {
  const ease = [0.22, 1, 0.36, 1];
  animate("[data-motion='hero-copy']", { opacity: [0, 1], y: [12, 0] }, { duration: 0.48, ease });
  animate("[data-motion='hero-art']", { opacity: [0, 1], y: [10, 0] }, { duration: 0.52, delay: 0.08, ease });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    if (reduceMotion.matches) return;
    const visible = entries.filter((entry) => entry.isIntersecting);
    if (!visible.length) return;
    const elements = visible.map((entry) => entry.target);
    animate(elements, { opacity: [0, 1], y: [10, 0] }, {
      duration: 0.34,
      delay: stagger(0.055),
      ease,
    });
    visible.forEach((entry) => observer.unobserve(entry.target));
  }, { threshold: 0.12 });
  document.querySelectorAll("[data-motion='reveal']").forEach((element) => revealObserver.observe(element));

  let firstGraphDraw = true;
  requestAnimationFrame(() => {
    if (!reduceMotion.matches) {
      document.querySelectorAll(".graph-curve").forEach((curve, index) => {
        animate(curve, { pathLength: [0, 1] }, { duration: 0.72, delay: 0.12 + index * 0.08, ease });
      });
    }
    firstGraphDraw = false;
  });

  window.addEventListener("circuitcosmos:lab-update", () => {
    if (firstGraphDraw || reduceMotion.matches) return;
    document.querySelectorAll(".graph-marker").forEach((marker) => {
      animate(marker, { scale: [1, 1.2, 1] }, { duration: 0.24, ease: "easeOut" });
    });
  });

  window.addEventListener("circuitcosmos:quiz-answer", (event) => {
    if (reduceMotion.matches) return;
    const { card, feedback, correct } = event.detail;
    animate(feedback, { opacity: [0.35, 1], y: [3, 0] }, { duration: 0.2, ease });
    if (correct) {
      animate(card, { scale: [1, 1.012, 1] }, { duration: 0.28, ease });
    } else {
      animate(card, { x: [0, -5, 5, -3, 3, 0] }, { duration: 0.26, ease: "easeInOut" });
    }
  });

  window.addEventListener("circuitcosmos:prediction", (event) => {
    if (reduceMotion.matches) return;
    const { correct, feedback } = event.detail;
    if (correct) animate(feedback, { scale: [1, 1.015, 1] }, { duration: 0.24, ease });
    else animate(feedback, { x: [0, -3, 3, 0] }, { duration: 0.2, ease: "easeInOut" });
  });
}
