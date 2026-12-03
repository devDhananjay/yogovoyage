
export function todayISODate(): string {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function isValidIndianMobile(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.replace(/\s+/g, ""));
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function buildEnquiryMessage(parts: {
  name: string;
  phone: string;
  email?: string;
  destination: string;
  travelDate: string;
  travellers: string | number;
  budget?: string;
  message?: string;
  packageName?: string;
  hotelName?: string;
}): string {
  const lines = [
    "Hi Yogo Voyage! I would like to send an enquiry.",
    "",
    `Name: ${parts.name.trim()}`,
    `Phone: ${parts.phone.replace(/\s+/g, "")}`,
  ];

  if (parts.email?.trim()) {
    lines.push(`Email: ${parts.email.trim()}`);
  }
  if (parts.packageName?.trim()) {
    lines.push(`Package: ${parts.packageName.trim()}`);
  }

  if (parts.hotelName?.trim()) {
    lines.push(`Hotel preference: ${parts.hotelName.trim()}`);
  }

  lines.push(
    `Destination: ${parts.destination}`,
    `Travel date: ${parts.travelDate}`,
    `Travellers: ${parts.travellers}`,
  );

  if (parts.budget?.trim()) {
    lines.push(`Budget: ${parts.budget.trim()}`);
  }
  if (parts.message?.trim()) {
    lines.push("", `Message: ${parts.message.trim()}`);
  }

  return lines.join("\n");
}

export type EnquiryDelivery = {
  ok?: boolean;
  error?: string;
  emailSent?: boolean;
  whatsappApiSent?: boolean;
  whatsappUrl?: string;
  mailtoUrl?: string;
};
