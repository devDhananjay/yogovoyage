import { prisma } from "@/lib/db";
import { unsubscribeAccount } from "@/lib/package-email.server";

function page(title: string, content: string, status = 200) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Yogo Voyage</title></head>
<body style="margin:0;background:#edf2f8;font:16px/1.5 system-ui,sans-serif;color:#102749;">
<main style="box-sizing:border-box;max-width:36rem;margin:4rem auto;padding:2rem;background:#fff;border:1px solid #dbe4f0;border-radius:16px;">
<h1>${title}</h1>${content}<p><a href="https://yogovoyage.com">Return to Yogo Voyage</a></p></main></body></html>`, {
    status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const user = await unsubscribeAccount(token);
  if (!user) return page("Link unavailable", "<p>You can update package email preferences in My Account.</p>", 400);
  // Verified tokens only contain the account ID and a URL-safe signature.
  return page("Package email preferences", `<p>Stop receiving new holiday package emails from Yogo Voyage.</p>
<form method="post"><input type="hidden" name="token" value="${encodeURIComponent(token)}"><button style="border:0;border-radius:10px;background:#102749;color:white;padding:12px 18px;" type="submit">Unsubscribe</button></form>`);
}

export async function POST(request: Request) {
  const queryToken = new URL(request.url).searchParams.get("token");
  const form = await request.formData().catch(() => null);
  const formToken = form?.get("token");
  const account = await unsubscribeAccount(queryToken ?? (typeof formToken === "string" ? formToken : ""));
  if (!account) return page("Link unavailable", "<p>You can update package email preferences in My Account.</p>", 400);
  await prisma.user.updateMany({ where: { ...account, packageEmailOptIn: true }, data: { packageEmailOptIn: false } });
  if (form?.get("List-Unsubscribe") === "One-Click") return new Response(null, { status: 204 });
  return page("Unsubscribed", "<p>Package email updates are turned off for your account.</p>");
}
