import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function formatHeaderDate(date: Date) {
  const formatted = new Intl.DateTimeFormat("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function formatClock(date: Date) {
  return new Intl.DateTimeFormat("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

function formatMonthTitle(date: Date) {
  const formatted = new Intl.DateTimeFormat("es-CL", {
    month: "long",
    year: "numeric",
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function getInitials(value?: string | null) {
  if (!value) {
    return "FL";
  }

  const parts = value.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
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

function buildMonthGrid(baseDate: Date) {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = lastDay.getDate();

  const days: Array<{ day: number; currentMonth: boolean; isToday: boolean }> = [];

  for (let index = 0; index < startOffset; index += 1) {
    const previousDate = new Date(year, month, index - startOffset + 1);
    days.push({
      day: previousDate.getDate(),
      currentMonth: false,
      isToday: false,
    });
  }

  const today = new Date();

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push({
      day,
      currentMonth: true,
      isToday:
        today.getFullYear() === year &&
        today.getMonth() === month &&
        today.getDate() === day,
    });
  }

  while (days.length % 7 !== 0) {
    const nextDate = new Date(year, month + 1, days.length - (startOffset + daysInMonth) + 1);
    days.push({
      day: nextDate.getDate(),
      currentMonth: false,
      isToday: false,
    });
  }

  return days;
}

export function HomePage() {
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const now = new Date();
  const providerLabel = getProviderLabel(user?.providerData?.[0]?.providerId);
  const displayName = user?.displayName || user?.email?.split("@")[0] || "Usuario";
  const userRole = "Administrador";
  const memberSince = user?.metadata.creationTime
    ? formatDateTime(new Date(user.metadata.creationTime))
    : "-";
  const lastAccess = user?.metadata.lastSignInTime
    ? formatDateTime(new Date(user.metadata.lastSignInTime))
    : "-";
  const headerDate = formatHeaderDate(now);
  const currentClock = formatClock(now);
  const monthTitle = formatMonthTitle(now);
  const miniCalendar = useMemo(() => buildMonthGrid(now), [now]);
  const calendarDays = [
    { label: "Lun", date: "25" },
    { label: "Mar", date: "26", active: true },
    { label: "Mie", date: "27" },
    { label: "Jue", date: "28" },
    { label: "Vie", date: "29" },
  ];
  const hours = [
    "11:00",
    "11:30",
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30",
    "18:00",
    "18:30",
  ];
  const sidebarItems = [
    "Agenda",
    "Gestion de Equipo",
    "Pacientes",
    "Marketplace",
    "Fichas Clinicas",
    "Consentimientos",
    "Maestro recetas y ordenes",
    "Informes derivacion",
    "Informes RX",
    "Historial Clinico",
  ];

  const handleLogout = async () => {
    setSigningOut(true);

    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f4f6f9] text-slate-900">
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-11 w-16 items-center justify-center rounded-md bg-slate-100 text-sm font-semibold text-slate-700">
                flux
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-slate-800">Clinica de Prueba</p>
                <p className="truncate text-xs text-slate-400">Avenida Huamachuco 1893, Conchali</p>
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
              <div className="text-sm text-slate-600">
                <span className="font-medium">{headerDate}</span>
              </div>
              <div className="text-sm font-medium text-slate-700">{currentClock}</div>
              <div className="text-xs uppercase tracking-[0.14em] text-slate-400">
                Agenda de: <span className="font-semibold text-slate-600">{userRole}</span>
              </div>

              <div className="flex items-center gap-3 lg:border-l lg:border-slate-200 lg:pl-5">
                <div className="min-w-0 text-right">
                  <p className="truncate text-sm font-semibold text-slate-800">{displayName}</p>
                  <p className="truncate text-xs text-slate-400">{providerLabel}</p>
                </div>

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

                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
                  aria-label="Configuracion"
                >
                  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-none stroke-current" strokeWidth="1.8">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10.325 4.317a1 1 0 0 1 1.35-.936l.497.221a1 1 0 0 0 .817 0l.497-.221a1 1 0 0 1 1.35.936l.05.541a1 1 0 0 0 .592.82l.494.214a1 1 0 0 1 .49 1.34l-.223.5a1 1 0 0 0 0 .817l.223.5a1 1 0 0 1-.49 1.34l-.494.214a1 1 0 0 0-.592.82l-.05.541a1 1 0 0 1-1.35.936l-.497-.221a1 1 0 0 0-.817 0l-.497.221a1 1 0 0 1-1.35-.936l-.05-.541a1 1 0 0 0-.592-.82l-.494-.214a1 1 0 0 1-.49-1.34l.223-.5a1 1 0 0 0 0-.817l-.223-.5a1 1 0 0 1 .49-1.34l.494-.214a1 1 0 0 0 .592-.82l.05-.541Z"
                    />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  {signingOut ? "Saliendo..." : "Cerrar sesion"}
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-1 flex-col lg:flex-row">
          <aside className="w-full border-b border-slate-200 bg-white lg:w-64 lg:border-b-0 lg:border-r">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-700">{monthTitle}</p>
                <div className="flex items-center gap-1 text-slate-400">
                  <button type="button" className="rounded px-1.5 py-0.5 hover:bg-slate-100">
                    {"<"}
                  </button>
                  <button type="button" className="rounded px-1.5 py-0.5 hover:bg-slate-100">
                    {">"}
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-7 gap-y-2 text-center text-[11px] text-slate-400">
                {["L", "M", "M", "J", "V", "S", "D"].map((day, index) => (
                  <span key={`${day}-${index}`}>{day}</span>
                ))}
                {miniCalendar.map((day, index) => (
                  <span
                    key={`${day.day}-${index}`}
                    className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                      day.isToday
                        ? "bg-[#35a8ff] font-semibold text-white"
                        : day.currentMonth
                          ? "text-slate-700"
                          : "text-slate-300"
                    }`}
                  >
                    {day.day}
                  </span>
                ))}
              </div>

              <nav className="mt-5 space-y-1">
                {sidebarItems.map((item, index) => (
                  <button
                    key={item}
                    type="button"
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition ${
                      index === 0
                        ? "bg-[#eaf6ff] font-medium text-[#2596ea]"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="h-4 w-4 rounded-sm border border-current/30" />
                    <span>{item}</span>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          <section className="min-w-0 flex-1 p-4 lg:p-5">
            <div className="rounded-lg border border-slate-200 bg-white">
              <div className="flex flex-col gap-4 border-b border-slate-200 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h1 className="text-xl font-semibold text-slate-800">Agenda</h1>
                  <p className="mt-1 text-sm text-slate-400">
                    Ultimo acceso: {lastAccess} · Cuenta creada: {memberSince}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <button className="rounded-md border border-slate-200 px-3 py-1.5 text-slate-600">
                    Hoy
                  </button>
                  <button className="rounded-md border border-slate-200 px-3 py-1.5 text-slate-600">
                    {monthTitle}
                  </button>
                  <div className="ml-auto flex items-center gap-1 rounded-md bg-slate-100 p-1">
                    {["Mis agendas", "Global dia", "Lun-Vie", "7 Dias"].map((item, index) => (
                      <button
                        key={item}
                        className={`rounded px-2.5 py-1 text-xs ${
                          index === 2 ? "bg-white text-[#2596ea] shadow-sm" : "text-slate-500"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[900px]">
                  <div className="grid grid-cols-[70px_repeat(5,minmax(0,1fr))] border-b border-slate-200 bg-slate-50 text-center text-xs text-slate-500">
                    <div className="border-r border-slate-200 px-2 py-3 text-left font-medium text-slate-400">
                      Hora
                    </div>
                    {calendarDays.map((day) => (
                      <div
                        key={day.label}
                        className={`border-r border-slate-200 px-2 py-3 last:border-r-0 ${
                          day.active ? "bg-[#eef7ff]" : ""
                        }`}
                      >
                        <p className="text-[11px] uppercase tracking-[0.16em] text-slate-400">
                          {day.label}
                        </p>
                        <p
                          className={`mt-1 text-sm font-semibold ${
                            day.active ? "text-[#2596ea]" : "text-slate-700"
                          }`}
                        >
                          {day.date}
                        </p>
                      </div>
                    ))}
                  </div>

                  {hours.map((hour, hourIndex) => (
                    <div
                      key={hour}
                      className="grid grid-cols-[70px_repeat(5,minmax(0,1fr))] text-xs text-slate-500"
                    >
                      <div className="border-r border-b border-slate-200 px-2 py-3 text-center font-medium text-slate-500">
                        {hour}
                      </div>

                      {calendarDays.map((day, dayIndex) => (
                        <div
                          key={`${day.label}-${hour}`}
                          className={`relative min-h-14 border-b border-r border-slate-200 ${
                            dayIndex === calendarDays.length - 1 ? "border-r-0" : ""
                          } ${day.active ? "bg-[#fcfdff]" : "bg-white"}`}
                        >
                          {day.active && hourIndex === 4 ? (
                            <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 rounded border border-dashed border-[#90caf9] px-2 py-1 text-[11px] text-[#2596ea]">
                              Espacio disponible
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
