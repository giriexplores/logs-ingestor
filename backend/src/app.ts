import cors from "cors";
import express from "express";
import morgan from "morgan";
import { errorHandler } from "./middleware/errorHandler";
import healthRoutes from "./routes/healthRoutes";
import logRoutes from "./routes/logRoutes";
import { AppError } from "./utils/AppError";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? "*"
  })
);
app.get("/", (_req, res) => {
  res.json({ message: "server is up and running" });
});
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.use(logRoutes);
app.use(healthRoutes);

app.use((_req, _res, next) => {
  next(new AppError("Route not found.", 404));
});

app.use(errorHandler);

export default app;
