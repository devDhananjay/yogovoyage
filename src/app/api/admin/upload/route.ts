import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getUploadDir, uploadExtensions } from "@/lib/uploads";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid upload. Try a smaller image (max 5MB)." },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file selected" }, { status: 400 });
  }

  const ext = Object.hasOwn(uploadExtensions, file.type)
    ? uploadExtensions[file.type as keyof typeof uploadExtensions]
    : undefined;
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WEBP, or GIF allowed" },
      { status: 400 },
    );
  }

  if (file.size <= 0) {
    return NextResponse.json({ error: "Empty file" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image too large. Max 5MB per file." },
      { status: 400 },
    );
  }

  try {
    const dir = getUploadDir();
    const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), buffer, { flag: "wx" });

    return NextResponse.json({ url: `/uploads/${name}` });
  } catch (error) {
    console.error("Image upload could not be stored", error);
    return NextResponse.json(
      { error: "The image could not be saved. Please try again." },
      { status: 500 },
    );
  }
}
