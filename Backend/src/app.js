import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import workSessionRoutes from "./routes/workSession.routes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Servidor funcionando correctamente");
});

// ROutes
app.use("/api/work-sessions", workSessionRoutes);

export default app;
