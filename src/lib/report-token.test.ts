import { afterEach, describe, expect, setSystemTime, test } from "bun:test";
import { createHmac } from "node:crypto";
import {
  signPendingReport,
  signReporterToken,
  verifyPendingReport,
  verifyReporterToken,
} from "./report-token";

const SECRET = "test-secret";
const REPORT = { owner: "gioxx", repo: "MarvellousSuspender", issueNumber: 42 };
const PENDING = {
  email: "reporter@example.com",
  title: "A title",
  body: "A long enough body",
  type: "bug",
  owner: "gioxx",
  repo: "MarvellousSuspender",
  locale: "en",
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Sign any payload the way the module does, to build tokens it no longer issues. */
function sign(payload: unknown): string {
  const json = JSON.stringify(payload);
  const signature = createHmac("sha256", SECRET).update(json).digest("base64url");
  return `${Buffer.from(json).toString("base64url")}.${signature}`;
}

afterEach(() => {
  setSystemTime();
});

describe("reporter token", () => {
  test("still works years later", () => {
    const token = signReporterToken(REPORT, SECRET);
    setSystemTime(new Date(Date.now() + 3 * 365 * DAY_MS));
    expect(verifyReporterToken(token, SECRET)).toMatchObject(REPORT);
  });

  test("accepts links sent when they had a 30-day expiry", () => {
    const token = sign({ ...REPORT, exp: Math.floor(Date.now() / 1000) - 60 });
    expect(verifyReporterToken(token, SECRET)).toMatchObject(REPORT);
  });

  test("rejects a wrong secret, a changed payload and malformed input", () => {
    const token = signReporterToken(REPORT, SECRET);
    const other = Buffer.from(JSON.stringify({ ...REPORT, issueNumber: 43 })).toString("base64url");
    expect(verifyReporterToken(token, "other-secret")).toBeNull();
    expect(verifyReporterToken(`${other}.${token.split(".")[1]}`, SECRET)).toBeNull();
    expect(verifyReporterToken("", SECRET)).toBeNull();
    expect(verifyReporterToken("a.b.c", SECRET)).toBeNull();
  });

  test("rejects a pending report token", () => {
    expect(verifyReporterToken(signPendingReport(PENDING, SECRET), SECRET)).toBeNull();
  });
});

describe("pending report token", () => {
  test("expires after one hour", () => {
    const token = signPendingReport(PENDING, SECRET);
    expect(verifyPendingReport(token, SECRET)).toMatchObject(PENDING);
    setSystemTime(new Date(Date.now() + 61 * 60 * 1000));
    expect(verifyPendingReport(token, SECRET)).toBeNull();
  });

  test("rejects a reporter token", () => {
    expect(verifyPendingReport(signReporterToken(REPORT, SECRET), SECRET)).toBeNull();
  });
});
