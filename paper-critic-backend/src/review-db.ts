import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
    DeleteCommand,
    DynamoDBDocumentClient,
    PutCommand,
    QueryCommand,
} from "@aws-sdk/lib-dynamodb";

// Table layout: one item per (book, user).
//   isbn   (partition key, string)
//   userId (sort key, string) - the Cognito user's `sub`
export const REVIEWS_TABLE = process.env.REVIEWS_TABLE ?? "PaperCriticReviews";

export const dynamo = new DynamoDBClient({
    region: process.env.AWS_REGION ?? "ca-central-1",
    // Set DYNAMODB_ENDPOINT=http://localhost:8000 to use DynamoDB Local.
    ...(process.env.DYNAMODB_ENDPOINT ? { endpoint: process.env.DYNAMODB_ENDPOINT } : {}),
});

const db = DynamoDBDocumentClient.from(dynamo);

export interface StoredReview {
    isbn: string;
    userId: string;
    author: string;
    rating: number;
    content: string;
    updatedAt: string;
}

export async function getReviews(isbn: string): Promise<StoredReview[]> {
    const items: StoredReview[] = [];
    let startKey: Record<string, unknown> | undefined;

    // Query returns at most 1 MB at a time, so keep paging until done.
    do {
        const result = await db.send(new QueryCommand({
            TableName: REVIEWS_TABLE,
            KeyConditionExpression: "isbn = :isbn",
            ExpressionAttributeValues: { ":isbn": isbn },
            ExclusiveStartKey: startKey,
        }));
        items.push(...((result.Items ?? []) as StoredReview[]));
        startKey = result.LastEvaluatedKey;
    } while (startKey);

    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

// Creates the user's review for this book, or replaces it if they already wrote one.
export async function putReview(review: StoredReview): Promise<void> {
    await db.send(new PutCommand({ TableName: REVIEWS_TABLE, Item: review }));
}

export async function deleteReview(isbn: string, userId: string): Promise<void> {
    await db.send(new DeleteCommand({ TableName: REVIEWS_TABLE, Key: { isbn, userId } }));
}
