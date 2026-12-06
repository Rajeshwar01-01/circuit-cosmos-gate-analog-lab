const $ = (selector) => document.querySelector(selector);

const resistance = $("#resistance");
const capacitance = $("#capacitance");
const supply = $("#supply");
const time = $("#time");

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const responseAt = (tauUnits) => 1 - Math.exp(-tauUnits);
const formatTau = (milliseconds) => milliseconds >= 1000
  ? `${(milliseconds / 1000).toFixed(2)} s`
  : `${Math.round(milliseconds)} ms`;

function curvePath() {
  const points = [];
  for (let index = 0; index <= 60; index += 1) {
    const fraction = index / 12;
    const x = 42 + (fraction / 5) * 336;
    const y = 150 - responseAt(fraction) * 120;
    points.push(`${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(" ");
}

function updateLab() {
  const r = Number(resistance.value);
  const c = Number(capacitance.value);
  const volts = Number(supply.value);
  predictionInput.max = String(volts);
  const tauMs = r * c; // kΩ × μF = milliseconds
  const tauUnits = Number(time.value);
  const progress = responseAt(tauUnits);
  const x = 42 + (tauUnits / 5) * 336;
  const y = 150 - progress * 120;
  const capacitorVoltage = volts * progress;
  const initialTemp = 220;
  const equilibriumTemp = 288;
  const planetTemp = initialTemp + (equilibriumTemp - initialTemp) * progress;
  const seconds = (tauMs * tauUnits) / 1000;
  const timeLabel = `${tauUnits.toFixed(1)}τ`;

  $("#resistance-value").textContent = `${r} kΩ`;
  $("#capacitance-value").textContent = `${c} μF`;
  $("#supply-value").textContent = `${volts.toFixed(1)} V`;
  $("#tau-value").textContent = formatTau(tauMs);
  $("#time-value").textContent = timeLabel;
  $("#prediction-time").textContent = timeLabel;
  $("#voltage-reading").innerHTML = `${capacitorVoltage.toFixed(2)} V <small>at ${timeLabel}</small>`;
  $("#temperature-reading").innerHTML = `${planetTemp.toFixed(0)} K <small>at ${timeLabel}</small>`;
  $("#voltage-big").textContent = `${capacitorVoltage.toFixed(2)} V`;
  $("#temperature-big").textContent = `${planetTemp.toFixed(0)} K`;
  $("#circuit-curve").setAttribute("d", curvePath());
  $("#planet-curve").setAttribute("d", curvePath());
  for (const prefix of ["circuit", "planet"]) {
    $(`#${prefix}-marker`).setAttribute("cx", x.toFixed(1));
    $(`#${prefix}-marker`).setAttribute("cy", y.toFixed(1));
    $(`#${prefix}-marker-line`).setAttribute("x1", x.toFixed(1));
    $(`#${prefix}-marker-line`).setAttribute("x2", x.toFixed(1));
  }
  $("#circuit-graph-desc").textContent = `At ${timeLabel}, the capacitor is at ${capacitorVoltage.toFixed(2)} volts on a ${volts.toFixed(1)} volt supply.`;
  $("#planet-graph-desc").textContent = `At ${timeLabel}, the simplified planet model is at ${planetTemp.toFixed(0)} kelvin, approaching 288 kelvin.`;
  $("#time").setAttribute("aria-valuetext", `${timeLabel}, ${seconds.toFixed(2)} seconds`);
  window.dispatchEvent(new CustomEvent("circuitcosmos:lab-update", { detail: { x, y, tauUnits, capacitorVoltage } }));
}

const predictionInput = $("#prediction-input");
const predictionFeedback = $("#prediction-feedback");
function resetPrediction() {
  predictionInput.value = "";
  predictionFeedback.textContent = "Settings changed. Enter a fresh estimate.";
  predictionFeedback.dataset.state = "idle";
}

[resistance, capacitance, supply, time].forEach((slider) => slider.addEventListener("input", () => {
  resetPrediction();
  updateLab();
}));
updateLab();

function verifyPrediction() {
  const entered = predictionInput.value.trim();
  const guess = Number(entered);
  if (entered === "" || !Number.isFinite(guess) || guess < 0 || guess > Number(supply.value)) {
    predictionFeedback.textContent = `Enter a value from 0 to ${Number(supply.value).toFixed(1)} V.`;
    predictionFeedback.dataset.state = "idle";
    predictionInput.focus();
    return;
  }
  const volts = Number(supply.value);
  const expected = volts * responseAt(Number(time.value));
  const tolerance = Math.max(volts * 0.015, 0.03);
  const correct = Math.abs(guess - expected) <= tolerance;
  predictionFeedback.textContent = correct
    ? `Verified within ±${tolerance.toFixed(2)} V. Vc = ${expected.toFixed(2)} V.`
    : `Not quite. Expected ${expected.toFixed(2)} V (tolerance ±${tolerance.toFixed(2)} V).`;
  predictionFeedback.dataset.state = correct ? "correct" : "incorrect";
  window.dispatchEvent(new CustomEvent("circuitcosmos:prediction", { detail: { correct, feedback: predictionFeedback } }));
}

$("#verify-prediction").addEventListener("click", verifyPrediction);
predictionInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") verifyPrediction();
});

const themeSelect = $("#theme-select");
const themeColors = { scope: "#0b0e11", blueprint: "#071321", paper: "#f8fafc" };
themeSelect.value = document.documentElement.dataset.theme || "blueprint";
themeSelect.addEventListener("change", () => {
  const theme = themeSelect.value;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = themeColors[theme];
  try { localStorage.setItem("circuit-cosmos-theme", theme); } catch { /* Theme still works for this page view. */ }
});

const answered = new Map();
const explanations = [
  "At one time constant, 1 − e⁻¹ ≈ 0.632, so the capacitor has completed about 63.2% of its rise.",
  "τ = RC. Doubling C while keeping R fixed doubles the time constant.",
  "At five time constants, 1 − e⁻⁵ ≈ 0.993, or about 99.3% of the final change.",
];

document.querySelectorAll(".quiz-card").forEach((card) => {
  const questionIndex = Number(card.dataset.question);
  const feedback = card.querySelector(".quiz-feedback");
  card.querySelectorAll(".answer-list button").forEach((button) => {
    button.addEventListener("click", () => {
      card.querySelectorAll(".answer-list button").forEach((choice) => choice.removeAttribute("aria-pressed"));
      button.setAttribute("aria-pressed", "true");
      const correct = button.dataset.answer === "correct";
      answered.set(questionIndex, correct);
      card.dataset.state = correct ? "correct" : "incorrect";
      feedback.textContent = `${correct ? "Correct. " : "Not quite. "}${explanations[questionIndex]}`;
      const correctCount = [...answered.values()].filter(Boolean).length;
      $("#quiz-score").textContent = `${answered.size} of 3 answered · ${correctCount} correct`;
      window.dispatchEvent(new CustomEvent("circuitcosmos:quiz-answer", { detail: { card, feedback, correct } }));
    });
  });
});
