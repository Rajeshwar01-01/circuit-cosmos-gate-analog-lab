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

Open the [live Circuit Cosmos app on AWS Amplify](https://main.d3cclq33adtvxf.amplifyapp.com/) to verify your email and enter the lab. The [GitHub Pages preview](https://rajeshwar01-01.github.io/circuit-cosmos-gate-analog-lab/) provides direct access to the learning tools. The Earth illustration is drawn in HTML and CSS. Bundled fonts are in `assets/fonts/`.

## Enable sign-in and the admin dashboard

The hosted account pages use Amazon Cognito through Amplify Gen 2. The production build generates `amplify_outputs.json` for the deployed backend. For local development, the repository includes a placeholder until you generate sandbox configuration.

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

The production app deploys from `main` to AWS Amplify Hosting in Sydney (`ap-southeast-2`). `amplify.yml` contains the full-stack Gen 2 build configuration. AWS charges depend on usage and the account's applicable pricing and credits.

## Hackathon materials

The `submission/` folder contains the design brief, demo outline, and article draft.
