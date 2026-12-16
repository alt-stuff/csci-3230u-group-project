import { fetchAuthSession } from "aws-amplify/auth";

// Authorization header for backend routes that need the signed-in user.
export async function authHeader(): Promise<Record<string, string>> {
    const { tokens } = await fetchAuthSession();
    const token = tokens?.accessToken?.toString();
    if (!token) throw new Error("You must be logged in.");
    return { Authorization: `Bearer ${token}` };
}

// The backend's { error } message, or a fallback.
export async function errorMessage(response: Response, fallback: string): Promise<string> {
    const data = await response.json().catch(() => null);
    return typeof data?.error === "string" ? data.error : fallback;
}
