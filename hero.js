const hero = document.querySelector(".cosmos-hero");
const heroCopy = document.querySelector(".cosmos-copy");
const headlineA = document.querySelector("#hero-headline-a");
const headlineB = document.querySelector("#hero-headline-b");
const description = document.querySelector("#hero-description");
const meta = document.querySelector("#hero-meta-label");
const caption = document.querySelector("#earth-caption");
const motionToggle = document.querySelector("#earth-motion-toggle");
const chapterButtons = [...document.querySelectorAll("[data-hero-chapter]")];
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let copySwapTimer = 0;
let paused = false;

const chapters = {
  overview: ["One equation.", "Two worlds.", "See an RC circuit charge like a planet warming toward equilibrium. Change the components, predict the curve, then check your intuition.", "01 / RC transients", "Capacitor voltage and planetary temperature share a response shape."],
  circuit: ["Set the circuit.", "See it move.", "Adjust resistance, capacitance, and supply voltage. Watch the time constant and both response curves update together.", "02 / Component controls", "Resistance and capacitance set the time constant."],
  planet: ["A circuit.", "A planet.", "Compare a capacitor charging with a simplified planet warming model. The physical systems differ; their normalized first-order response shares a shape.", "03 / A bounded analogy", "Steady sunlight warms the model planet toward equilibrium."],
  time: ["Read the curve.", "At one τ.", "Move through time in multiples of the time constant. At τ, both systems have completed about 63.2% of their total change.", "04 / Time constant", "At t = τ, the model has reached 63.2% of its total change."],
  prediction: ["Make a guess.", "Check the math.", "Predict capacitor voltage at the selected time. The lab checks your estimate against Vc(t) = Vs × (1 − e^(−t/RC)).", "05 / Prediction checkpoint", "Use the curve to estimate how far the response has progressed."],
  practice: ["Practice the idea.", "Keep exploring.", "Use the short GATE-style questions to test your intuition, then return to the lab and try a new set of component values.", "06 / GATE practice", "Apply the same curve to both the planet model and the capacitor."],
};

function showChapterCopy(copy) {
  [headlineA.textContent, headlineB.textContent, description.textContent, meta.textContent, caption.textContent] = copy;
  heroCopy.classList.remove("is-swapping");
}

function selectChapter(id) {
  const copy = chapters[id];
  if (!copy || id === hero.dataset.chapter) return;
  hero.dataset.chapter = id;
  window.clearTimeout(copySwapTimer);
  chapterButtons.forEach((button) => {
    const active = button.dataset.heroChapter === id;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  if (motionPreference.matches || paused) {
    showChapterCopy(copy);
    return;
  }
  heroCopy.classList.add("is-swapping");
  copySwapTimer = window.setTimeout(() => showChapterCopy(copy), 180);
}

chapterButtons.forEach((button) => button.addEventListener("click", () => selectChapter(button.dataset.heroChapter)));

function updateMotionSetting() {
  motionToggle.hidden = motionPreference.matches;
  if (motionPreference.matches || paused) resetParallax();
  if (motionPreference.matches) {
    delete hero.dataset.earthMotion;
    return;
  }
  hero.dataset.earthMotion = paused ? "paused" : "playing";
  motionToggle.textContent = paused ? "Resume motion" : "Pause motion";
}

// Apply the reference's pointer parallax only when the visitor enables motion.
const earthView = hero.querySelector(".earth-view");
let parallaxFrame = 0;

function resetParallax() {
  cancelAnimationFrame(parallaxFrame);
  parallaxFrame = 0;
  earthView.style.removeProperty("--parallax-x");
  earthView.style.removeProperty("--parallax-y");
}

hero.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || motionPreference.matches || paused) return;
  cancelAnimationFrame(parallaxFrame);
  parallaxFrame = requestAnimationFrame(() => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    earthView.style.setProperty("--parallax-x", `${(-x * 22).toFixed(1)}px`);
    earthView.style.setProperty("--parallax-y", `${(-y * 14).toFixed(1)}px`);
    parallaxFrame = 0;
  });
}, { passive: true });
hero.addEventListener("pointerleave", resetParallax);

motionToggle.addEventListener("click", () => {
  paused = !paused;
  updateMotionSetting();
});
motionPreference.addEventListener("change", updateMotionSetting);
updateMotionSetting();
