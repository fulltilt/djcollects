import nodemailer, { type Transporter } from "nodemailer";
import { createUnsubscribeToken } from "@/lib/unsubscribe";

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST) return null;
  if (!transporter) {
    const port = Number(SMTP_PORT ?? 587);
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

type Mail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

export async function sendMail({ to, subject, text, html, replyTo }: Mail) {
  const t = getTransporter();
  const from = process.env.MAIL_FROM;
  if (!t || !from) {
    console.warn(`SMTP not configured; skipped email "${subject}"`);
    return;
  }
  const info = await t.sendMail({ from, to, subject, text, html, replyTo });
  console.log(`Sent email "${subject}" to ${to}: ${info.response}`);
}

export async function notifyNewSubscriber(
  email: string,
  source: string,
  welcomeNumber: number,
) {
  const to = process.env.NOTIFY_EMAIL;
  if (!to) {
    console.warn("NOTIFY_EMAIL not set; skipped signup notification");
    return;
  }
  await sendMail({
    to,
    replyTo: email,
    subject: `New signup: ${email}`,
    text: [
      "Someone joined the interest list.",
      "",
      `Email:  ${email}`,
      `Source: ${source}`,
      `Welcome number: #${welcomeNumber}`,
      `Time:   ${new Date().toISOString()}`,
    ].join("\n"),
  });
}

export async function sendWelcomeEmail(email: string, number: number) {
  const token = createUnsubscribeToken(email);
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const unsubscribeUrl = new URL(`/unsubscribe/${token}`, origin).toString();

  await sendMail({
    to: email,
    subject: "Welcome to the DJCollects list",
    text: [
      "Thanks for joining the DJCollects email list.",
      "",
      "YOUR DJCOLLECTS NUMBER",
      `\n        ${number}\n`,
      "",
      "We'll send occasional updates about Japanese Pokémon TCG releases, restocks, and news.",
      "",
      `Unsubscribe: ${unsubscribeUrl}`,
      "",
      "DJCollects",
    ].join("\n"),
    html: [
      '<div style="font-family:Arial,sans-serif;color:#1c1917;line-height:1.5;max-width:560px">',
      "<p>Thanks for joining the DJCollects email list.</p>",
      '<p style="margin:28px 0 4px;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#166534">Your DJCollects number</p>',
      `<p style="margin:0 0 28px;font-size:72px;line-height:1;font-weight:800;color:#111827">${number}</p>`,
      "<p>We'll send occasional updates about Japanese Pokémon TCG releases, restocks, and news.</p>",
      `<p style="margin-top:32px;font-size:13px;color:#57534e"><a href="${unsubscribeUrl.replaceAll("&", "&amp;")}">Unsubscribe from these emails</a></p>`,
      "<p>DJCollects</p>",
      "</div>",
    ].join(""),
  });
}
