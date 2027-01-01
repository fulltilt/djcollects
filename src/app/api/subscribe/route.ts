import { after } from "next/server";
import { randomInt } from "node:crypto";
import { notifyNewSubscriber, sendWelcomeEmail } from "@/lib/mailer";
import { addSubscriber, normalizeEmail } from "@/lib/subscribers";

const SOURCES = new Set(["popup", "footer", "home"]);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body)
    return Response.json({ error: "Invalid request." }, { status: 400 });

  // Honeypot filled in: pretend success so bots don't retry.
  if (typeof body.company === "string" && body.company.length > 0) {
    return Response.json({ ok: true });
  }

  const email = normalizeEmail(body.email);
  if (!email)
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );

  const source =
    typeof body.source === "string" && SOURCES.has(body.source)
      ? body.source
      : "unknown";

  try {
    const welcomeNumber = randomInt(0, 257);
    const { created } = addSubscriber(email, source, welcomeNumber);
    if (created) {
      after(async () => {
        const results = await Promise.allSettled([
          notifyNewSubscriber(email, source, welcomeNumber),
          sendWelcomeEmail(email, welcomeNumber),
        ]);
        for (const result of results) {
          if (result.status === "rejected") {
            console.error("Failed to send signup email", result.reason);
          }
        }
      });
    }
  } catch (err) {
    console.error("Failed to save subscriber", err);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }

  // Same response for new and existing emails to avoid leaking who is subscribed.
  return Response.json({ ok: true });
}
