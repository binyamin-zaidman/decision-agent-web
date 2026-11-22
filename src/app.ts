import express from "express";
import type { Request, Response, NextFunction } from "express";
import session from "express-session";
import nunjucks from "nunjucks";
import { t } from "./i18n/he";
import userRoute from "./routes/userRoute";
import decisionRoute from "./routes/decisionRoute";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db/pool";
import { exposeCsrfToken } from "./middleware/csrf";
import helmet from "helmet";
import { exposeNonceToken } from "./middleware/csp";
import {globalLimiter} from "./middleware/rateLimit";

export function createApp() {
  const app = express();
  const env = nunjucks.configure("src/views", { autoescape: true, express: app, noCache: process.env.NODE_ENV !== "production",  });
  env.addGlobal("t", t);
  app.set("view engine", "njk");
  app.use(exposeNonceToken);
  app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        scriptSrc: ["'self'", (_req, res) => `'nonce-${(res as any).locals.cspNonce}'`],
        styleSrc: ["'self'"],
        upgradeInsecureRequests: null
      }
    },referrerPolicy: { policy: "strict-origin-when-cross-origin" }

  })
);
  app.use(express.urlencoded({ extended: false }));
  app.use(express.static("src/public"));
  app.use(globalLimiter);
  const PgSession = connectPgSimple(session);

  if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing");
  }

  if (!process.env.APP_ORIGIN) {
    throw new Error("APP_ORIGIN is missing");
  }

  app.use(
    session({
      store: new PgSession({ pool: pool, tableName: "session" }),
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      rolling: true, // The expiration period renews with every activity.
      cookie: {
        httpOnly: true, //JS cannot read → XSS does not steal
        secure: process.env.NODE_ENV === "production", // HTTPS only in production
        sameSite: "lax", // First line of defense against CSRF
        maxAge: 1000 * 60 * 30 // 30 minutes
      }
    })
  );

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.locals.currentUserId = req.session.userId;
    next();
  });

  app.use("/", exposeCsrfToken, userRoute, decisionRoute);
  return app;
}
