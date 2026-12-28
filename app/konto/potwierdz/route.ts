import { redirect } from "next/navigation";
import { consumeToken, startSession } from "@/lib/auth";
import { db } from "@/lib/db";

/** Link z maila: potwierdza adres e-mail, podpina wczesniejsze zamowienia na ten adres i loguje. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = consumeToken(url.searchParams.get("token") ?? "", "verify");
  if (!userId) redirect("/konto/logowanie?link=wygasl");
  const d = db();
  d.prepare("UPDATE users SET verified_at = ? WHERE id = ? AND verified_at IS NULL").run(Date.now(), userId);
  const row = d.prepare("SELECT email FROM users WHERE id = ?").get(userId) as { email: string } | undefined;
  if (row) d.prepare("UPDATE orders SET user_id = ? WHERE email = ? AND user_id IS NULL").run(userId, row.email);
  if (row) await startSession(userId);
  redirect("/konto?potwierdzono=1");
}
