import { useEffect, useMemo, useState } from "react";

const formatTime = (seconds) => {
  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
};

function App() {
  const [workerCode, setWorkerCode] = useState("");
  const [loadingStart, setLoadingStart] = useState(false);
  const [loadingEnd, setLoadingEnd] = useState(false);
  const [alert, setAlert] = useState(null); // { type: "error" | "success", message: string }
  const [session, setSession] = useState(null); // Sesion en el backend
  const [history, setHistory] = useState([]); // últimas jornadas
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [now, setNow] = useState(Date.now());

  // Actualiza "now" cada segundo para el cronómetro cuando hay sesión activa sin endTime
  useEffect(() => {
    if (!session || session.endTime) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [session]);

  const elapsedSeconds = useMemo(() => {
    if (!session || !session.startTime) return 0;
    const start = new Date(session.startTime).getTime();
    const end = session.endTime ? new Date(session.endTime).getTime() : now;
    return Math.max(Math.floor((end - start) / 1000), 0);
  }, [session, now]);

  const resetAlert = () => setAlert(null);

  const handleStart = async () => {
    resetAlert();

    if (!workerCode.trim()) {
      setAlert({
        type: "error",
        message: "El código de trabajador es obligatorio para iniciar la jornada."
      });
      return;
    }

    setLoadingStart(true);
    try {
      const res = await fetch("/api/work-sessions/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ workerCode: workerCode.trim() })
      });

      const data = await res.json();

      if (!res.ok) {
        // Manejo explícito de los errores de negocio del backend
        if (data.code === "ACTIVE_SESSION_EXISTS") {
          setAlert({
            type: "error",
            message:
              "Ya tienes una jornada activa. Primero debes terminarla antes de iniciar una nueva."
          });
        } else {
          setAlert({
            type: "error",
            message: data.message || "No fue posible iniciar la jornada."
          });
        }
        return;
      }

      setSession(data.data);
      setAlert({
        type: "success",
        message: "Jornada iniciada correctamente."
      });
    } catch (err) {
      setAlert({
        type: "error",
        message:
          "Error de conexión con el servidor al iniciar la jornada. Verifica que el backend esté corriendo."
      });
    } finally {
      setLoadingStart(false);
    }
  };

  const handleEnd = async () => {
    resetAlert();

    if (!workerCode.trim()) {
      setAlert({
        type: "error",
        message: "El código de trabajador es obligatorio para terminar la jornada."
      });
      return;
    }

    setLoadingEnd(true);
    try {
      const res = await fetch("/api/work-sessions/end", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ workerCode: workerCode.trim() })
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.code === "NO_ACTIVE_SESSION") {
          setAlert({
            type: "error",
            message:
              "No se encontró una jornada activa para este trabajador. Verifica el código o inicia una jornada."
          });
        } else {
          setAlert({
            type: "error",
            message: data.message || "No fue posible terminar la jornada."
          });
        }
        return;
      }

      setSession(data.data);
      setAlert({
        type: "success",
        message: "Jornada terminada correctamente."
      });
    } catch (err) {
      setAlert({
        type: "error",
        message:
          "Error de conexión con el servidor al terminar la jornada. Verifica que el backend esté corriendo."
      });
    } finally {
      setLoadingEnd(false);
    }
  };

  const handleLoadLastSession = async () => {
    resetAlert();

    if (!workerCode.trim()) {
      setAlert({
        type: "error",
        message: "Ingresa un código de trabajador para consultar sus jornadas."
      });
      return;
    }

    try {
      const res = await fetch(
        `/api/work-sessions/${encodeURIComponent(workerCode.trim())}`
      );
      const data = await res.json();

      if (!res.ok) {
        setAlert({
          type: "error",
          message: data.message || "No fue posible obtener la información de la jornada."
        });
        setSession(null);
        return;
      }

      setSession(data.data);
      setAlert({
        type: "success",
        message: data.data.endTime
          ? "Se cargó la última jornada registrada."
          : "Se cargó la jornada activa del trabajador."
      });
    } catch (err) {
      setAlert({
        type: "error",
        message:
          "Error de conexión con el servidor al consultar la jornada. Verifica que el backend esté corriendo."
      });
    }
  };

  const loadHistory = async () => {
    resetAlert();

    if (!workerCode.trim()) {
      setAlert({
        type: "error",
        message: "Ingresa un código de trabajador para consultar el historial."
      });
      return;
    }

    setLoadingHistory(true);
    try {
      const res = await fetch(
        `/api/work-sessions/${encodeURIComponent(workerCode.trim())}/history?limit=5`
      );
      const data = await res.json();

      if (!res.ok) {
        setAlert({
          type: "error",
          message: data.message || "No fue posible obtener el historial de jornadas."
        });
        setHistory([]);
        return;
      }

      setHistory(data.data);
    } catch (err) {
      setAlert({
        type: "error",
        message:
          "Error de conexión con el servidor al consultar el historial. Verifica que el backend esté corriendo."
      });
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const hasActiveSession = Boolean(session && !session.endTime);

  const startTimeText = session?.startTime
    ? new Date(session.startTime).toLocaleString()
    : "-";
  const endTimeText = session?.endTime ? new Date(session.endTime).toLocaleString() : "-";

  const totalMinutesText =
    session?.totalWorkedMinutes != null ? `${session.totalWorkedMinutes} min` : "-";

  return (
    <div className="min-h-screen bg-white px-4 py-8">
      <div className="w-full max-w-3xl mx-auto space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Control de Jornada Laboral
          </h1>
          <p className="text-sm text-slate-600">
            Ingresa el código de trabajador, inicia tu jornada, visualiza el cronómetro
            y consulta tus últimas jornadas.
          </p>
        </header>

        <main className="mt-4 space-y-6">
          {/* Código y acciones */}
          <section className="border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="workerCode"
                className="block text-sm font-medium text-slate-900"
              >
                Código de trabajador <span className="text-red-500">*</span>
              </label>
              <input
                id="workerCode"
                type="text"
                value={workerCode}
                onChange={(e) => setWorkerCode(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                placeholder="Ej: TRAB001"
                autoComplete="off"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleStart}
                disabled={loadingStart || hasActiveSession}
                className="inline-flex items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loadingStart ? "Iniciando..." : "Iniciar jornada"}
              </button>
              <button
                type="button"
                onClick={handleEnd}
                disabled={loadingEnd || !hasActiveSession}
                className="inline-flex items-center justify-center rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loadingEnd ? "Terminando..." : "Terminar jornada"}
              </button>
              <button
                type="button"
                onClick={handleLoadLastSession}
                className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Ver última jornada
              </button>
              <button
                type="button"
                onClick={loadHistory}
                className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                {loadingHistory ? "Cargando historial..." : "Ver últimas jornadas"}
              </button>
            </div>

            {alert && (
              <div
                className={`mt-1 rounded-md border px-3 py-2 text-xs ${
                  alert.type === "error"
                    ? "border-rose-400 bg-rose-50 text-rose-800"
                    : "border-emerald-400 bg-emerald-50 text-emerald-800"
                }`}
              >
                <p className="font-semibold">
                  {alert.type === "error" ? "Ocurrió un problema" : "Operación exitosa"}
                </p>
                <p className="mt-0.5">{alert.message}</p>
              </div>
            )}
          </section>

          {/* Cronómetro y datos de jornada */}
          <section className="border border-slate-200 rounded-lg p-4 space-y-3">
            {session ? (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Jornada actual
                  </h2>
                  <span className="text-xs text-slate-600">
                    Estado:{" "}
                    <strong>
                      {hasActiveSession ? "Activa" : "Terminada"}
                    </strong>
                  </span>
                </div>

                <div className="inline-flex items-center rounded-md border border-slate-300 bg-slate-50 px-4 py-2">
                  <span className="font-mono text-xl tracking-[0.15em] text-slate-900">
                    {formatTime(elapsedSeconds)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-800">
                  <div>
                    <p className="text-slate-500">Hora de entrada</p>
                    <p className="font-medium">{startTimeText}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Hora de salida</p>
                    <p className="font-medium">{endTimeText}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Tiempo total registrado</p>
                    <p className="font-medium">{totalMinutesText}</p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-600">
                Ingresa el código del trabajador y pulsa{" "}
                <strong>“Iniciar jornada”</strong> para comenzar a registrar el tiempo
                laborado.
              </p>
            )}
          </section>

          {/*Historial de jornadas */}
          <section className="border border-slate-200 rounded-lg p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Últimas jornadas del trabajador
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-slate-600">
                No hay jornadas en el historial. Usa el botón{" "}
                <strong>“Ver últimas jornadas”</strong> después de indicar un código de
                trabajador.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-slate-200 text-xs">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="border-b border-slate-200 px-2 py-1 text-left font-medium text-slate-700">
                        Fecha inicio
                      </th>
                      <th className="border-b border-slate-200 px-2 py-1 text-left font-medium text-slate-700">
                        Fecha fin
                      </th>
                      <th className="border-b border-slate-200 px-2 py-1 text-right font-medium text-slate-700">
                        Min. trabajados
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((s) => (
                      <tr key={s._id}>
                        <td className="border-t border-slate-200 px-2 py-1">
                          {s.startTime
                            ? new Date(s.startTime).toLocaleString()
                            : "-"}
                        </td>
                        <td className="border-t border-slate-200 px-2 py-1">
                          {s.endTime
                            ? new Date(s.endTime).toLocaleString()
                            : "En curso"}
                        </td>
                        <td className="border-t border-slate-200 px-2 py-1 text-right">
                          {s.totalWorkedMinutes != null
                            ? s.totalWorkedMinutes
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>

      </div>
    </div>
  );
}

export default App;


