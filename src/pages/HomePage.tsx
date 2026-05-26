import { useState } from "react";
import { WorkflowBuilder } from "../modules/workflow-builder/WorkflowBuilder";
import { useAuth } from "../context/AuthContext";

function getInitials(value?: string | null) {
  if (!value) {
    return "FL";
  }

  const parts = value.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function HomePage() {
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Usuario";
  const userRole = "Administrador";

  const handleLogout = async () => {
    setSigningOut(true);

    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f4f6f9]">
      <header className="border-b border-slate-200 bg-white">
        <div className="flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              Modulo
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-800">
              Orquestador visual de flujos
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Constructor tipo n8n para procesos por etapas y simulacion cliente.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <div className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2.5">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dbe7ff] text-sm font-semibold text-[#3f73d8]">
                  {getInitials(displayName)}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{displayName}</p>
                <p className="truncate text-sm text-slate-400">{userRole}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              {signingOut ? "Saliendo..." : "Cerrar sesion"}
            </button>
          </div>
        </div>
      </header>

      <div className="px-4 py-4 lg:px-5 lg:py-5">
        <WorkflowBuilder />
      </div>
    </main>
  );
}
