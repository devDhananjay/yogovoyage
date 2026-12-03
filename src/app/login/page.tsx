import { redirect } from "next/navigation";
import AccountEntry from "@/components/AccountEntry";
import { getCurrentUser } from "@/lib/auth";
import { getAuthRedirect } from "@/lib/auth-navigation";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const next = typeof params.next === "string" ? params.next : undefined;

  if (user) redirect(getAuthRedirect(next, user.role));

  return (
    <AccountEntry>
      <LoginForm next={next} />
    </AccountEntry>
  );
}
