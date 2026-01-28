import mongoose from "mongoose";

const workSessionSchema = new mongoose.Schema(
  {
    workerCode: {
      type: String,
      required: true,
      trim: true,
    },
    workerName: {
      type: String,
      trim: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
    },
    totalWorkedMinutes: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Índice para buscar rápidamente la sesión activa de un trabajador en un día
workSessionSchema.index({ workerCode: 1, startTime: 1 });

const WorkSession = mongoose.model("WorkSession", workSessionSchema);

export default WorkSession;


