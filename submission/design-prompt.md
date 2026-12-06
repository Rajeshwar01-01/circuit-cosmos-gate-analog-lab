# Circuit Cosmos design prompt

## Prompt used with Gemini

> I’m polishing Circuit Cosmos, a small browser-based learning app for coders preparing for GATE analog circuits. It teaches the RC capacitor charging equation by analogy with a simplified planetary temperature response. Suggest a restrained, developer-focused visual direction: three named color themes with accessible contrast, three purposeful micro-animations suitable for Motion.dev (entry, circuit/graph interaction, quiz feedback), reduced-motion behavior, and one simple calculation-verification interaction. Keep it practical for a plain HTML/CSS/JS MVP deployed with AWS Amplify. Return concise implementation suggestions and one sample prompt/design brief.

## Design direction from Gemini

Use a technical-instrument feel: compact telemetry, precise spacing, monospace equations and component values, and restrained borders. Keep motion short and purposeful. Offer three color palettes:

- **Phosphor Scope:** near-black surfaces, emerald circuit trace, and amber thermal trace.
- **Orbital Blueprint:** deep navy surfaces, cyan circuit trace, and orange thermal trace.
- **Benchtop Paper:** high-contrast light surfaces with teal and ochre traces.

The app applies short hero and section entrances, a subtle graph marker pulse as controls change, and concise answer feedback. The calculation checkpoint asks for the capacitor voltage at the currently selected time and checks the answer within a small rounding tolerance. The page honors `prefers-reduced-motion`.

## Cinematic visual reference integrated

The supplied Stratum hero-page prompt is used as a visual reference for Circuit Cosmos's opening screen: a full-bleed local still with six lazy-loaded chapter videos, a fine inset frame, a compact chapter rail, quiet glass controls, self-hosted Inter and Chakra Petch subsets, and short transitions. The copy and rail topics were rewritten for the RC/planet lesson; the simulator, GATE questions, and three developer themes remain Circuit Cosmos content. The supplied prompt's original real-estate copy and identity were not carried into the learning app.

## Reusable implementation brief

Build Circuit Cosmos as a single-page learning module in HTML, CSS, and JavaScript, ready for AWS Amplify Gen 2. Keep the interface friendly to developers: monospace equations and numerical readouts, a responsive two-column lab layout, and clear circuit/planet labels. Add three selectable, persistent themes named Phosphor Scope, Orbital Blueprint, and Benchtop Paper. Animate the initial entrance, draw the response curves, gently call attention to graph-marker updates, and give quick correct/incorrect quiz feedback using Motion.dev. Respect reduced-motion preferences. Include an accessible numeric check that compares a learner's predicted `Vc(t) = Vs × (1 − e^(−t/RC))` with the calculated result at the selected time. State that the planetary model is a mathematical analogy only. Add optional email-verified sign-in and a protected admin metric for distinct verified accounts, while keeping anonymous visitors out of the counter and avoiding email storage in the metrics table.
