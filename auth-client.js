import { Amplify } from "aws-amplify";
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

export default outputs;
