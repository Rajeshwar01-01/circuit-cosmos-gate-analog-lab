import { confirmSignIn, confirmSignUp, resendSignUpCode, signIn, signUp, fetchAuthSession } from "aws-amplify/auth";
import { authReady, visitorApi } from "./auth-client.js";

const form = document.querySelector("#auth-form");
const fields = document.querySelector("#auth-fields");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const code = document.querySelector("#code");
const passwordWrap = document.querySelector("#password-wrap");
const codeWrap = document.querySelector("#code-wrap");
const submit = document.querySelector("#submit-auth");
const toggle = document.querySelector("#mode-toggle");
const status = document.querySelector("#auth-status");
const resendButton = document.querySelector("#resend-code");
let mode = "signIn";

function setStatus(message, state = "") {
  status.textContent = message;
  status.dataset.state = state;
}

function showCodeStep(nextMode, message) {
  mode = nextMode;
  passwordWrap.hidden = true;
  codeWrap.hidden = false;
  password.required = false;
  code.required = true;
  resendButton.hidden = nextMode === "confirmMfa";
  submit.textContent = nextMode === "verifySignUp" ? "Verify email" : "Confirm sign-in";
  toggle.hidden = true;
  setStatus(message);
  code.focus();
}

function showPasswordStep(nextMode = "signIn") {
  mode = nextMode;
  passwordWrap.hidden = false;
  codeWrap.hidden = true;
  password.required = true;
  code.required = false;
  resendButton.hidden = false;
  password.autocomplete = nextMode === "signUp" ? "new-password" : "current-password";
  submit.textContent = nextMode === "signUp" ? "Create account" : "Sign in";
  toggle.hidden = false;
  toggle.textContent = nextMode === "signUp" ? "I already have an account" : "Create an account";
}

async function finishSignIn() {
  const session = await fetchAuthSession();
  const token = session.tokens?.idToken?.toString();
  if (!token) throw new Error("Sign-in finished, but no session token was returned.");
  const groups = session.tokens?.idToken?.payload?.["cognito:groups"] || [];

  if (!visitorApi) {
    setStatus("You are signed in, but AWS setup is incomplete. The visit counter is not connected.", "error");
    return;
  }

  try {
    const tracked = await fetch(`${visitorApi.replace(/\/$/, "")}/track`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!tracked.ok) throw new Error(`Visit tracking returned ${tracked.status}.`);
  } catch {
    setStatus("Signed in, but the visit counter could not update. Check the AWS backend configuration and retry.", "error");
    return;
  }

  window.location.replace(groups.includes("ADMINS") ? "admin.html" : "index.html");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!authReady) {
    setStatus("AWS sign-in is not configured yet. Deploy the Amplify backend first.", "error");
    return;
  }
  const username = email.value.trim().toLowerCase();
  submit.disabled = true;
  setStatus("Working…");
  try {
    if (mode === "signUp") {
      const result = await signUp({ username, password: password.value, options: { userAttributes: { email: username } } });
      if (result.nextStep.signUpStep === "CONFIRM_SIGN_UP") {
        showCodeStep("verifySignUp", `We sent a code to ${username}. Enter it to verify your email.`);
      } else {
        showPasswordStep("signIn");
        setStatus("Account created. Sign in to continue.", "success");
      }
    } else if (mode === "verifySignUp") {
      await confirmSignUp({ username, confirmationCode: code.value.trim() });
      showPasswordStep("signIn");
      setStatus("Email verified. Sign in to continue.", "success");
    } else if (mode === "confirmMfa") {
      const result = await confirmSignIn({ challengeResponse: code.value.trim() });
      if (result.isSignedIn) await finishSignIn();
      else setStatus("Another sign-in step is required. Follow the latest email instructions.", "error");
    } else {
      const result = await signIn({ username, password: password.value });
      if (result.isSignedIn) {
        await finishSignIn();
      } else if (result.nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_EMAIL_CODE") {
        showCodeStep("confirmMfa", "Enter the sign-in code sent to your email.");
      } else if (result.nextStep.signInStep === "CONFIRM_SIGN_UP") {
        showCodeStep("verifySignUp", `Verify ${username} with the code sent to your inbox.`);
      } else {
        setStatus("Complete the next sign-in step using the email instructions.", "error");
      }
    }
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Sign-in could not be completed.", "error");
  } finally {
    submit.disabled = false;
  }
});

toggle.addEventListener("click", () => {
  showPasswordStep(mode === "signUp" ? "signIn" : "signUp");
  setStatus(mode === "signUp" ? "Create your email-verified account." : "Sign in with your verified account.");
});

resendButton.addEventListener("click", async () => {
  try {
    await resendSignUpCode({ username: email.value.trim().toLowerCase() });
    setStatus("A new verification code was sent.", "success");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Could not resend the code.", "error");
  }
});

showPasswordStep();
if (authReady) {
  fields.disabled = false;
  toggle.disabled = false;
  setStatus("Sign in with your verified email account.");
}
else {
  submit.disabled = true;
  toggle.disabled = true;
  setStatus("AWS sign-in is not configured yet. Deploy the Amplify backend first.", "error");
}
