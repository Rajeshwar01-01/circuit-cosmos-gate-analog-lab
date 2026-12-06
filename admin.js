import { signOut } from "aws-amplify/auth";
import { authReady, getVerifiedSession, requestVisitApi, visitorApi } from "./auth-client.js";

const count = document.querySelector("#unique-users");
const updated = document.querySelector("#updated-at");
const status = document.querySelector("#admin-status");
const signOutButton = document.querySelector("#sign-out");

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    await signOut();
    location.replace("index.html");
  } catch {
    status.textContent = "Couldn’t sign out. Try again.";
    signOutButton.disabled = false;
  }
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
});

async function loadDashboard() {
  if (!authReady || !visitorApi) {
    status.textContent = "AWS sign-in and metrics are not configured. Deploy the Amplify backend first.";
    return;
  }
  try {
    const account = await getVerifiedSession();
    if (!account) {
      location.replace("index.html?next=admin");
      return;
    }
    signOutButton.disabled = false;
    if (!account.isAdmin) {
      status.textContent = "This account is signed in but is not in the ADMINS group.";
      return;
    }
    const result = await requestVisitApi("/admin/metrics", account.token);
    if (result.status === 403) throw new Error("Admin access is required. Sign out, then sign in with an ADMINS account.");
    if (!result.ok) throw new Error(`Metrics request returned ${result.status}.`);
    const data = await result.json();
    count.textContent = new Intl.NumberFormat().format(data.uniqueVerifiedUsers);
    updated.textContent = data.updatedAt ? new Date(data.updatedAt).toLocaleString() : "No verified visitors yet";
    status.textContent = "Metrics loaded from the protected AWS endpoint.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Could not load metrics.";
  }
}

loadDashboard();
