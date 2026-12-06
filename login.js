import { confirmSignIn, confirmSignUp, resendSignUpCode, signIn, signOut, signUp } from "aws-amplify/auth";
import { authReady, getVerifiedSession } from "./auth-client.js";

const form = document.querySelector("#auth-form");
const fields = document.querySelector("#auth-fields");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const code = document.querySelector("#code");
const codeLabel = document.querySelector("#code-label");
const passwordWrap = document.querySelector("#password-wrap");
const passwordNote = document.querySelector("#password-note");
const codeWrap = document.querySelector("#code-wrap");
const submit = document.querySelector("#submit-auth");
const toggle = document.querySelector("#mode-toggle");
const status = document.querySelector("#auth-status");
const resend = document.querySelector("#resend-code");
let mode = "signUp";

const next = new URLSearchParams(location.search);
const section = next.get("section") || "";
const labSections = new Set(["#top", "#idea", "#lab", "#calculators", "#practice"]);

function setStatus(message, state = "") {
  status.textContent = message;
  status.dataset.state = state;
}

function openSite(account) {
  const target = next.get("next") === "admin" && account.isAdmin
    ? "admin.html"
    : `lab.html${labSections.has(section) ? section : ""}`;
  location.replace(target);
}

function showCodeStep(nextMode, message) {
  mode = nextMode;
  email.readOnly = true;
  passwordWrap.hidden = true;
  password.required = false;
  codeWrap.hidden = false;
  code.required = true;
  code.value = "";
  resend.hidden = nextMode !== "verifySignUp";
  toggle.hidden = true;
  codeLabel.textContent = nextMode === "verifySignUp" ? "Email verification code" : "Sign-in code";
  submit.textContent = nextMode === "verifySignUp" ? "Verify and open the lab" : "Confirm sign-in";
  setStatus(message);
}

function showPasswordStep(nextMode) {
  mode = nextMode;
  email.readOnly = false;
  passwordWrap.hidden = false;
  password.required = true;
  password.value = "";
  password.minLength = mode === "signUp" ? 12 : 0;
  password.autocomplete = mode === "signUp" ? "new-password" : "current-password";
  passwordNote.hidden = mode !== "signUp";
  codeWrap.hidden = true;
  code.required = false;
  code.value = "";
  toggle.hidden = false;
  toggle.textContent = mode === "signUp" ? "Sign in to an existing account" : "Create an account";
  submit.textContent = mode === "signUp" ? "Send verification code" : "Sign in";
}

function setBusy(busy) {
  fields.disabled = busy;
  toggle.disabled = busy;
  form.setAttribute("aria-busy", String(busy));
}

async function handleSignIn(result, username) {
  if (result.isSignedIn) {
    password.value = "";
    const account = await getVerifiedSession();
    if (account) {
      openSite(account);
      return;
    }
    await signOut();
    showPasswordStep("signIn");
    setStatus("The account’s email is not verified. Complete email verification before accessing the lab.", "error");
  } else if (result.nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_EMAIL_CODE") {
    password.value = "";
    showCodeStep("confirmMfa", "Enter the sign-in code sent to your email.");
  } else if (result.nextStep.signInStep === "CONFIRM_SIGN_UP") {
    showCodeStep("verifySignUp", `Enter the verification code sent to ${username}. You can request another code below.`);
  } else {
    showPasswordStep("signIn");
    setStatus("This account needs an additional sign-in step. Check your account settings with the administrator.", "error");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!authReady || fields.disabled) return;

  const username = email.value.trim().toLowerCase();
  const enteredPassword = password.value;
  const confirmationCode = code.value.trim();
  setBusy(true);
  setStatus(mode === "verifySignUp" ? "Verifying your email…" : "Working…");
  try {
    switch (mode) {
      case "signUp": {
        const result = await signUp({ username, password: enteredPassword, options: { userAttributes: { email: username } } });
        if (result.nextStep.signUpStep === "CONFIRM_SIGN_UP") {
          showCodeStep("verifySignUp", `We sent a code to ${username}.`);
        } else {
          await handleSignIn(await signIn({ username, password: enteredPassword }), username);
        }
        break;
      }
      case "verifySignUp":
        await confirmSignUp({ username, confirmationCode });
        showPasswordStep("signIn");
        setStatus("Email verified. Opening the lab…", "success");
        await handleSignIn(await signIn({ username, password: enteredPassword }), username);
        break;
      case "confirmMfa":
        await handleSignIn(await confirmSignIn({ challengeResponse: confirmationCode }), username);
        break;
      case "signIn":
        await handleSignIn(await signIn({ username, password: enteredPassword }), username);
        break;
    }
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "We couldn’t complete email verification or sign-in.", "error");
  } finally {
    setBusy(false);
    if (code.required) code.focus();
  }
});

toggle.addEventListener("click", () => {
  showPasswordStep(mode === "signUp" ? "signIn" : "signUp");
  setStatus("");
});

document.querySelector("#restart-auth").addEventListener("click", () => {
  showPasswordStep("signIn");
  setStatus("");
  email.focus();
});

resend.addEventListener("click", async () => {
  if (fields.disabled || mode !== "verifySignUp") return;
  setBusy(true);
  try {
    await resendSignUpCode({ username: email.value.trim().toLowerCase() });
    setStatus("We sent a new verification code.", "success");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "We couldn’t resend the code.", "error");
  } finally {
    setBusy(false);
    code.focus();
  }
});

async function initialize() {
  if (!authReady) {
    setStatus("Email verification will be available once the AWS backend is connected.", "error");
    return;
  }
  try {
    const account = await getVerifiedSession();
    if (account) {
      openSite(account);
      return;
    }
  } catch {
    // A failed session check still lets the visitor sign in again.
  }
  showPasswordStep("signUp");
  setStatus("");
  setBusy(false);
}

void initialize();
