import puppeteer from "puppeteer";

export async function generatePdf(html: string) {
  const browser = await puppeteer.launch({
    headless: "shell",
    args: ["--no-sandbox", "--disable-gpu"]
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
