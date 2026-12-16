// Creates the reviews table if it doesn't exist.
//   npm run db:setup           create the table
//   npm run db:setup -- --seed also load reviewMockData.json into it
import "dotenv/config";
import {
    CreateTableCommand,
    DescribeTableCommand,
    ResourceNotFoundException,
    waitUntilTableExists,
} from "@aws-sdk/client-dynamodb";
import { dynamo, putReview, REVIEWS_TABLE } from "../review-db.js";
import reviewData from "../reviewMockData.json" with { type: "json" };

async function describeTable() {
    try {
        const { Table } = await dynamo.send(new DescribeTableCommand({ TableName: REVIEWS_TABLE }));
        return Table ?? null;
    } catch (error) {
        if (error instanceof ResourceNotFoundException) return null;
        throw error;
    }
}

const existing = await describeTable();
if (existing) {
    const keys = (existing.KeySchema ?? []).map((k) => `${k.AttributeName} (${k.KeyType})`).join(", ");
    const hash = existing.KeySchema?.find((k) => k.KeyType === "HASH")?.AttributeName;
    const range = existing.KeySchema?.find((k) => k.KeyType === "RANGE")?.AttributeName;
    if (hash !== "isbn" || range !== "userId") {
        console.error(
            `Table ${REVIEWS_TABLE} exists but its key is: ${keys}\n` +
            `It needs partition key "isbn" (String) and sort key "userId" (String).\n` +
            `DynamoDB can't change a key, so delete and recreate the table, or use a new REVIEWS_TABLE name.`
        );
        process.exit(1);
    }
    console.log(`Table ${REVIEWS_TABLE} already exists with the right key`);
} else {
    console.log(`Creating table ${REVIEWS_TABLE}...`);
    await dynamo.send(new CreateTableCommand({
        TableName: REVIEWS_TABLE,
        BillingMode: "PAY_PER_REQUEST",
        AttributeDefinitions: [
            { AttributeName: "isbn", AttributeType: "S" },
            { AttributeName: "userId", AttributeType: "S" },
        ],
        KeySchema: [
            { AttributeName: "isbn", KeyType: "HASH" },
            { AttributeName: "userId", KeyType: "RANGE" },
        ],
    }));
    await waitUntilTableExists({ client: dynamo, maxWaitTime: 120 }, { TableName: REVIEWS_TABLE });
    console.log("Table is ready");
}

if (process.argv.includes("--seed")) {
    const byIsbn: Record<string, { rating: number; name: string; content: string }[]> = reviewData;
    let count = 0;
    for (const [isbn, reviews] of Object.entries(byIsbn)) {
        for (const [index, { rating, name, content }] of reviews.entries()) {
            // Mock reviews don't belong to real accounts, so give them fake ids.
            await putReview({
                isbn,
                userId: `mock-${index}-${name}`,
                author: name,
                rating,
                content,
                updatedAt: new Date(2026, 0, 1 + count).toISOString(),
            });
            count++;
        }
    }
    console.log(`Seeded ${count} mock reviews`);
}
