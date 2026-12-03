import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildEnquiryMessage,
  isValidEmail,
  isValidIndianMobile,
  todayISODate,
} from "@/lib/enquiry";
import { notifyTeam } from "@/lib/notify";

const schema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim(),
  email: z.string().trim().email().optional().or(z.literal("")),
  destination: z.string().trim().min(1),
  travelDate: z.union([z.iso.date(), z.literal("")]).optional().default(""),
  travellers: z.union([z.string(), z.number()]).transform(Number).pipe(z.number().int().min(1).max(50)).optional().default(2),
  budget: z.string().trim().optional(),
  message: z.string().trim().optional(),
  packageName: z.string().trim().optional(),
  hotelName: z.string().trim().max(200).optional(),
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
    if (body.email && !isValidEmail(body.email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    if (body.travelDate && body.travelDate < todayISODate()) {
      return NextResponse.json({ ok: false, error: "Travel date cannot be in the past." }, { status: 400 });
    }

    const text = buildEnquiryMessage({
      name: body.name,
      phone: body.phone,
      email: body.email || undefined,
      destination: body.destination,
      travelDate: body.travelDate || "Flexible",
      travellers: body.travellers,
      budget: body.budget,
      message: body.message,
      packageName: body.packageName,
      hotelName: body.hotelName,
    });

    const notify = await notifyTeam({
      subject: `New enquiry from ${body.name}`,
      message: text,
      fromName: body.name,
      fromEmail: body.email || undefined,
    });

    return NextResponse.json({
      ok: true,
      whatsappUrl: notify.whatsappUrl,
      mailtoUrl: notify.emailSent ? undefined : notify.mailtoUrl,
      emailSent: notify.emailSent,
      whatsappApiSent: notify.whatsappApiSent,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid enquiry details." },
      { status: 400 },
    );
  }
}
