import "dotenv/config";
import { config } from "./config";
import { createApp } from "./app";
import { pool } from "./db/pool";
import { sendDueReminders } from "./services/reminderService";

const PORT = config.PORT;
const app = createApp();

setInterval(() => {
  sendDueReminders().catch(err => console.error("[scheduler] tick failed:", err));
}, 60_000)

pool.query("SELECT NOW()")
  .then((r) => console.log("✅ DB connected:", r.rows[0].now))
  .catch((e) => console.error("❌ DB connection failed:", e.message));

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));