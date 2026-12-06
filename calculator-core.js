const constants = { pi: Math.PI, e: Math.E };

export function evaluateExpression(expression, { angle = "deg", answer } = {}) {
  const source = expression.trim().toLowerCase()
    .replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-")
    .replaceAll("π", "pi").replaceAll("√", "sqrt");
  if (!source) throw new Error("Enter an expression first.");
  if (source.length > 200) throw new Error("Keep expressions to 200 characters.");
  const tokens = source.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[^\s]/g) ?? [];
  const radians = (x) => angle === "deg" ? x * Math.PI / 180 : x;
  const fromRadians = (x) => angle === "deg" ? x * 180 / Math.PI : x;
  const functions = {
    sin: (x) => Math.sin(radians(x)),
    cos: (x) => Math.cos(radians(x)),
    tan: (x) => {
      if (Math.abs(Math.cos(radians(x))) < 1e-12) throw new Error("Tangent is undefined at this angle.");
      return Math.tan(radians(x));
    },
    asin: (x) => fromRadians(Math.asin(x)),
    acos: (x) => fromRadians(Math.acos(x)),
    atan: (x) => fromRadians(Math.atan(x)),
    sqrt: Math.sqrt,
    ln: Math.log,
    log: Math.log10,
    exp: Math.exp,
    abs: Math.abs,
  };
  let cursor = 0;

  function take(token) {
    if (tokens[cursor] !== token) return false;
    cursor += 1;
    return true;
  }

  function finite(value) {
    if (!Number.isFinite(value)) throw new Error("This expression has no finite real result.");
    return value;
  }

  function group() {
    const value = sum();
    if (!take(")")) throw new Error("Add a closing parenthesis.");
    return value;
  }

  function atom() {
    if (take("(")) return group();
    const token = tokens[cursor++];
    if (token === undefined || token === ")") throw new Error("Enter a number or a function here.");
    if (/^(?:\d|\.\d)/.test(token)) return finite(Number(token));
    if (Object.hasOwn(constants, token)) return constants[token];
    if (token === "ans") {
      if (answer === undefined) throw new Error("Calculate a result before using Ans.");
      return answer;
    }
    if (Object.hasOwn(functions, token)) {
      if (!take("(")) throw new Error(`Use parentheses with ${token}.`);
      return finite(functions[token](group()));
    }
    throw new Error(`Unrecognized input: ${token}`);
  }

  function postfix() {
    let value = atom();
    while (true) {
      if (take("%")) value /= 100;
      else if (take("!")) {
        if (!Number.isInteger(value) || value < 0 || value > 170) {
          throw new Error("Factorial requires a whole number from 0 to 170.");
        }
        let factorial = 1;
        for (let n = 2; n <= value; n += 1) factorial *= n;
        value = factorial;
      } else return value;
    }
  }

  function power() {
    const value = postfix();
    return take("^") ? finite(value ** signed()) : value;
  }

  function signed() {
    if (take("+")) return signed();
    if (take("-")) return -signed();
    return power();
  }

  function product() {
    let value = signed();
    while (true) {
      if (take("*")) value = finite(value * signed());
      else if (take("/")) {
        const divisor = signed();
        if (divisor === 0) throw new Error("Division by zero is undefined.");
        value = finite(value / divisor);
      } else if (/^(?:[a-z]|\()/.test(tokens[cursor] || "")) {
        value = finite(value * signed());
      } else return value;
    }
  }

  function sum() {
    let value = product();
    while (true) {
      if (take("+")) value = finite(value + product());
      else if (take("-")) value = finite(value - product());
      else return value;
    }
  }

  const value = sum();
  if (cursor !== tokens.length) throw new Error("Check your operators and parentheses.");
  return value;
}

export const quantityUnits = {
  voltage: [["mV", 1e-3], ["V", 1], ["kV", 1e3]],
  current: [["μA", 1e-6], ["mA", 1e-3], ["A", 1]],
  resistance: [["Ω", 1], ["kΩ", 1e3], ["MΩ", 1e6]],
  power: [["μW", 1e-6], ["mW", 1e-3], ["W", 1], ["kW", 1e3]],
  capacitance: [["pF", 1e-12], ["nF", 1e-9], ["μF", 1e-6], ["mF", 1e-3], ["F", 1]],
  inductance: [["μH", 1e-6], ["mH", 1e-3], ["H", 1]],
  frequency: [["Hz", 1], ["kHz", 1e3], ["MHz", 1e6]],
  time: [["μs", 1e-6], ["ms", 1e-3], ["s", 1]],
};

const voltage = { label: "Voltage (V)", type: "voltage", unit: "V" };
const current = { label: "Current (I)", type: "current", unit: "mA" };
const resistance = { label: "Resistance (R)", type: "resistance", unit: "kΩ", positive: true };
const resistor1 = { ...resistance, label: "First resistor (R₁)" };
const resistor2 = { ...resistance, label: "Second resistor (R₂)" };
const powerInput = { label: "Power (P)", type: "power", unit: "W" };
const capacitance = { label: "Capacitance (C)", type: "capacitance", unit: "μF", positive: true };
const inductance = { label: "Inductance (L)", type: "inductance", unit: "mH", positive: true };
const frequency = { label: "Frequency (f)", type: "frequency", unit: "Hz", positive: true };
const elapsed = { label: "Elapsed time (t)", type: "time", unit: "ms" };

export const circuitCalculations = {
  ohm: {
    label: "Ohm’s law",
    options: [
      { name: "Voltage", formula: "V = I × R", inputs: [current, resistance], type: "voltage", run: (i, r) => i * r },
      { name: "Current", formula: "I = V ÷ R", inputs: [voltage, resistance], type: "current", run: (v, r) => v / r },
      { name: "Resistance", formula: "R = V ÷ I", inputs: [voltage, { ...current, positive: true }], type: "resistance", run: (v, i) => v / i },
    ],
  },
  power: {
    label: "DC power",
    options: [
      { name: "Power from voltage and current", formula: "P = V × I", inputs: [voltage, current], type: "power", run: (v, i) => v * i },
      { name: "Power from voltage and resistance", formula: "P = V² ÷ R", inputs: [voltage, resistance], type: "power", run: (v, r) => v ** 2 / r },
      { name: "Power from current and resistance", formula: "P = I² × R", inputs: [current, resistance], type: "power", run: (i, r) => i ** 2 * r },
      { name: "Current from power and voltage", formula: "I = P ÷ V", inputs: [powerInput, { ...voltage, positive: true }], type: "current", run: (p, v) => p / v },
    ],
  },
  resistors: {
    label: "Resistor networks",
    options: [
      { name: "Two resistors in series", formula: "Rₜ = R₁ + R₂", inputs: [resistor1, resistor2], type: "resistance", run: (r1, r2) => r1 + r2 },
      { name: "Two resistors in parallel", formula: "Rₜ = 1 ÷ (1/R₁ + 1/R₂)", inputs: [resistor1, resistor2], type: "resistance", run: (r1, r2) => 1 / (1 / r1 + 1 / r2) },
      { name: "Voltage divider output across R₂", formula: "Vₒ = Vᵢₙ × R₂ ÷ (R₁ + R₂)", inputs: [{ ...voltage, label: "Input voltage (Vᵢₙ)" }, resistor1, resistor2], type: "voltage", run: (v, r1, r2) => v * (r2 / (r1 + r2)) },
    ],
  },
  rc: {
    label: "RC circuits",
    options: [
      { name: "Time constant", formula: "τ = R × C", inputs: [resistance, capacitance], type: "time", run: (r, c) => r * c },
      { name: "Cutoff frequency", formula: "f꜀ = 1 ÷ (2π × R × C)", inputs: [resistance, capacitance], type: "frequency", run: (r, c) => 1 / (2 * Math.PI * r * c) },
      { name: "Capacitor voltage while charging from 0 V", formula: "V꜀ = Vₛ × (1 − exp(−t ÷ RC))", inputs: [resistance, capacitance, { ...voltage, label: "Supply voltage (Vₛ)" }, elapsed], type: "voltage", run: (r, c, v, t) => -v * Math.expm1(-t / (r * c)) },
    ],
  },
  reactance: {
    label: "AC reactance",
    options: [
      { name: "Capacitive reactance magnitude", formula: "X꜀ = 1 ÷ (2π × f × C)", inputs: [frequency, capacitance], type: "resistance", run: (f, c) => 1 / (2 * Math.PI * f * c) },
      { name: "Inductive reactance", formula: "Xₗ = 2π × f × L", inputs: [frequency, inductance], type: "resistance", run: (f, l) => 2 * Math.PI * f * l },
    ],
  },
};

export function formatValue(value) {
  return Number(value.toPrecision(12)).toString();
}

export function formatQuantity(value, type) {
  const units = quantityUnits[type];
  const unit = value === 0
    ? units.find(([, factor]) => factor === 1) || units[0]
    : units.findLast(([, factor]) => Math.abs(value) >= factor) || units[0];
  return `${formatValue(value / unit[1])} ${unit[0]}`;
}
