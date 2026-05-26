import { useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type AuthMode = "login" | "register";

function formatAuthError(error: unknown) {
  if (error instanceof Error) {
    return error.message.replace("Firebase:", "").trim();
  }

  return "Ocurrio un error inesperado. Intentalo nuevamente.";
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { configError, firebaseReady, loginWithEmail, loginWithGoogle, registerWithEmail } =
    useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = useMemo(() => {
    const nextPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
    return nextPath || "/";
  }, [location.state]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password);
      }

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const onGoogleSignIn = async () => {
    setError(null);
    setSubmitting(true);

    try {
      await loginWithGoogle();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f3f6fb] px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <section className="w-full max-w-md rounded-[2rem] bg-white px-8 py-10 shadow-[0_20px_50px_rgba(15,23,42,0.10)] sm:px-10">
          <div className="mb-10 text-center">
            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-[0.28em] text-slate-500">
              flux
            </span>
            <h1 className="mt-5 text-3xl font-semibold text-slate-800">
              {mode === "login" ? "Inicia sesion" : "Crea tu cuenta"}
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              {mode === "login"
                ? "Accede con tu email o continua con Google."
                : "Registra tu acceso con email o usa Google para empezar."}
            </p>
          </div>

          <div className="mb-8 flex justify-center">
            <div className="inline-flex rounded-full bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  mode === "login" ? "bg-white text-slate-700 shadow-sm" : "text-slate-500"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  mode === "register" ? "bg-white text-slate-700 shadow-sm" : "text-slate-500"
                }`}
              >
                Registro
              </button>
            </div>
          </div>

          {!firebaseReady && configError ? (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-700">
              {configError}. Completa tu archivo `.env.local` para habilitar Firebase.
            </div>
          ) : null}

          {error ? (
            <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700">
              {error}
            </div>
          ) : null}

          <form className="space-y-7" onSubmit={onSubmit}>
            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-slate-400">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@correo.com"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#5b8def] focus:bg-white"
                required
              />
            </label>

            <label className="block">
              <div className="mb-2 flex items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.22em] text-slate-400">
                  Contrasena
                </span>
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="text-xs uppercase tracking-[0.18em] text-slate-400 transition hover:text-slate-700"
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimo 6 caracteres"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-[#5b8def] focus:bg-white"
                required
                minLength={6}
              />
            </label>

            <button
              type="submit"
              disabled={!firebaseReady || submitting}
              className="mt-2 w-full rounded-full bg-[#5b8def] px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.18em] text-white shadow-[0_10px_20px_rgba(91,141,239,0.24)] transition hover:bg-[#4a7de0] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              {submitting
                ? "Procesando"
                : mode === "login"
                  ? "Login"
                  : "Crear cuenta"}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4 text-xs uppercase tracking-[0.18em] text-slate-300">
            <span className="h-px flex-1 bg-slate-200" />
            <span>o</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={onGoogleSignIn}
            disabled={!firebaseReady || submitting}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
              G
            </span>
            Continuar con Google
          </button>

          <div className="mt-8 flex items-center justify-between gap-4 text-sm text-slate-400">
            <span>{firebaseReady ? "Firebase listo" : "Configuracion pendiente"}</span>
            <Link to="/" className="transition hover:text-slate-700">
              Volver
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
