import { env } from "./env.js";
import { API_PREFIX, apiPaths, AppError, ErrorCode } from "@repo/domain";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import morgan from "morgan";
import { authRoutes } from "./auth/routes.js";
import { cartRoutes } from "./cart/routes.js";
import { categoryRoutes } from "./categories/routes.js";
import { errorHandler } from "./http/errors.js";
import { apiLimiter } from "./http/rate-limits.js";
import { userRoutes } from "./users/routes.js";

const app: Express = express();
app.set("query parser", "extended");
// This assumes one trusted reverse proxy between the client and Express.
app.set("trust proxy", 1);

const allowedOrigins = new Set(env.ALLOWED_ORIGINS);
if (env.NODE_ENV === "development") {
  allowedOrigins.add(`http://localhost:${env.VITE_APP_PORT}`);
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  }),
);
app.use("/api", apiLimiter);
app.use(helmet());
if (env.NODE_ENV === "development") app.use(morgan("dev"));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

app.get(API_PREFIX + apiPaths.health, (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});
app.use(API_PREFIX, authRoutes, userRoutes, categoryRoutes, cartRoutes);

app.use((req, _res, next) => {
  next(
    new AppError(
      `Can't find ${req.originalUrl} on this server!`,
      ErrorCode.NOT_FOUND,
    ),
  );
});
app.use(errorHandler);

export default app;
