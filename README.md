# Circuit Cosmos — GATE Analog Lab

Circuit Cosmos teaches the RC charging response by comparing its exponential curve with a simplified model of a planet warming toward equilibrium. The planet is an analogy for the shared mathematics, not a claim that the physical systems are the same.

## What is included

- Interactive resistance, capacitance, supply-voltage, and time controls with matching circuit and planet graphs.
- A numeric prediction check and three short GATE-style practice questions.
- Three saved color themes: Phosphor Scope, Orbital Blueprint, and Benchtop Paper.
- An animated Sun and Earth hero based on the lab’s planet illustration. Each chapter changes the lighting, orbit, and curve emphasis to match the lesson. The scene has a pause control and honors reduced motion preferences.
- Email verification pages and a protected admin dashboard for the unique verified-account metric.

## Open the learning site

Open [`index.html`](index.html) to view the page and use the core lab. The Earth illustration is drawn in HTML and CSS. The bundled fonts are in `assets/fonts/`. The Motion.dev effects on the lower lab sections load from jsDelivr.

## Enable sign-in and the admin dashboard

The account pages use AWS Cognito through Amplify Gen 2. The included `amplify_outputs.json` is intentionally an empty placeholder; no AWS resources have been created or deployed. Email sign-in stays disabled until a backend writes real configuration there.

With Node.js 20.19+ or 22.12+ and npm installed:

1. Run `npm install` in this folder.
2. Sign in to the AWS CLI with an account authorized to create Cognito, API Gateway, Lambda, DynamoDB, and IAM resources.
3. Run `npx ampx sandbox` to create a development backend and generate `amplify_outputs.json`.
4. Run `npm run dev` and use the local URL Vite prints. Use `/login.html` to verify an email address and sign in.
5. Add the verified account that should see metrics to the Cognito `ADMINS` group. Sign out and back in afterward so its token includes the group.

The group assignment can be made with the AWS CLI after replacing the placeholders with the values from the generated Amplify outputs:

```powershell
aws cognito-idp admin-add-user-to-group --user-pool-id your-user-pool-id --username your-verified-email --group-name ADMINS --region your-aws-region
```

The metric counts unique email-verified accounts that sign in and visit at least once. It does not count anonymous page loads and does not prove a person's real-world identity. The metrics table stores a one-way hash of the Cognito account ID, not an email address.

## AWS Amplify Hosting

`amplify.yml` contains a full-stack Gen 2 build configuration. Connecting the repository and running an Amplify deployment will create AWS resources and incur usage under the account's applicable pricing. This project has not been deployed.

## Hackathon materials

The existing `submission/` folder contains the design brief, demo outline, and article draft. The draft still needs your review and actual deployment details before submission.
