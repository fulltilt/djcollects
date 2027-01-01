import { getDb } from "@/lib/db";

export type Subscriber = {
  email: string;
  source: string;
  createdAt: string;
  welcomeNumber: number | null;
};

export function listSubscribers(): Subscriber[] {
  return getDb()
    .prepare(
      "SELECT email, source, created_at AS createdAt, welcome_number AS welcomeNumber FROM subscribers ORDER BY id",
    )
    .all() as Subscriber[];
}

export function addSubscriber(
  email: string,
  source: string,
  welcomeNumber: number | null = null,
) {
  const result = getDb()
    .prepare(
      "INSERT OR IGNORE INTO subscribers (email, source, welcome_number) VALUES (?, ?, ?)",
    )
    .run(email, source, welcomeNumber);
  return { created: result.changes > 0 };
}

export function updateSubscriberEmail(currentEmail: string, newEmail: string) {
  const db = getDb();
  const exists = db
    .prepare("SELECT 1 FROM subscribers WHERE email = ?")
    .get(currentEmail);
  if (!exists) return "missing" as const;

  const duplicate = db
    .prepare("SELECT 1 FROM subscribers WHERE email = ? AND email != ?")
    .get(newEmail, currentEmail);
  if (duplicate) return "duplicate" as const;

  db.prepare("UPDATE subscribers SET email = ? WHERE email = ?").run(
    newEmail,
    currentEmail,
  );
  return "updated" as const;
}

export function removeSubscriber(email: string) {
  return (
    getDb().prepare("DELETE FROM subscribers WHERE email = ?").run(email)
      .changes > 0
  );
}

export function normalizeEmail(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const email = input.trim().toLowerCase();
  if (email.length > 254 || /\s/.test(email)) return null;
  const parts = email.split("@");
  if (parts.length !== 2) return null;
  const [local, domain] = parts;
  const dot = domain.lastIndexOf(".");
  return local && dot > 0 && dot < domain.length - 1 ? email : null;
}
