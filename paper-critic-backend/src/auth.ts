import { CognitoJwtVerifier } from "aws-jwt-verify";
import type { NextFunction, Request, Response } from "express";

export interface AuthedUser {
    id: string;
    username: string;
}

let verifier: ReturnType<typeof createVerifier> | null = null;

function createVerifier(userPoolId: string, clientId: string) {
    return CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: "access" });
}

// Created on first use so the server still starts (for book routes) when
// the Cognito settings are missing from .env.
function getVerifier() {
    const userPoolId = process.env.COGNITO_USER_POOL_ID;
    const clientId = process.env.COGNITO_CLIENT_ID;
    if (!userPoolId || !clientId) return null;
    verifier ??= createVerifier(userPoolId, clientId);
    return verifier;
}

// Express middleware: needs "Authorization: Bearer <Cognito access token>".
// On success the user is in res.locals.user.
export async function requireUser(req: Request, res: Response, next: NextFunction) {
    const v = getVerifier();
    if (!v) {
        console.error("COGNITO_USER_POOL_ID and COGNITO_CLIENT_ID must be set in .env");
        res.status(500).json({ error: "Sign-in is not configured on the server" });
        return;
    }

    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) {
        res.status(401).json({ error: "You must be logged in" });
        return;
    }

    try {
        const payload = await v.verify(token);
        const user: AuthedUser = { id: payload.sub, username: String(payload.username) };
        res.locals.user = user;
        next();
    } catch (error) {
        console.warn("Rejected access token:", error instanceof Error ? error.message : error);
        res.status(401).json({ error: "Your session has expired, please log in again" });
    }
}
