import { cookies } from "next/headers";
import crypto from "crypto";

const SECRET = process.env.AUTH_SECRET || "sto-control-secret-key-2026";
const COOKIE_NAME = "sto_session";

export type SessionUser = {
    id: string;
    fullName: string;
    phone: string;
    role: "ADMIN" | "ADVISOR" | "MECHANIC" | "CLIENT";
    customerId?: string | null;
};

export function hashPassword(password: string): string {
    return crypto.createHmac("sha256", SECRET).update(password).digest("hex");
}

function sign(payload: string): string {
    return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export async function createSession(user: SessionUser) {
    const encoded = Buffer.from(JSON.stringify(user)).toString("base64url");
    const signature = sign(encoded);
    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, `${encoded}.${signature}`, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 дней
    });
}

export async function getSession(): Promise<SessionUser | null> {
    const cookieStore = await cookies();
    const raw = cookieStore.get(COOKIE_NAME)?.value;
    if (!raw) return null;

    const [encoded, signature] = raw.split(".");
    if (!encoded || !signature || sign(encoded) !== signature) return null;

    try {
        return JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8"));
    } catch {
        return null;
    }
}

export async function destroySession() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}
