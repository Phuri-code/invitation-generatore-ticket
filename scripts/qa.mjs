/**
 * Local visual QA helper. Uses the Chrome already installed on this machine.
 * Run while `npm run dev` is active: node scripts/qa.mjs
 */
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const CHROME =
  process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = join(process.cwd(), "qa-shots");
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"],
  defaultViewport: { width: 1440, height: 1000, deviceScaleFactor: 1 },
});

const problems = [];
const page = await browser.newPage();
page.on("console", (message) => {
  if (message.type() === "error") problems.push(`console: ${message.text()}`);
});
page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
page.on("requestfailed", (request) => {
  const url = request.url();
  if (!url.includes("favicon")) problems.push(`request failed: ${url}`);
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function shot(name, fullPage = false) {
  await wait(500);
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage });
  console.log("shot", name);
}

await page.goto("http://localhost:3000", { waitUntil: "networkidle0" });
await wait(1200);
await shot("01-home");
await page.evaluate(() => window.scrollTo(0, 1100));
await shot("02-home-templates");
await page.evaluate(() => window.scrollTo(0, 2600));
await shot("03-home-features");

await page.goto("http://localhost:3000/templates", { waitUntil: "networkidle0" });
await wait(1000);
await shot("04-templates");

await page.goto("http://localhost:3000/login", { waitUntil: "networkidle0" });
await page.type("#email", "demo@khmervows.com");
await page.type("#password", "Demo1234!");
await Promise.all([
  page.waitForFunction(() => location.pathname === "/dashboard", { timeout: 20000 }),
  page.click("button[type=submit]"),
]);
await wait(1200);
await shot("05-dashboard");

await page.goto("http://localhost:3000/editor/inv_demo_khmer_royal", {
  waitUntil: "networkidle0",
});
await wait(1800);
await shot("06-editor-general");

const clickText = async (selector, text) => {
  const clicked = await page.$$eval(
    selector,
    (nodes, label) => {
      const node = nodes.find((item) => item.textContent?.includes(label));
      if (node) node.click();
      return Boolean(node);
    },
    text,
  );
  if (!clicked) console.log("could not find", selector, text);
  await wait(900);
};

await clickText("button", "Photos & gallery");
await shot("07-editor-photos");
await clickText("button", "Publish settings");
await shot("08-editor-publish");
await clickText("button", "Colours & theme");
await shot("09-editor-colors");

await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
await page.goto("http://localhost:3000", { waitUntil: "networkidle0" });
await wait(1000);
await shot("10-home-mobile");
await page.goto("http://localhost:3000/invitation/sok-dara-and-srey-neang", {
  waitUntil: "networkidle0",
});
await wait(1000);
await shot("11-invite-mobile");

await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
await page.goto("http://localhost:3000/invitation/sok-dara-and-srey-neang", {
  waitUntil: "networkidle0",
});
await wait(1200);
await clickText("button", "សូមចូលរួម");
await wait(1000);
await shot("12-invite-cover");
for (const [index, y] of [900, 1800, 2800, 3800, 4800, 5800, 7000].entries()) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await wait(700);
  await shot(`13-invite-section-${index + 1}`);
}

await page.goto("http://localhost:3000/admin", { waitUntil: "networkidle0" });
await wait(1000);
await shot("14-admin");

console.log("\nPROBLEMS:\n" + (problems.length ? problems.join("\n") : "none"));
await browser.close();
