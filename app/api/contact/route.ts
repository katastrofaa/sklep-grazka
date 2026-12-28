import { run } from "@/lib/db";
import { z } from "zod";

const Body = z.object({
  name: z.string().trim().min(3, "Podaj imię i nazwisko").max(80),
  email: z.email("Podaj poprawny e-mail").max(120),
  phone: z.string().trim().max(20).optional(),
  message: z.string().trim().min(10, "Napisz kilka słów więcej").max(3000),
  consent: z.literal(true, "Zaznacz zgodę na przetwarzanie danych"),
  /** Pułapka na boty: prawdziwi ludzie zostawiają puste. */
  website: z.string().max(0).optional(),
});

/** Wiadomosc z formularza zapisuje sie w bazie (tabela messages). */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Sprawdź formularz." }, { status: 400 });
  const { website: _bot, ...msg } = parsed.data;
  await run("INSERT INTO messages (at, data) VALUES (?, ?)", [new Date().toISOString(), JSON.stringify(msg)]);
  return Response.json({ ok: true });
}
