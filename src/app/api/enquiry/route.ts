import { NextResponse } from "next/server";
import { z } from "zod";
import { company, whatsappLink } from "@/data/company";
import {
  buildEnquiryMessage,
  isValidEmail,
  isValidIndianMobile,
} from "@/lib/enquiry";

const schema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim(),
  email: z.string().trim().email().optional().or(z.literal("")),
  destination: z.string().trim().min(1),
  travelDate: z.string().trim().optional().default(""),
  travellers: z.union([z.string(), z.number()]).optional().default("2"),
  budget: z.string().trim().optional(),
  message: z.string().trim().optional(),
  packageName: z.string().trim().optional(),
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
    });

    const notifyEmail =
      process.env.ENQUIRY_NOTIFY_EMAIL?.trim() || company.email;
    const mailtoUrl = `mailto:${notifyEmail}?subject=${encodeURIComponent(
      `New enquiry from ${body.name}`,
    )}&body=${encodeURIComponent(text)}`;

    return NextResponse.json({
      ok: true,
      whatsappUrl: whatsappLink(text),
      mailtoUrl,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid enquiry details." },
      { status: 400 },
    );
  }
}
