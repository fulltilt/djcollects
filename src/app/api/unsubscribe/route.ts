import { removeSubscriber } from "@/lib/subscribers";
import { verifyUnsubscribeToken } from "@/lib/unsubscribe";

function resultPage(title: string, message: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><body style="font-family:Arial,sans-serif;max-width:560px;margin:64px auto;padding:0 20px;color:#1c1917"><p style="font-size:13px;font-weight:700;letter-spacing:2px;color:#166534">DJCOLLECTS</p><h1>${title}</h1><p>${message}</p></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      },
    },
  );
}

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const email = verifyUnsubscribeToken(form?.get("token"));
  if (!email) {
    return resultPage(
      "Unsubscribe link invalid",
      "This link is invalid. No email address was removed.",
      400,
    );
  }

  removeSubscriber(email);
  return resultPage(
    "You are unsubscribed",
    "This email address has been removed from the DJCollects email list.",
  );
}
