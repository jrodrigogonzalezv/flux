import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
      <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900/80 p-8 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">404</p>
        <h1 className="mt-4 text-3xl font-semibold">Pagina no encontrada</h1>
        <p className="mt-4 text-slate-300">
          La ruta que buscabas no existe o todavia no fue implementada.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-2xl bg-cyan-400 px-5 py-3 font-medium text-slate-950 transition hover:bg-cyan-300"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
