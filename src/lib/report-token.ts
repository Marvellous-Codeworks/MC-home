import { createHmac, timingSafeEqual } from "node:crypto";

export interface PendingReport {
  email: string;
  title: string;
  body: string;
  type: "bug" | "feature";
  owner: string;
  repo: string;
  locale: "en" | "it";
  exp: number;
}

export interface ReporterToken {
  owner: string;
  repo: string;
  issueNumber: number;
}

const PENDING_TTL_SECONDS = 60 * 60;

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: object, secret: string): string {
  const json = JSON.stringify(payload);
  const signature = createHmac("sha256", secret).update(json).digest();
  return `${toBase64Url(json)}.${toBase64Url(signature)}`;
}

/** The payload if the signature is valid, whatever its age. */
function verify<T>(token: string, secret: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadPart, signaturePart] = parts;

  let json: string;
  try {
    json = Buffer.from(payloadPart, "base64url").toString("utf8");
  } catch {
    return null;
  }

  const expectedSignature = createHmac("sha256", secret).update(json).digest();
  let actualSignature: Buffer;
  try {
    actualSignature = Buffer.from(signaturePart, "base64url");
  } catch {
    return null;
  }
  if (
    actualSignature.length !== expectedSignature.length ||
    !timingSafeEqual(actualSignature, expectedSignature)
  ) {
    return null;
  }

  try {
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function signPendingReport(payload: Omit<PendingReport, "exp">, secret: string): string {
  const exp = Math.floor(Date.now() / 1000) + PENDING_TTL_SECONDS;
  return sign({ ...payload, exp }, secret);
}

export function verifyPendingReport(token: string, secret: string): PendingReport | null {
  const payload = verify<PendingReport>(token, secret);
  if (typeof payload?.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  return payload;
}

// No expiry: the email tells reporters to keep this link, and an issue can stay
// open for months. It only gives access to its own report, and comments close
// 15 days after the issue does. Links sent before this change carry an `exp`,
// which is ignored.
export function signReporterToken(payload: ReporterToken, secret: string): string {
  return sign(payload, secret);
}

export function verifyReporterToken(token: string, secret: string): ReporterToken | null {
  const payload = verify<ReporterToken>(token, secret);
  // Pending report tokens share the secret but have no issue number.
  return typeof payload?.issueNumber === "number" ? payload : null;
}
