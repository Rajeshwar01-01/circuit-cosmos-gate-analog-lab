import { fetchAuthSession, getCurrentUser, signOut } from "aws-amplify/auth";
import { authReady, visitorApi } from "./auth-client.js";

const count = document.querySelector("#unique-users");
const updated = document.querySelector("#updated-at");
const status = document.querySelector("#admin-status");

document.querySelector("#sign-out").addEventListener("click", async () => {
  await signOut();
  window.location.replace("login.html");
});

async function loadDashboard() {
  if (!authReady || !visitorApi) {
    status.textContent = "AWS sign-in and metrics are not configured. Deploy the Amplify backend first.";
    return;
  }
  try {
    await getCurrentUser();
  } catch {
    window.location.replace("login.html?next=admin.html");
    return;
  }
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.idToken?.toString();
    const groups = session.tokens?.idToken?.payload?.["cognito:groups"] || [];
    if (!token) throw new Error("Sign in to open this dashboard.");
    if (!groups.includes("ADMINS")) {
      status.textContent = "This account is signed in but is not in the ADMINS group.";
      return;
    }
    const result = await fetch(`${visitorApi.replace(/\/$/, "")}/admin/metrics`, { headers: { Authorization: `Bearer ${token}` } });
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
