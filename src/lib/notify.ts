import { company, whatsappLink } from "@/data/company";

export type NotifyPayload = {
  subject: string;
  message: string;
};

export type NotifyResult = {
  whatsappUrl: string;
  emailSent: boolean;
  whatsappApiSent: boolean;
  mailtoUrl: string;
};

function notifyEmail() {
  return process.env.ENQUIRY_NOTIFY_EMAIL?.trim() || company.email;
}

async function sendViaResend(subject: string, message: string) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return false;
  const from =
    process.env.RESEND_FROM?.trim() || "Yogo Voyage <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [notifyEmail()],
      subject,
      text: message,
    }),
  });
  return res.ok;
}

async function sendViaSmtp(subject: string, message: string) {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) return false;

  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM?.trim() || user,
    to: notifyEmail(),
    subject,
    text: message,
  });
  return true;
}

/** Optional WhatsApp Cloud API — silent notify to business number. */
async function sendViaWhatsAppCloud(message: string) {
  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const to = process.env.WHATSAPP_NOTIFY_TO?.trim() || company.whatsapp;
  if (!token || !phoneId || !to) return false;

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: to.replace(/\D/g, ""),
        type: "text",
        text: { body: message.slice(0, 4000) },
      }),
    },
  );
  return res.ok;
}

/**
 * Notify the team on Email + WhatsApp in one call.
 * Email: Resend or SMTP (server-side).
 * WhatsApp: Cloud API if configured; always returns wa.me URL for client open.
 */
export async function notifyTeam(
  payload: NotifyPayload,
): Promise<NotifyResult> {
  const whatsappUrl = whatsappLink(payload.message);
  const mailtoUrl = `mailto:${notifyEmail()}?subject=${encodeURIComponent(
    payload.subject,
  )}&body=${encodeURIComponent(payload.message)}`;

  let emailSent = false;
  let whatsappApiSent = false;

  try {
    emailSent = await sendViaResend(payload.subject, payload.message);
    if (!emailSent) {
      emailSent = await sendViaSmtp(payload.subject, payload.message);
    }
  } catch (err) {
    console.error("[notify] email failed", err);
  }

  try {
    whatsappApiSent = await sendViaWhatsAppCloud(payload.message);
  } catch (err) {
    console.error("[notify] whatsapp api failed", err);
  }

  return { whatsappUrl, emailSent, whatsappApiSent, mailtoUrl };
}
