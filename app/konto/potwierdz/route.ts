import { consumeToken } from "@/lib/auth";
import { db } from "@/lib/db";

/** Link z maila: potwierdza adres e-mail i podpina wczesniejsze zamowienia na ten adres. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = consumeToken(url.searchParams.get("token") ?? "", "verify");
  if (!userId) return Response.redirect(new URL("/konto?link=wygasl", url), 303);
  const d = db();
  d.prepare("UPDATE users SET verified_at = ? WHERE id = ? AND verified_at IS NULL").run(Date.now(), userId);
  const row = d.prepare("SELECT email FROM users WHERE id = ?").get(userId) as { email: string } | undefined;
  if (row) d.prepare("UPDATE orders SET user_id = ? WHERE email = ? AND user_id IS NULL").run(userId, row.email);
  return Response.redirect(new URL("/konto?potwierdzono=1", url), 303);
}
