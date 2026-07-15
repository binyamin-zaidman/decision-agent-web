import { createHash } from "node:crypto";

async function isPasswordBreached(plain: string): Promise<boolean> {
  const sha1 = createHash("sha1").update(plain).digest("hex").toUpperCase();
  const prefix = sha1.slice(0, 5);
  const suffix = sha1.slice(5);

  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { "Add-Padding": "true" }
    });
    if (!res.ok) return false; // fail-open (ראה הסבר למטה)

    const body = await res.text();
    return body.split("\n").some((line) => {
      const [hashSuffix, count] = line.split(":");
      return hashSuffix?.trim() === suffix && Number(count) > 0;
    });
  } catch {
    return false; // fail-open
  }
}

export default { isPasswordBreached };
