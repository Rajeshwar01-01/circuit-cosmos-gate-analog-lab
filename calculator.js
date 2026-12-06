import { circuitCalculations, evaluateExpression, formatQuantity, formatValue, quantityUnits } from "./calculator-core.js";

const scientific = document.querySelector("#scientific-calculator");
const expression = document.querySelector("#scientific-expression");
const angle = document.querySelector("#scientific-angle");
const scientificResult = document.querySelector("#scientific-result");
const keypad = document.querySelector("#scientific-keys");
let answer;

const keys = [
  ["sin", "sin("], ["cos", "cos("], ["tan", "tan("], ["(", "("], [")", ")"], ["Clear", "clear"],
  ["asin", "asin("], ["acos", "acos("], ["atan", "atan("], ["π", "π", "Pi"], ["e", "e", "Euler’s number"], ["⌫", "delete", "Backspace"],
  ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "÷", "Divide"], ["xʸ", "^", "Raise to a power"], ["√", "sqrt(", "Square root"],
  ["4", "4"], ["5", "5"], ["6", "6"], ["×", "×", "Multiply"], ["log", "log(", "Log base 10"], ["ln", "ln(", "Natural logarithm"],
  ["1", "1"], ["2", "2"], ["3", "3"], ["−", "−", "Minus"], ["exp", "exp(", "Exponential"], ["abs", "abs(", "Absolute value"],
  ["0", "0"], [".", "."], ["Ans", "Ans", "Previous answer"], ["+", "+", "Plus"], ["!", "!", "Factorial"], ["%", "%", "Percent"],
];

function show(output, text, state = "") {
  output.textContent = text;
  output.dataset.state = state;
}

function keyInput(value) {
  if (value === "clear") {
    expression.value = "";
    show(scientificResult, "Enter an expression or use the keypad.");
  } else {
    const start = expression.selectionStart;
    const end = expression.selectionEnd;
    if (value === "delete") {
      expression.setRangeText("", start === end ? Math.max(0, start - 1) : start, end, "end");
    } else if (expression.value.length - (end - start) + value.length <= expression.maxLength) {
      expression.setRangeText(value, start, end, "end");
    }
    show(scientificResult, "Press Calculate to update the result.");
  }
  expression.focus();
}

for (const [label, value, description] of keys) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  if (description) button.setAttribute("aria-label", description);
  button.addEventListener("click", () => keyInput(value));
  keypad.append(button);
}

scientific.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    answer = evaluateExpression(expression.value, { angle: angle.value, answer });
    show(scientificResult, formatValue(answer), "success");
  } catch (error) {
    show(scientificResult, error.message, "error");
  }
});
expression.addEventListener("input", () => show(scientificResult, "Press Calculate to update the result."));
angle.addEventListener("change", () => show(scientificResult, "Press Calculate with the selected angle unit."));

const circuit = document.querySelector("#circuit-calculator");
const topic = document.querySelector("#circuit-calculator-topic");
const operation = document.querySelector("#circuit-calculator-operation");
const formula = document.querySelector("#circuit-calculator-formula");
const circuitInputs = document.querySelector("#circuit-calculator-inputs");
const circuitResult = document.querySelector("#circuit-calculator-result");
const useLab = document.querySelector("#circuit-use-lab-values");
let fields = [];

function currentOption() {
  return circuitCalculations[topic.value].options[Number(operation.value)];
}

function renderInputs() {
  const option = currentOption();
  formula.textContent = option.formula;
  circuitInputs.replaceChildren();
  fields = option.inputs.map((spec, index) => {
    const row = document.createElement("div");
    row.className = "calculator-field";
    const controls = document.createElement("div");
    controls.className = "calculator-value-unit";
    const label = document.createElement("label");
    const value = document.createElement("input");
    const unit = document.createElement("select");

    value.type = "number";
    value.step = "any";
    value.min = "0";
    value.required = true;
    value.id = `circuit-value-${index}`;
    label.htmlFor = value.id;
    label.textContent = spec.label;
    unit.setAttribute("aria-label", `Unit for ${spec.label}`);
    for (const [name] of quantityUnits[spec.type]) unit.add(new Option(name));
    unit.value = spec.unit;
    controls.append(value, unit);
    row.append(label, controls);
    circuitInputs.append(row);
    return { spec, value, unit };
  });
  useLab.hidden = topic.value !== "rc";
  show(circuitResult, "Enter your circuit values to calculate a result.");
}

function renderOptions() {
  operation.replaceChildren();
  circuitCalculations[topic.value].options.forEach(({ name }, index) => {
    operation.add(new Option(name, String(index)));
  });
  renderInputs();
}

function calculateCircuit() {
  try {
    const inputs = fields.map(({ spec, value, unit }) => {
      const number = value.valueAsNumber;
      if (!Number.isFinite(number)) throw new Error(`Enter a number for ${spec.label}.`);
      if (spec.positive ? number <= 0 : number < 0) {
        const constraint = spec.positive ? "greater than zero" : "zero or greater";
        throw new Error(`${spec.label} must be ${constraint}.`);
      }
      const factor = quantityUnits[spec.type].find(([name]) => name === unit.value)[1];
      const normalized = number * factor;
      if (!Number.isFinite(normalized)) throw new Error("That value is outside the calculator’s range.");
      return normalized;
    });
    const option = currentOption();
    const result = option.run(...inputs);
    if (!Number.isFinite(result)) throw new Error("This calculation has no finite result.");
    show(circuitResult, formatQuantity(result, option.type), "success");
  } catch (error) {
    show(circuitResult, error.message, "error");
  }
}

for (const [key, { label }] of Object.entries(circuitCalculations)) topic.add(new Option(label, key));
topic.addEventListener("change", renderOptions);
operation.addEventListener("change", renderInputs);
circuitInputs.addEventListener("input", () => show(circuitResult, "Press Calculate to update the result."));
circuit.addEventListener("submit", (event) => {
  event.preventDefault();
  calculateCircuit();
});
useLab.addEventListener("click", () => {
  const r = Number(document.querySelector("#resistance").value);
  const c = Number(document.querySelector("#capacitance").value);
  const labValues = {
    resistance: [r, "kΩ"],
    capacitance: [c, "μF"],
    voltage: [Number(document.querySelector("#supply").value), "V"],
    time: [r * c * Number(document.querySelector("#time").value), "ms"],
  };
  for (const field of fields) {
    const [value, unit] = labValues[field.spec.type];
    field.value.value = String(value);
    field.unit.value = unit;
  }
  calculateCircuit();
});
renderOptions();
