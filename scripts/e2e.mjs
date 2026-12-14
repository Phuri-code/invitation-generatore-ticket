/**
 * End-to-end smoke test for the main product flows.
 * Requires `npm run dev` and Chrome. Run: node scripts/e2e.mjs
 */
import puppeteer from "puppeteer-core";
import { join } from "node:path";
import { mkdirSync } from "node:fs";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = join(process.cwd(), "qa-shots");
mkdirSync(OUT, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...args) => console.log("[e2e]", ...args);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"],
  defaultViewport: { width: 1440, height: 1000 },
});

const page = await browser.newPage();
page.setDefaultTimeout(60000);
page.setDefaultNavigationTimeout(90000);
page.on("dialog", (dialog) => dialog.accept());
const consoleErrors = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
page.on("pageerror", (e) => consoleErrors.push(e.message));
page.on("response", (res) => {
  if (res.status() >= 400) console.log("[http]", res.status(), res.url());
});

const clickText = async (selector, text) => {
  const ok = await page.$$eval(
    selector,
    (nodes, label) => {
      const node = nodes.find((n) => n.textContent?.trim().includes(label) && n.offsetParent !== null);
      if (node) node.click();
      return Boolean(node);
    },
    text,
  );
  if (!ok) throw new Error(`Could not find ${selector} with text “${text}”`);
  await wait(500);
  return ok;
};

// --- Login -----------------------------------------------------------------
await page.goto("http://localhost:3000/login", { waitUntil: "networkidle0" });
await page.type("#email", "demo@khmervows.com");
await page.type("#password", "Demo1234!");
await Promise.all([
  page.waitForFunction(() => location.pathname === "/dashboard", { timeout: 20000 }),
  page.click("button[type=submit]"),
]);
log("signed in");

// Clean up invitations left behind by a previous failed run.
await page.evaluate(async () => {
  const res = await fetch("/api/invitations");
  const data = await res.json();
  for (const invitation of data.invitations ?? []) {
    if (invitation.title.startsWith("E2E") || invitation.groom?.name === "Dara Test") {
      await fetch(`/api/invitations/${invitation.id}`, { method: "DELETE" });
    }
  }
});

// --- Upload validation ------------------------------------------------------
const fakeUploadStatus = await page.evaluate(async () => {
  const form = new FormData();
  form.append("kind", "image");
  form.append("file", new File(["not really an image"], "fake.jpg", { type: "image/jpeg" }));
  const response = await fetch("/api/upload", { method: "POST", body: form });
  return response.status;
});
if (fakeUploadStatus !== 415) {
  throw new Error(`Fake image upload should be rejected with 415, got ${fakeUploadStatus}`);
}
log("fake upload rejected with 415");

// --- Create invitation ------------------------------------------------------
await page.goto("http://localhost:3000/dashboard/new", { waitUntil: "networkidle0" });
await page.type("#groom", "Dara Test");
await page.type("#bride", "Neang Test");
log("filled couple names");
await clickText("button", "Create & open editor");
await page.waitForFunction(() => location.pathname.startsWith("/editor/"), { timeout: 30000 });
await wait(1500);
const editorUrl = page.url();
const invitationId = editorUrl.split("/editor/")[1];
log("editor opened", invitationId);

// --- Edit title + autosave --------------------------------------------------
await page.focus("#gen-title");
await page.keyboard.down("Control");
await page.keyboard.press("A");
await page.keyboard.up("Control");
await page.type("#gen-title", "E2E Wedding Updated");
await page.waitForFunction(
  () =>
    /Saved|All changes saved/.test(
      document.querySelector("button[title='Save now']")?.textContent ?? "",
    ),
  { timeout: 40000 },
);
const savedLabel = await page.$eval("button[title='Save now']", (el) => el.textContent);
log("save indicator:", savedLabel?.trim());
await page.reload({ waitUntil: "networkidle0" });
await wait(1200);
const titleValue = await page.$eval("#gen-title", (el) => el.value);
if (titleValue !== "E2E Wedding Updated") throw new Error(`Autosave failed: got “${titleValue}”`);
log("autosave persisted title");

// --- Photo upload -----------------------------------------------------------
await clickText("button", "Photos & gallery");
await wait(700);
const imageInput = await page.$("input[type=file][multiple]");
await imageInput.uploadFile(join(process.cwd(), "public", "images", "demo", "og-default.jpg"));
await page.waitForFunction(
  () => document.querySelectorAll('img[alt^="Gallery photograph"]').length > 0,
  { timeout: 30000 },
);
await page.waitForFunction(
  () => (document.querySelector("button[title='Save now']")?.textContent ?? "").includes("Saved"),
  { timeout: 20000 },
);
log("photo uploaded and saved");
await page.screenshot({ path: join(OUT, "30-e2e-photos.png") });

// --- Music upload -----------------------------------------------------------
await clickText("button", "Background music");
await wait(500);
const audioInput = await page.$("input[type=file][accept*='audio']");
await audioInput.uploadFile(join(process.cwd(), "public", "audio", "khmer-dreams.wav"));
await page.waitForFunction(
  () => document.body.textContent?.includes("khmer-dreams.wav"),
  { timeout: 30000 },
);
await wait(1800);
log("music uploaded");

const detail = await page.evaluate(async (id) => {
  const res = await fetch(`/api/invitations/${id}`);
  return res.json();
}, invitationId);
log("photos:", detail.invitation?.photos?.length, "music:", detail.invitation?.music?.url);

const mediaCheck = await page.evaluate(async (invitation) => {
  const photoUrl = invitation.photos?.[0]?.url;
  const musicUrl = invitation.music?.url;
  const photoRes = photoUrl ? await fetch(photoUrl) : null;
  const musicRes = musicUrl ? await fetch(musicUrl, { headers: { Range: "bytes=0-99" } }) : null;
  return {
    photoStatus: photoRes?.status,
    photoType: photoRes?.headers.get("content-type"),
    musicStatus: musicRes?.status,
    musicType: musicRes?.headers.get("content-type"),
    contentRange: musicRes?.headers.get("content-range"),
  };
}, detail.invitation);
log("media check", JSON.stringify(mediaCheck));
if (mediaCheck.photoStatus !== 200) throw new Error("Uploaded photograph is not served");
if (mediaCheck.musicStatus !== 206 || !mediaCheck.contentRange) {
  throw new Error("Uploaded music is not served with range support");
}

// --- Publish ----------------------------------------------------------------
await page.$$eval("button", (nodes) => {
  const button = nodes.find((n) => n.textContent?.trim() === "Publish" && n.offsetParent !== null);
  button?.click();
});
await page.waitForFunction(
  () => document.body.textContent?.includes("Published! Your invitation is now live."),
  { timeout: 30000 },
);
log("published");

const published = await page.evaluate(async (id) => {
  const res = await fetch(`/api/invitations/${id}`);
  return res.json();
}, invitationId);
const slug = published.invitation.slug;
if (published.invitation.status !== "published") throw new Error("Status is not published");
log("public slug", slug);

// --- Public invitation + RSVP ----------------------------------------------
const publicPage = await browser.newPage();
publicPage.setDefaultTimeout(60000);
publicPage.setDefaultNavigationTimeout(90000);
await publicPage.goto(`http://localhost:3000/invitation/${slug}`, { waitUntil: "networkidle0" });
await wait(800);
await publicPage.$$eval("button", (nodes) => {
  const button = nodes.find((n) => n.textContent?.includes("សូមចូលរួម"));
  button?.click();
});
await wait(1200);
await publicPage.screenshot({ path: join(OUT, "31-e2e-public.png") });

await publicPage.evaluate(() => {
  const rsvp = Array.from(document.querySelectorAll("section")).find((s) => s.id === "section-rsvp");
  rsvp?.scrollIntoView();
});
await wait(700);
await publicPage.type('input[placeholder="Sok Chanthou"]', "E2E Guest");
await publicPage.type('input[placeholder="+855 12 345 678"]', "+855 12 999 888");
await publicPage.type("textarea[placeholder='Congratulations!']", "Automated end-to-end test response.");
await publicPage.$$eval("button", (nodes) => {
  const button = nodes.find((n) => n.textContent?.includes("ផ្ញើការឆ្លើយតប"));
  button?.click();
});
await publicPage.waitForFunction(
  () => document.body.textContent?.includes("អរគុណ") && document.body.textContent?.includes("រក្សាទុក"),
  { timeout: 30000 },
);
log("RSVP submitted");
await publicPage.screenshot({ path: join(OUT, "32-e2e-rsvp.png") });

// --- Guest page -------------------------------------------------------------
await page.goto(`http://localhost:3000/dashboard/invitations/${invitationId}/guests`, {
  waitUntil: "networkidle0",
});
await wait(800);
const guestSeen = await page.evaluate(() => document.body.textContent?.includes("E2E Guest"));
if (!guestSeen) throw new Error("RSVP did not appear on the guest manager");
log("RSVP visible in guest manager");

// --- Admin ------------------------------------------------------------------
const adminContext = await browser.createBrowserContext();
const adminPage = await adminContext.newPage();
adminPage.setDefaultTimeout(60000);
adminPage.setDefaultNavigationTimeout(90000);
await adminPage.goto("http://localhost:3000/login", { waitUntil: "networkidle0" });
await adminPage.type("#email", "admin@khmervows.com");
await adminPage.type("#password", "Admin1234!");
await Promise.all([
  adminPage.waitForFunction(() => location.pathname === "/dashboard", { timeout: 30000 }),
  adminPage.click("button[type=submit]"),
]);
await adminPage.goto("http://localhost:3000/admin", { waitUntil: "networkidle0" });
await wait(1000);
await adminPage.screenshot({ path: join(OUT, "33-e2e-admin.png") });
const adminOk = await adminPage.evaluate(() => document.body.textContent?.includes("Platform"));
if (!adminOk) throw new Error("Admin console did not render");
log("admin console rendered");

// --- Cleanup ----------------------------------------------------------------
await page.evaluate(
  async ({ id, photoUrls }) => {
    await fetch(`/api/invitations/${id}`, { method: "DELETE" });
    for (const url of photoUrls) {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
    }
  },
  {
    id: invitationId,
    photoUrls: [detail.invitation?.photos?.slice(-1)?.[0]?.url, detail.invitation?.music?.url].filter(
      (url) => url?.startsWith("/uploads/"),
    ),
  },
);
log("test invitation cleaned up");

if (consoleErrors.length) {
  console.log("Console errors:\n" + consoleErrors.join("\n"));
} else {
  log("no console errors");
}

await browser.close();
log("ALL E2E CHECKS PASSED");
