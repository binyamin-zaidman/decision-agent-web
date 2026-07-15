import "dotenv/config";
import express from "express";
import nunjucks from "nunjucks";
import { pool } from "./db/pool";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

nunjucks.configure("src/views", {
  autoescape: true,
  express: app
});
app.set("view engine", "njk");
//middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));

pool
  .query("SELECT NOW()")
  .then((r) => console.log("✅ DB connected:", r.rows[0].now))
  .catch((e) => console.error("❌ DB connection failed:", e.message));

app.get("/", (_req, res) => {
  res.send("<h1>Decision Agent — up and running 🚀</h1>");
});
app.get("/register", (_req, res) => {
  res.render("register");
});
app.post('/register', async (req, res) => {
  const { email, password, display_name } = req.body;

  // הבעיה: אנחנו מדביקים קלט משתמש ישירות לתוך ה-SQL כמחרוזת
 const sql = `INSERT INTO users (email, password_hash, display_name)
               VALUES ($1, $2, $3)`;

  try {
    await pool.query(sql,[email, password, display_name]);
    res.send('נרשמת (זמנית) ✅');
  } catch (err) {
    res.status(500).send('שגיאה: ' + (err as Error).message);
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
