import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="font-display text-8xl font-black text-blue">404</p>
        <h1 className="h-display mt-2 text-4xl text-navy">Tej strony nie ma na półce</h1>
        <p className="mt-2 text-muted">Może została przeniesiona. Zajrzyj do sklepu.</p>
        <Link href="/" className="btn-primary mt-6">Wróć do sklepu</Link>
      </div>
    </div>
  );
}
