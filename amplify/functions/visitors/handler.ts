import { createHash } from "node:crypto";
import { DynamoDBDocumentClient, GetCommand, TransactWriteCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import type { APIGatewayProxyHandlerV2WithJWTAuthorizer } from "aws-lambda";

const tableName = process.env.VISITORS_TABLE;
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

function response(statusCode: number, body: Record<string, unknown>) {
  return { statusCode, headers: { "content-type": "application/json" }, body: JSON.stringify(body) };
}

export const handler: APIGatewayProxyHandlerV2WithJWTAuthorizer = async (event) => {
  if (!tableName) return response(500, { error: "Metrics storage is not configured." });
  const claims = event.requestContext.authorizer?.jwt?.claims ?? {};
  if (claims.token_use !== "id") return response(403, { error: "A verified account is required." });
  const route = event.routeKey;

  if (route === "POST /track") {
    if (!claims.sub || String(claims.email_verified) !== "true") {
      return response(403, { error: "A verified email account is required." });
    }

    const userKey = createHash("sha256").update(String(claims.sub)).digest("hex");
    const now = new Date().toISOString();
    try {
      await db.send(new TransactWriteCommand({
        TransactItems: [
          {
            Put: {
              TableName: tableName,
              Item: { PK: `USER#${userKey}`, SK: "FIRST_VERIFIED_VISIT", firstVisitAt: now },
              ConditionExpression: "attribute_not_exists(PK)",
            },
          },
          {
            Update: {
              TableName: tableName,
              Key: { PK: "METRICS", SK: "TOTAL" },
              UpdateExpression: "SET uniqueVerifiedUsers = if_not_exists(uniqueVerifiedUsers, :zero) + :one, updatedAt = :now",
              ExpressionAttributeValues: { ":zero": 0, ":one": 1, ":now": now },
            },
          },
        ],
      }));
    } catch (error) {
      if ((error as Error).name !== "TransactionCanceledException") throw error;
      const previous = await db.send(new GetCommand({ TableName: tableName, Key: { PK: `USER#${userKey}`, SK: "FIRST_VERIFIED_VISIT" }, ConsistentRead: true }));
      if (!previous.Item) throw error;
    }
    return response(200, { tracked: true });
  }

  if (route === "GET /admin/metrics") {
    // HTTP API can serialize a Cognito group array as a bracketed string.
    const claim = claims["cognito:groups"];
    const groups = Array.isArray(claim)
      ? claim
      : typeof claim === "string" ? claim.replace(/[\[\]"]/g, "").split(/[,\s]+/) : [];
    if (!groups.includes("ADMINS")) return response(403, { error: "Admin access is required." });
    const result = await db.send(new GetCommand({ TableName: tableName, Key: { PK: "METRICS", SK: "TOTAL" } }));
    return response(200, {
      uniqueVerifiedUsers: Number(result.Item?.uniqueVerifiedUsers ?? 0),
      updatedAt: result.Item?.updatedAt ?? null,
      measure: "Unique email-verified accounts that signed in and visited at least once",
    });
  }

  return response(404, { error: "Route not found." });
};
