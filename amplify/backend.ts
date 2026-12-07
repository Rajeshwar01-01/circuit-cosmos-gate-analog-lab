import { defineBackend } from "@aws-amplify/backend";
import { Stack, RemovalPolicy } from "aws-cdk-lib";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import { CorsHttpMethod, HttpApi, HttpMethod } from "aws-cdk-lib/aws-apigatewayv2";
import { HttpUserPoolAuthorizer } from "aws-cdk-lib/aws-apigatewayv2-authorizers";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import { auth } from "./auth/resource";
import { visitors } from "./functions/visitors/resource";

const backend = defineBackend({ auth, visitors });
const apiStack = backend.createStack("visitor-analytics");
const visitorFunction = backend.visitors.resources.lambda;

const visitorTable = new Table(Stack.of(visitorFunction), "VerifiedVisitors", {
  partitionKey: { name: "PK", type: AttributeType.STRING },
  sortKey: { name: "SK", type: AttributeType.STRING },
  billingMode: BillingMode.PAY_PER_REQUEST,
  removalPolicy: RemovalPolicy.RETAIN,
});

backend.visitors.addEnvironment("VISITORS_TABLE", visitorTable.tableName);
visitorTable.grantReadWriteData(visitorFunction);

const api = new HttpApi(apiStack, "VisitorAnalyticsApi", {
  apiName: "visitorAnalytics",
  corsPreflight: {
    allowOrigins: ["*"],
    allowMethods: [CorsHttpMethod.GET, CorsHttpMethod.POST],
    allowHeaders: ["authorization", "content-type"],
  },
  createDefaultStage: true,
});

const authorizer = new HttpUserPoolAuthorizer("CircuitCosmosUserPool", backend.auth.resources.userPool, {
  userPoolClients: [backend.auth.resources.userPoolClient],
});
const integration = new HttpLambdaIntegration("VisitorMetricsHandler", visitorFunction);

api.addRoutes({ path: "/track", methods: [HttpMethod.POST], integration, authorizer });
api.addRoutes({ path: "/admin/metrics", methods: [HttpMethod.GET], integration, authorizer });

backend.addOutput({
  custom: {
    API: {
      visitorAnalytics: {
        endpoint: api.url,
        region: Stack.of(api).region,
        apiName: "visitorAnalytics",
      },
    },
  },
});
