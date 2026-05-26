import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function getProviderLabel(providerId?: string | null) {
  switch (providerId) {
    case "google.com":
      return "Google";
    case "password":
      return "Email";
    default:
      return "Firebase";
  }
}

export function HomePage() {
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const providerLabel = getProviderLabel(user?.providerData?.[0]?.providerId);
  const memberSince = user?.metadata.creationTime
    ? formatDate(new Date(user.metadata.creationTime))
    : "-";
  const lastAccess = user?.metadata.lastSignInTime
    ? formatDate(new Date(user.metadata.lastSignInTime))
    : "-";

  const handleLogout = async () => {
    setSigningOut(true);

    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f3f6fb] px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 rounded-[2rem] bg-white px-6 py-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)] sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-[0.28em] text-slate-500">
                flux
              </span>
              <h1 className="mt-4 text-3xl font-semibold text-slate-800">
                Dashboard basico
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                Tu sesion ya esta activa. Esta pantalla puede ser la base para tu panel principal,
                resumiendo estado, cuenta y acciones rapidas.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              {signingOut ? "Cerrando sesion..." : "Cerrar sesion"}
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-3xl bg-slate-50 px-5 py-5">
              <p className="text-sm text-slate-400">Usuario</p>
              <p className="mt-3 text-lg font-semibold text-slate-800">
                {user?.displayName || "Sin nombre en perfil"}
              </p>
            </article>
            <article className="rounded-3xl bg-slate-50 px-5 py-5">
              <p className="text-sm text-slate-400">Proveedor</p>
              <p className="mt-3 text-lg font-semibold text-slate-800">{providerLabel}</p>
            </article>
            <article className="rounded-3xl bg-slate-50 px-5 py-5">
              <p className="text-sm text-slate-400">Ultimo acceso</p>
              <p className="mt-3 text-lg font-semibold text-slate-800">{lastAccess}</p>
            </article>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
          <section className="space-y-6">
            <article className="rounded-[2rem] bg-white px-6 py-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)] sm:px-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm text-slate-400">Resumen</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-800">
                    Bienvenido, {user?.displayName || user?.email || "usuario"}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                    Ya tienes autenticacion funcionando con Firebase. Este espacio puede crecer con
                    analytics, tareas, clientes, contenido o cualquier modulo que necesite tu
                    producto.
                  </p>
                </div>

                <div className="rounded-3xl bg-[#eef4ff] px-5 py-4 text-right">
                  <p className="text-sm text-slate-500">Estado de la sesion</p>
                  <p className="mt-2 text-lg font-semibold text-slate-800">Activa</p>
                </div>
              </div>
            </article>

            <section className="grid gap-4 sm:grid-cols-3">
              <article className="rounded-3xl bg-white px-5 py-5 shadow-[0_20px_50px_rgba(15,23,42,0.06)]">
                <p className="text-sm text-slate-400">Cuenta creada</p>
                <p className="mt-3 text-base font-semibold text-slate-800">{memberSince}</p>
              </article>
              <article className="rounded-3xl bg-white px-5 py-5 shadow-[0_20px_50px_rgba(15,23,42,0.06)]">
                <p className="text-sm text-slate-400">Correo principal</p>
                <p className="mt-3 break-all text-base font-semibold text-slate-800">
                  {user?.email || "-"}
                </p>
              </article>
              <article className="rounded-3xl bg-white px-5 py-5 shadow-[0_20px_50px_rgba(15,23,42,0.06)]">
                <p className="text-sm text-slate-400">UID</p>
                <p className="mt-3 break-all text-base font-semibold text-slate-800">
                  {user?.uid || "-"}
                </p>
              </article>
            </section>

            <article className="rounded-[2rem] bg-white px-6 py-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)] sm:px-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Accesos rapidos</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-800">
                    Siguientes pasos del proyecto
                  </h2>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <button
                  type="button"
                  className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-5 text-left transition hover:border-slate-300 hover:bg-white"
                >
                  <p className="text-sm font-medium text-slate-700">Perfil</p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Completa datos del usuario y preferencias.
                  </p>
                </button>
                <button
                  type="button"
                  className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-5 text-left transition hover:border-slate-300 hover:bg-white"
                >
                  <p className="text-sm font-medium text-slate-700">Contenido</p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Agrega modulos, vistas y datos reales del negocio.
                  </p>
                </button>
                <button
                  type="button"
                  className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-5 text-left transition hover:border-slate-300 hover:bg-white"
                >
                  <p className="text-sm font-medium text-slate-700">Seguridad</p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Ajusta reglas, roles y dominios autorizados.
                  </p>
                </button>
              </div>
            </article>
          </section>

          <aside className="space-y-6">
            <article className="rounded-[2rem] bg-white px-6 py-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
              <p className="text-sm text-slate-400">Cuenta</p>
              <div className="mt-4 rounded-3xl bg-slate-50 px-5 py-5">
                <p className="text-lg font-semibold text-slate-800">
                  {user?.displayName || "Usuario autenticado"}
                </p>
                <p className="mt-2 break-all text-sm text-slate-400">{user?.email || "-"}</p>
              </div>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Proveedor</dt>
                  <dd className="font-medium text-slate-700">{providerLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Registro</dt>
                  <dd className="font-medium text-slate-700">{memberSince}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Estado</dt>
                  <dd className="font-medium text-emerald-600">Conectado</dd>
                </div>
              </dl>
            </article>

            <article className="rounded-[2rem] bg-white px-6 py-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
              <p className="text-sm text-slate-400">Actividad reciente</p>
              <ul className="mt-5 space-y-4">
                <li className="rounded-3xl bg-slate-50 px-5 py-4">
                  <p className="text-sm font-medium text-slate-700">Autenticacion activa</p>
                  <p className="mt-1 text-sm text-slate-400">
                    El guard de rutas ya reconoce esta sesion como valida.
                  </p>
                </li>
                <li className="rounded-3xl bg-slate-50 px-5 py-4">
                  <p className="text-sm font-medium text-slate-700">Firebase conectado</p>
                  <p className="mt-1 text-sm text-slate-400">
                    El proyecto `flux-17d3d` ya responde desde el frontend.
                  </p>
                </li>
                <li className="rounded-3xl bg-slate-50 px-5 py-4">
                  <p className="text-sm font-medium text-slate-700">Dashboard base listo</p>
                  <p className="mt-1 text-sm text-slate-400">
                    Esta vista puede reemplazarse o extenderse con datos reales.
                  </p>
                </li>
              </ul>
            </article>
          </aside>
        </div>
      </div>
    </main>
  );
}
