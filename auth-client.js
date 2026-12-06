import { Amplify } from "aws-amplify";
import { fetchAuthSession } from "aws-amplify/auth";
import { parseAmplifyConfig } from "aws-amplify/utils";
import outputs from "./amplify_outputs.json";

export const visitorApi = outputs.custom?.API?.visitorAnalytics?.endpoint || "";
export const authReady = Boolean(outputs.auth?.user_pool_id && outputs.auth?.user_pool_client_id);

if (authReady) {
  const config = parseAmplifyConfig(outputs);
  Amplify.configure({
    ...config,
    API: { ...config.API, REST: outputs.custom?.API || {} },
  });
}

export async function getVerifiedSession() {
  if (!authReady) return null;
  const { tokens } = await fetchAuthSession();
  const idToken = tokens?.idToken;
  if (!idToken || String(idToken.payload.email_verified) !== "true") return null;
  const groups = idToken.payload["cognito:groups"];
  return {
    token: idToken.toString(),
    isAdmin: Array.isArray(groups) && groups.includes("ADMINS"),
  };
}

export function requestVisitApi(path, token, options = {}) {
  return fetch(`${visitorApi.replace(/\/$/, "")}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}` },
  });
}
