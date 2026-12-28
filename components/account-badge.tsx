import Link from "next/link";
import { Check, UserRound } from "lucide-react";
import { currentUser } from "@/lib/auth";

const initialsOf = (name: string, email: string) =>
  (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("") || email[0]
  ).toUpperCase();

/** Przycisk konta w naglowku: ludzik, a po zalogowaniu takze inicjaly ze znaczkiem "zalogowano". */
export function AccountLink({ user }: { user: { name: string; email: string } | null }) {
  if (!user)
    return (
      <Link href="/konto/logowanie" className="grid h-11 w-11 place-items-center rounded-full bg-white/70 text-navy ring-1 ring-navy/10 transition hover:bg-white hover:text-blue" aria-label="Zaloguj się" title="Zaloguj się">
        <UserRound className="h-5 w-5" />
      </Link>
    );
  return (
    <Link
      href="/konto"
      className="flex h-11 items-center gap-1.5 rounded-full bg-white/70 pr-1.5 pl-3 text-navy ring-1 ring-navy/10 transition hover:bg-white hover:text-blue"
      aria-label={`Moje konto – zalogowano jako ${user.name}`}
      title={`Zalogowano jako ${user.name}`}
    >
      <UserRound className="h-5 w-5" />
      <span className="relative grid h-8 w-8 place-items-center rounded-full bg-[#43728E] text-xs font-bold tracking-wide text-cream-50">
        {initialsOf(user.name, user.email)}
        <span className="absolute -right-0.5 -bottom-0.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-navy text-cream-50 ring-2 ring-cream-50" aria-hidden>
          <Check className="h-2.5 w-2.5" strokeWidth={4} />
        </span>
      </span>
    </Link>
  );
}

export async function AccountBadge() {
  const u = await currentUser();
  return <AccountLink user={u ? { name: u.name, email: u.email } : null} />;
}
