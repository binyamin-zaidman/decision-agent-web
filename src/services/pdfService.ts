import puppeteer from "puppeteer";
import { config } from "../config";

export async function generatePdf(html: string) {
  const browser = await puppeteer.launch({
    headless: true,
     executablePath: config.CHROMIUM_PATH || undefined,
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false); // ל-PDF אין צורך ב-JS
    await page.setRequestInterception(true); // יירוט כל בקשת משאב
    page.on("request", (req) => {req.abort();}); // חסום הכל — כלום לא נטען
    await page.setContent(html, { waitUntil: "load" }); // ← מחכה שכל המשאבים ייטענו
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
