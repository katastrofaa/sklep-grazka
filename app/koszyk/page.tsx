import { redirect } from "next/navigation";

/** Koszyk jest wysuwanym panelem; stary adres prowadzi do zamowienia. */
export default function CartPage() {
  redirect("/zamowienie");
}
