import "dotenv/config";
import express from "express";
import { pool } from "./db/pool";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

pool
  .query("SELECT NOW()")
  .then((r) => console.log("✅ DB connected:", r.rows[0].now))
  .catch((e) => console.error("❌ DB connection failed:", e.message));

app.get("/", (_req, res) => {
  res.send("<h1>Decision Agent — up and running 🚀</h1>");
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
