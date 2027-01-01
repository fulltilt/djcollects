import { isAdminRequest } from "@/lib/admin";
import {
  addSubscriber,
  listSubscribers,
  normalizeEmail,
  removeSubscriber,
  updateSubscriberEmail,
} from "@/lib/subscribers";

const noStore = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return Response.json(listSubscribers(), { headers: noStore });
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
  } | null;
  const email = normalizeEmail(body?.email);
  if (!email) {
    return Response.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }
  if (!addSubscriber(email, "admin").created) {
    return Response.json(
      { error: "That email is already on the list." },
      { status: 409 },
    );
  }
  return Response.json(listSubscribers(), { headers: noStore });
}

export async function PUT(request: Request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as {
    currentEmail?: unknown;
    email?: unknown;
  } | null;
  const currentEmail = normalizeEmail(body?.currentEmail);
  const email = normalizeEmail(body?.email);
  if (!currentEmail || !email) {
    return Response.json(
      { error: "Enter valid current and replacement email addresses." },
      { status: 400 },
    );
  }

  const result = updateSubscriberEmail(currentEmail, email);
  if (result === "missing") {
    return Response.json({ error: "Subscriber not found." }, { status: 404 });
  }
  if (result === "duplicate") {
    return Response.json(
      { error: "That email is already on the list." },
      { status: 409 },
    );
  }
  return Response.json(listSubscribers(), { headers: noStore });
}

export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
  } | null;
  const email = normalizeEmail(body?.email);
  if (!email) {
    return Response.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }
  if (!removeSubscriber(email)) {
    return Response.json({ error: "Subscriber not found." }, { status: 404 });
  }
  return Response.json(listSubscribers(), { headers: noStore });
}
