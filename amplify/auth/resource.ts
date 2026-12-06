import { defineAuth } from "@aws-amplify/backend";

export const auth = defineAuth({
  loginWith: {
    email: {
      verificationEmailStyle: "CODE",
      verificationEmailSubject: "Verify your Circuit Cosmos account",
      verificationEmailBody: (createCode) =>
        `Your Circuit Cosmos email verification code is ${createCode()}. If you did not request an account, you can ignore this email.`,
    },
  },
  groups: ["ADMINS"],
});
