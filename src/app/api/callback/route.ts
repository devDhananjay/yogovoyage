import { NextResponse } from "next/server";
import { z } from "zod";
import { company, whatsappLink } from "@/data/company";
import { isValidIndianMobile } from "@/lib/enquiry";

const schema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim(),
  destination: z.string().trim().min(1),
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
    const message = [
      "New Call Back Request — Yogo Voyage",
      "",
      `Name: ${body.name}`,
      `Phone: ${phone}`,
      `Destination: ${body.destination}`,
    ].join("\n");

    const notifyEmail =
      process.env.ENQUIRY_NOTIFY_EMAIL?.trim() || company.email;
    const mailtoUrl = `mailto:${notifyEmail}?subject=${encodeURIComponent(
      `Call back request from ${body.name}`,
    )}&body=${encodeURIComponent(message)}`;

    return NextResponse.json({
      ok: true,
      whatsappUrl: whatsappLink(message),
      mailtoUrl,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
}
