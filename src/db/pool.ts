import { Pool } from "pg";
import { config } from "../config";

// SSL protects the DB connection in transit — it only matters when the
// connection crosses a network. A localhost connection never leaves the
// machine (and a local Postgres usually has no trusted cert, which would
// break rejectUnauthorized:true). So verify SSL for a remote DB, skip it for
// localhost. Keyed on the host — the real boundary is network vs. local, and
// it can't be forgotten the way a DATABASE_SSL=true env var could.
function sslFor(url: string) {
  const host = new URL(url).hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";
  return isLocal ? false : { rejectUnauthorized: true };
}

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  ssl: sslFor(config.DATABASE_URL),
});
