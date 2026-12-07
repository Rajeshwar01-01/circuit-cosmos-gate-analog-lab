import { defineFunction } from "@aws-amplify/backend";

export const visitors = defineFunction({ name: "verified-visitor-metrics", runtime: 22 });
