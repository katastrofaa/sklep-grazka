import { redirect } from "next/navigation";
import { consumeToken, startSession } from "@/lib/auth";
import { get, run } from "@/lib/db";

/** Link z maila: potwierdza adres e-mail, podpina wczesniejsze zamowienia na ten adres i loguje. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = await consumeToken(url.searchParams.get("token") ?? "", "verify");
  if (!userId) redirect("/konto/logowanie?link=wygasl");
  await run("UPDATE users SET verified_at = ? WHERE id = ? AND verified_at IS NULL", [Date.now(), userId]);
  await run("DELETE FROM tokens WHERE user_id = ? AND kind = ?", [userId, "verify"]);
  const row = await get<{ email: string }>("SELECT email FROM users WHERE id = ?", [userId]);
  if (row) await run("UPDATE orders SET user_id = ? WHERE email = ? AND user_id IS NULL", [userId, row.email]);
  if (row) await startSession(userId);
  redirect("/konto?potwierdzono=1");
}
