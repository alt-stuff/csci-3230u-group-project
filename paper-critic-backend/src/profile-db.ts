import { DynamoDBDocumentClient, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { dynamo } from "./review-db.js";

// Table layout: one item per user.
//   username (partition key, string) - the Cognito username
export const PROFILES_TABLE = process.env.PROFILES_TABLE ?? "PaperCriticProfiles";

const db = DynamoDBDocumentClient.from(dynamo);

export const TEXT_FIELDS = ["displayName", "description", "favouriteGenres", "wantToGetInto"] as const;
export const SHELF_FIELDS = ["favorites", "currentlyReading", "completed", "wantToRead"] as const;

export type TextField = (typeof TEXT_FIELDS)[number];
export type ShelfField = (typeof SHELF_FIELDS)[number];

export type Profile = { username: string; updatedAt?: string } &
    Partial<Record<TextField, string>> &
    Partial<Record<ShelfField, string[]>>;

export type ProfileChanges = Partial<Record<TextField, string>> & Partial<Record<ShelfField, string[]>>;

export async function getProfile(username: string): Promise<Profile | null> {
    const result = await db.send(new GetCommand({ TableName: PROFILES_TABLE, Key: { username } }));
    return (result.Item as Profile | undefined) ?? null;
}

// Sets only the fields given, creating the profile if needed. Returns the full profile.
export async function updateProfile(username: string, changes: ProfileChanges): Promise<Profile> {
    const entries = Object.entries({ ...changes, updatedAt: new Date().toISOString() });
    const result = await db.send(new UpdateCommand({
        TableName: PROFILES_TABLE,
        Key: { username },
        UpdateExpression: "SET " + entries.map((_, i) => `#f${i} = :v${i}`).join(", "),
        ExpressionAttributeNames: Object.fromEntries(entries.map(([name], i) => [`#f${i}`, name])),
        ExpressionAttributeValues: Object.fromEntries(entries.map(([, value], i) => [`:v${i}`, value])),
        ReturnValues: "ALL_NEW",
    }));
    return result.Attributes as Profile;
}
