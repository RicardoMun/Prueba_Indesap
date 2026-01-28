import WorkSession from "../models/WorkSession.js";

// Helper para calcular minutos trabajados
const calculateWorkedMinutes = (start, end) => {
  const diffMs = end.getTime() - start.getTime();
  return Math.max(Math.round(diffMs / 60000), 0); // de ms a minutos
};


export const startWorkSession = async (req, res) => {
  try {
    const { workerCode, workerName } = req.body;

    if (!workerCode) {
      return res.status(400).json({
        ok: false,
        message: "El código de trabajador es obligatorio",
      });
    }

    const now = new Date();

    // Buscamos si ya tiene una sesión abierta hoy (sin hora de salida)
    const existingOpenSession = await WorkSession.findOne({
      workerCode,
      endTime: { $exists: false },
    });

    if (existingOpenSession) {
      return res.status(409).json({
        ok: false,
        code: "ACTIVE_SESSION_EXISTS",
        message:
          "El trabajador ya tiene una jornada activa. Debe terminarla antes de iniciar una nueva.",
      });
    }

    const session = await WorkSession.create({
      workerCode,
      workerName,
      startTime: now,
    });

    return res.status(201).json({
      ok: true,
      message: "Jornada iniciada correctamente",
      data: session,
    });
  } catch (error) {
    console.error("Error al iniciar jornada:", error);
    return res.status(500).json({
      ok: false,
      message: "Error interno al iniciar la jornada",
    });
  }
};

export const endWorkSession = async (req, res) => {
  try {
    const { workerCode } = req.body;

    if (!workerCode) {
      return res.status(400).json({
        ok: false,
        message: "El código de trabajador es obligatorio",
      });
    }

    // Buscamos la sesión activa (sin endTime)
    const openSession = await WorkSession.findOne({
      workerCode,
      endTime: { $exists: false },
    });

    if (!openSession) {
      return res.status(404).json({
        ok: false,
        code: "NO_ACTIVE_SESSION",
        message:
          "No existe una jornada activa para este trabajador. Verifique el código o inicie una jornada.",
      });
    }

    const now = new Date();
    const totalWorkedMinutes = calculateWorkedMinutes(openSession.startTime, now);

    openSession.endTime = now;
    openSession.totalWorkedMinutes = totalWorkedMinutes;

    await openSession.save();

    return res.status(200).json({
      ok: true,
      message: "Jornada terminada correctamente",
      data: openSession,
    });
  } catch (error) {
    console.error("Error al terminar jornada:", error);
    return res.status(500).json({
      ok: false,
      message: "Error interno al terminar la jornada",
    });
  }
};

// Endpoint adicional para consultar la jornada activa o la última jornada de un trabajador
export const getCurrentOrLastSession = async (req, res) => {
  try {
    const { workerCode } = req.params;

    const lastSession = await WorkSession.findOne({ workerCode }).sort({
      startTime: -1,
    });

    if (!lastSession) {
      return res.status(404).json({
        ok: false,
        message: "No se encontró registro de jornadas para este trabajador",
      });
    }

    return res.status(200).json({
      ok: true,
      data: lastSession,
    });
  } catch (error) {
    console.error("Error al obtener jornada:", error);
    return res.status(500).json({
      ok: false,
      message: "Error interno al consultar la jornada",
    });
  }
};

// Endpoint para obtener historial de jornadas de un trabajador
export const getSessionsHistory = async (req, res) => {
  try {
    const { workerCode } = req.params;
    const limit = Number(req.query.limit) || 10;

    const sessions = await WorkSession.find({ workerCode })
      .sort({ startTime: -1 })
      .limit(limit);

    if (!sessions.length) {
      return res.status(404).json({
        ok: false,
        message: "No se encontraron jornadas registradas para este trabajador",
      });
    }

    return res.status(200).json({
      ok: true,
      data: sessions,
    });
  } catch (error) {
    console.error("Error al obtener historial de jornadas:", error);
    return res.status(500).json({
      ok: false,
      message: "Error interno al consultar el historial de jornadas",
    });
  }
};

