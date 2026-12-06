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

The opening screen uses the reference's inset frame, compact chapter rail, glass controls, and self-hosted typography. Its illustration expands the Sun and planet scene from the lab into an animated Earth with moving clouds, a solar halo, and an orbit. The chapter buttons change which part of the analogy the illustration emphasizes. Visitors can pause the motion, and the site honors reduced motion preferences.

## Motion prompt for the Earth image

> Animate the existing Earth and Sun illustration. Preserve its blue oceans, green continents, thin atmosphere, warm Sun, and dark starfield. Keep the page text and diagram labels sharp and stable. For Overview, hold the composition while clouds drift and sunlight breathes. For Circuit, move slowly to the right. For Planet Model, make a wider arc around Earth. For Time Constant, descend into the original framing. For Prediction, hold almost still so the curve is easy to read. For Practice, pull back to the upper left and return. Keep movement smooth, finish each loop at its starting frame, and add a small pointer parallax on desktop. Honor the pause control and reduced motion preferences.

## Reusable implementation brief

Build Circuit Cosmos as a single-page learning module in HTML, CSS, and JavaScript, ready for AWS Amplify Gen 2. Keep the interface friendly to developers: monospace equations and numerical readouts, a responsive two-column lab layout, and clear circuit/planet labels. Add three selectable, persistent themes named Phosphor Scope, Orbital Blueprint, and Benchtop Paper. Animate the initial entrance, draw the response curves, gently call attention to graph-marker updates, and give quick correct/incorrect quiz feedback using Motion.dev. Respect reduced-motion preferences. Include an accessible numeric check that compares a learner's predicted `Vc(t) = Vs × (1 − e^(−t/RC))` with the calculated result at the selected time. State that the planetary model is a mathematical analogy only. Add optional email-verified sign-in and a protected admin metric for distinct verified accounts, while keeping anonymous visitors out of the counter and avoiding email storage in the metrics table.
