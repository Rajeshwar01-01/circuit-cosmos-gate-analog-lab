import { signOut } from "aws-amplify/auth";
import { authReady, getVerifiedSession, requestVisitApi, visitorApi } from "./auth-client.js";

const verificationPage = "index.html";
const check = document.querySelector("#lab-access-check");
const status = document.querySelector("#lab-access-status");
const lab = document.querySelector("#verified-lab");
const signOutButton = document.querySelector("#lab-sign-out");
const signOutStatus = document.querySelector("#lab-sign-out-status");

async function openLab() {
  if (!authReady) {
    status.textContent = "Email verification is not available on this deployment.";
    return;
  }
  let account;
  try {
    account = await getVerifiedSession();
  } catch {
    status.textContent = "We couldn’t check your session. Try signing in again.";
    return;
  }
  if (!account) {
    const section = location.hash;
    location.replace(`${verificationPage}${section ? `?section=${encodeURIComponent(section)}` : ""}`);
    return;
  }

  document.querySelector("#lab-admin-link").hidden = !account.isAdmin;
  lab.hidden = false;
  check.hidden = true;
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  if (visitorApi) {
    // Counting a visit is independent of opening the lab.
    void requestVisitApi("/track", account.token, { method: "POST", keepalive: true }).catch(() => {});
  }
  try {
    await Promise.all([import("./app.js"), import("./hero.js"), import("./calculator.js")]);
    void import("./motion.js").catch(() => {});
  } catch {
    lab.hidden = true;
    check.hidden = false;
    status.textContent = "The lab couldn’t load. Refresh this page to try again.";
  }
}

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    await signOut();
    location.replace(verificationPage);
  } catch {
    signOutStatus.hidden = false;
    signOutStatus.textContent = "Couldn’t sign out. Try again.";
    signOutButton.disabled = false;
  }
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
});
void openLab();
