import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">
        TP Authentification
      </h1>

      <div className="flex gap-4">
        <Link
          href="/login"
          className="rounded bg-black px-4 py-2 text-white"
        >
          Se connecter
        </Link>

        <Link
          href="/register"
          className="rounded border px-4 py-2"
        >
          S'inscrire
        </Link>
      </div>
    </main>
  );
}