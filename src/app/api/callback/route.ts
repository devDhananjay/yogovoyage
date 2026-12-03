import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidIndianMobile } from "@/lib/enquiry";
import { notifyTeam } from "@/lib/notify";

const schema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim(),
  destination: z.string().trim().min(1),
  source: z.enum(["callback", "guest-access"]).default("callback"),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    if (!isValidIndianMobile(body.phone)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 },
      );
    }

    const phone = body.phone.replace(/\s+/g, "");
    const guestAccess = body.source === "guest-access";
    const message = [
      guestAccess ? "New Guest Access Request — Yogo Voyage" : "New Call Back Request — Yogo Voyage",
      "",
      `Name: ${body.name}`,
      `Phone: ${phone}`,
      `Destination: ${body.destination}`,
    ].join("\n");

    const notify = await notifyTeam({
      subject: guestAccess ? `Guest access request from ${body.name}` : `Call back request from ${body.name}`,
      message,
      fromName: body.name,
      fromEmail: `${phone}@guest.yogovoyage.com`,
    }, { sendWhatsApp: guestAccess });

    return NextResponse.json({
      ok: true,
      whatsappUrl: notify.whatsappUrl,
      mailtoUrl: guestAccess && !notify.emailSent ? notify.mailtoUrl : undefined,
      emailSent: notify.emailSent,
      whatsappApiSent: notify.whatsappApiSent,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
}
