import { readFile } from "node:fs/promises";
import path from "node:path";
import { getUploadDir, uploadExtensions } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const extension = /^[0-9]+-[a-f0-9]{12}\.(jpg|png|webp|gif)$/.exec(name)?.[1];
  const contentType = Object.entries(uploadExtensions).find(
    ([, value]) => value === extension,
  )?.[0];

  if (!contentType) return imageNotFound();

  try {
    const image = await readFile(path.join(getUploadDir(), name));
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(image.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return imageNotFound();
    console.error("Uploaded image could not be read", error);
    return new Response(null, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

function imageNotFound() {
  return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
}
