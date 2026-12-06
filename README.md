# Circuit Cosmos — GATE Analog Lab

Circuit Cosmos teaches the RC charging response by comparing its exponential curve with a simplified model of a planet warming toward equilibrium. The planet is an analogy for the shared mathematics, not a claim that the physical systems are the same.

## What is included

- Interactive resistance, capacitance, supply-voltage, and time controls with matching circuit and planet graphs.
- A numeric prediction check and three short GATE-style practice questions.
- A scientific calculator for expressions and guided circuit calculators for Ohm’s law, DC power, resistor networks, RC timing, and AC reactance.
- Three saved color themes: Phosphor Scope, Orbital Blueprint, and Benchtop Paper.
- An animated Sun and Earth hero based on the lab’s planet illustration. Each chapter changes the lighting, orbit, and curve emphasis to match the lesson. The scene has a pause control and honors reduced motion preferences.
- Email verification as the first page, with access to the lab after verified sign-in and an admin dashboard for the unique verified-account metric.

## Open the learning site

The [public GitHub Pages preview](https://rajeshwar01-01.github.io/circuit-cosmos-gate-analog-lab/) is a separate static preview of the lab. On the AWS deployment, the home page is the verification screen and `lab.html` opens with a verified session. The Earth illustration is drawn in HTML and CSS. Bundled fonts are in `assets/fonts/`.

## Enable sign-in and the admin dashboard

The account pages use AWS Cognito through Amplify Gen 2. The included `amplify_outputs.json` is intentionally an empty placeholder; no AWS resources have been created or deployed. Email sign-in stays disabled until a backend writes real configuration there.

With Node.js 20.19+ or 22.12+ and npm installed:

1. Run `npm install` in this folder.
2. Sign in to the AWS CLI with an account authorized to create Cognito, API Gateway, Lambda, DynamoDB, and IAM resources.
3. Run `npx ampx sandbox` to create a development backend and generate `amplify_outputs.json`.
4. Run `npm run dev` and open the URL Vite prints. Create an account, enter the emailed code, and the lab opens after sign-in. Returning visitors can sign in with their verified account.
5. Add the verified account that should see metrics to the Cognito `ADMINS` group. Sign out and back in afterward so its token includes the group.

The group assignment can be made with the AWS CLI after replacing the placeholders with the values from the generated Amplify outputs:

```powershell
aws cognito-idp admin-add-user-to-group --user-pool-id your-user-pool-id --username your-verified-email --group-name ADMINS --region your-aws-region
```

The metric counts unique email-verified accounts that sign in and visit at least once. It does not count anonymous page loads and does not prove a person's real-world identity. The metrics table stores a one-way hash of the Cognito account ID, not an email address.

The application checks the verified session before displaying the lab. The frontend files are static hosting assets. The visitor and admin API routes enforce authentication separately on the server.

## AWS Amplify Hosting

`amplify.yml` contains a full-stack Gen 2 build configuration. Connecting the repository and running an Amplify deployment will create AWS resources and incur usage under the account's applicable pricing. This project has not been deployed.

## Hackathon materials

The existing `submission/` folder contains the design brief, demo outline, and article draft. The draft still needs your review and actual deployment details before submission.
