const heroCopy = document.querySelector(".cosmos-copy");
const headlineA = document.querySelector("#hero-headline-a");
const headlineB = document.querySelector("#hero-headline-b");
const description = document.querySelector("#hero-description");
const meta = document.querySelector("#hero-meta-label");
const scenes = [...document.querySelectorAll(".cosmos-scene")];
const chapterButtons = [...document.querySelectorAll("[data-hero-chapter]")];
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeSceneId = "vision";
let copySwapTimer = 0;

const chapters = {
  vision: ["One equation.", "Two worlds.", "See an RC circuit charge like a planet warming toward equilibrium. Change the components, predict the curve, then check your intuition.", "01 / RC transients"],
  expression: ["Set the circuit.", "See it move.", "Adjust resistance, capacitance, and supply voltage. Watch the time constant and both response curves update together.", "02 / Component controls"],
  craftsmanship: ["A circuit.", "A planet.", "Compare a capacitor charging with a simplified planet warming model. The physical systems differ; their normalized first-order response shares a shape.", "03 / A bounded analogy"],
  refinement: ["Read the curve.", "At one τ.", "Move through time in multiples of the time constant. At τ, both systems have completed about 63.2% of their total change.", "04 / Time constant"],
  balance: ["Make a guess.", "Check the math.", "Predict capacitor voltage at the selected time. The lab checks your estimate against Vc(t) = Vs × (1 − e^(−t/RC)).", "05 / Prediction checkpoint"],
  origin: ["Practice the idea.", "Keep exploring.", "Use the short GATE-style questions to test your intuition, then return to the lab and try a new set of component values.", "06 / GATE practice"],
};

function showScene(scene) {
  if (!scene || motionPreference.matches) return;
  if (!scene.getAttribute("src")) {
    scene.src = scene.dataset.src;
    scene.load();
  }
  const play = () => {
    if (scene.dataset.scene !== activeSceneId || motionPreference.matches) return;
    const result = scene.play();
    if (result?.catch) result.catch(() => {});
    scenes.forEach((other) => {
      const active = other === scene;
      other.classList.toggle("is-on", active);
      if (!active && !other.paused) window.setTimeout(() => {
        if (!other.classList.contains("is-on")) other.pause();
      }, 950);
    });
  };
  if (scene.readyState >= 3) play();
  else scene.addEventListener("canplay", play, { once: true });
}

function selectChapter(id) {
  const copy = chapters[id];
  if (!copy) return;
  activeSceneId = id;
  window.clearTimeout(copySwapTimer);
  chapterButtons.forEach((button) => {
    const active = button.dataset.heroChapter === id;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  if (!motionPreference.matches) heroCopy.classList.add("is-swapping");
  copySwapTimer = window.setTimeout(() => {
    [headlineA.textContent, headlineB.textContent, description.textContent, meta.textContent] = copy;
    requestAnimationFrame(() => heroCopy.classList.remove("is-swapping"));
  }, motionPreference.matches ? 0 : 180);
  showScene(scenes.find((scene) => scene.dataset.scene === id));
}

chapterButtons.forEach((button) => button.addEventListener("click", () => selectChapter(button.dataset.heroChapter)));

function refreshScene() {
  if (motionPreference.matches) {
    scenes.forEach((scene) => {
      scene.pause();
      scene.classList.remove("is-on");
    });
    return;
  }
  showScene(scenes.find((scene) => scene.dataset.scene === activeSceneId));
}

motionPreference.addEventListener("change", refreshScene);
refreshScene();

const media = document.querySelector(".cosmos-media");
const hero = document.querySelector(".cosmos-hero");
let pointerFrame = 0;

hero.addEventListener("pointermove", (event) => {
  if (motionPreference.matches || event.pointerType === "touch" || pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    const rect = hero.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * -12;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
    media.style.transform = `translate3d(${x}px,${y}px,0) scale(1.045)`;
    pointerFrame = 0;
  });
}, { passive: true });

hero.addEventListener("pointerleave", () => {
  cancelAnimationFrame(pointerFrame);
  pointerFrame = 0;
  media.style.removeProperty("transform");
});
