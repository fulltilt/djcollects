import { createHmac, timingSafeEqual } from "node:crypto";
import { normalizeEmail } from "@/lib/subscribers";

function getSecret() {
  const secret = process.env.UNSUBSCRIBE_SECRET || process.env.ADMIN_TOKEN;
  if (!secret)
    throw new Error("UNSUBSCRIBE_SECRET or ADMIN_TOKEN must be configured");
  return secret;
}

function sign(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function createUnsubscribeToken(email: string) {
  const payload = Buffer.from(email, "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyUnsubscribeToken(token: unknown): string | null {
  if (typeof token !== "string") return null;
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length) return null;

  let expected: string;
  try {
    expected = sign(payload);
  } catch {
    return null;
  }
  const actualBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);
  if (
    actualBytes.length !== expectedBytes.length ||
    !timingSafeEqual(actualBytes, expectedBytes)
  ) {
    return null;
  }

  try {
    const email = Buffer.from(payload, "base64url").toString("utf8");
    return normalizeEmail(email) === email ? email : null;
  } catch {
    return null;
  }
}
