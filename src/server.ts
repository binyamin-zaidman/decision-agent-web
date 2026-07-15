import "dotenv/config";
import { createApp } from "./app";
import { pool } from "./db/pool";

const PORT = Number(process.env.PORT) || 3000;
const app = createApp();

pool.query("SELECT NOW()")
  .then((r) => console.log("✅ DB connected:", r.rows[0].now))
  .catch((e) => console.error("❌ DB connection failed:", e.message));

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));