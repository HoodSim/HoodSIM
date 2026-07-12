/**
 * Real-browser smoke test for the site. Drives the system Chrome via
 * playwright-core (no browser download). Run the dev server first:
 *
 *   npm run dev          # in another terminal
 *   npm run smoke
 *
 * Env: SMOKE_URL (default http://localhost:8000), CHROME_PATH.
 * Screenshots land in frontend/.smoke/ (gitignored).
 */
import { mkdirSync } from "fs";
import { fileURLToPath } from "url";
import { chromium } from "playwright-core";

const OUT = fileURLToPath(new URL("../.smoke/", import.meta.url));
mkdirSync(OUT, { recursive: true });
const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const BASE = process.env.SMOKE_URL ?? "http://localhost:8000";

const results = [];
const check = (name, ok, extra = "") =>
  results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);

const browser = await chromium.launch({ executablePath: CHROME, headless: true });

// --- Desktop: hero, CA click WITHOUT scrolling, nav without hash ---
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600); // hydration

  const h1 = page.locator("h1");
  check(
    "hero H1 visible",
    (await h1.getAttribute("aria-label")) === "No name. Full bars."
  );

  // Two CA pills now: hero + token section.
  check(
    "CA buttons present (hero + token section)",
    (await page.getByRole("button", { name: /Copy contract address/i }).count()) === 2
  );
  // Hero CA button must be hit-testable at scroll position 0 (was buried
  // under the parallax card rows before the z-fix).
  const ca = page.getByRole("button", { name: /Copy contract address/i }).first();
  const caHit = await ca.evaluate((btn) => {
    const r = btn.getBoundingClientRect();
    const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return !!el && (el === btn || btn.contains(el));
  });
  check("CA button hit-testable at scroll 0 (no scroll needed)", caHit);
  check("page not scrolled", (await page.evaluate(() => window.scrollY)) === 0);

  await ca.click();
  const toast = page.getByText("Contract Address TBA", { exact: true });
  const toastShown = await toast
    .waitFor({ state: "visible", timeout: 2000 })
    .then(() => true)
    .catch(() => false);
  check("toast appears after copy", toastShown);
  let clip = "";
  try {
    clip = await page.evaluate(() => navigator.clipboard.readText());
  } catch {
    clip = "(read blocked)";
  }
  check("clipboard contains TBA", clip === "TBA", `got "${clip}"`);

  // Header reveals on scroll; nav click scrolls WITHOUT writing a hash.
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(500);
  const header = page.locator("header");
  check(
    "header reveals on scroll",
    parseFloat(await header.evaluate((el) => getComputedStyle(el).opacity)) > 0.8
  );
  await page
    .locator("header")
    .getByRole("link", { name: "How it works" })
    .click();
  await page.waitForTimeout(900);
  const { hash, pathname, howTop } = await page.evaluate(() => ({
    hash: window.location.hash,
    pathname: window.location.pathname,
    howTop: document.querySelector("section#how").getBoundingClientRect().top,
  }));
  check("nav click adds no #hash to URL", hash === "" && pathname === "/", `url="${pathname}${hash}"`);
  check("nav click scrolled to section", Math.abs(howTop) < 200, `top=${Math.round(howTop)}`);

  // CTA points at /app
  const ctaHref = await page
    .getByRole("link", { name: "Get eSIM" })
    .first()
    .getAttribute("href");
  check("Get eSIM links to /app", ctaHref === "/app", `href=${ctaHref}`);

  // Header socials: X + Telegram
  check(
    "header has X + Telegram",
    (await page.locator('header a[href="https://x.com/hoodsimcc"]').count()) === 1 &&
      (await page.locator('header a[href="https://t.me/HoodSIM"]').count()) === 1
  );

  // Sections + cards
  for (const id of ["features", "how", "token", "destinations"]) {
    check(`section #${id} present`, (await page.locator(`section#${id}`).count()) === 1);
  }

  // $SIM token section: nav order, benefits, guardrail disclaimer
  const navLabels = await page
    .locator("header nav a")
    .allInnerTexts()
    .then((t) => t.map((s) => s.trim()));
  check(
    "nav has Token immediately left of Destinations",
    navLabels.indexOf("Token") !== -1 &&
      navLabels.indexOf("Token") === navLabels.indexOf("Destinations") - 1,
    navLabels.join(" | ")
  );
  check(
    "token section heading",
    (await page.getByRole("heading", { name: "Hold $SIM. Pay less." }).count()) === 1
  );
  for (const b of ["Pay in $SIM", "Cashback", "Stake for data", "Buyback & burn"]) {
    check(`token benefit: ${b}`, (await page.getByRole("heading", { name: b }).count()) === 1);
  }
  check(
    "token disclaimer shipped (not an investment)",
    (await page.getByText("Utility token — access and discounts, not an investment.").count()) === 1
  );
  check(
    "token anti-fake line",
    (await page.getByText(/Announced on @hoodsimcc first/).count()) === 1
  );
  check("15 plan cards", (await page.locator("img[src^='/cards/']").count()) === 15);

  // Pointer transparency: a point over the hero area but off the text must
  // hit a plan card, not the header box (regression: z-20 header swallowed
  // hover/clicks on the cards behind it).
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const hitsCard = await page.evaluate(() => {
    // probe the visible centers of cards that sit behind the hero copy
    return ["europe", "global"].every((slug) => {
      const card = document
        .querySelector(`img[src='/cards/${slug}.svg']`)
        ?.closest("div[class*='group/product']");
      if (!card) return false;
      const r = card.getBoundingClientRect();
      const el = document.elementFromPoint(
        Math.min(Math.max(r.x + r.width / 2, 0), innerWidth - 1),
        Math.min(Math.max(r.y + r.height / 2, 0), innerHeight - 1)
      );
      return !!el?.closest("[class*='group/product']");
    });
  });
  check("hero copy layer is pointer-transparent (cards hoverable)", hitsCard);

  // Row gaps must be uniform (regression: space-x-reverse collapsed one
  // pair). Measure with the 3D rotation settled (scrolled state).
  await page.evaluate(() => window.scrollTo(0, 1600));
  await page.waitForTimeout(1600); // springs settle
  const gaps = await page.evaluate(() => {
    const cards = ["south-korea", "indonesia", "vietnam", "india", "argentina"].map(
      (s) => document.querySelector(`img[src='/cards/${s}.svg']`)?.closest("div[class*='group/product']")
    );
    if (cards.some((el) => !el)) return null;
    const rects = cards.map((el) => el.getBoundingClientRect()).sort((a, b) => a.x - b.x);
    const out = [];
    for (let i = 1; i < rects.length; i++) out.push(Math.round(rects[i].x - rects[i - 1].x - rects[i - 1].width));
    return out;
  });
  check(
    "third-row card gaps uniform",
    Array.isArray(gaps) && Math.max(...gaps) - Math.min(...gaps) <= 2,
    `gaps=${JSON.stringify(gaps)}`
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  // Footer: columns, socials, legal links, disclaimer — and NO Cryptorefills line
  const footer = page.locator("footer");
  check(
    "footer has Terms/Privacy/Support links",
    (await footer.locator('a[href="/terms"]').count()) === 1 &&
      (await footer.locator('a[href="/privacy"]').count()) === 1 &&
      (await footer.locator('a[href="/support"]').count()) === 1
  );
  check(
    "footer has X + Telegram + GitHub, email below icons",
    (await footer.locator('a[href="https://x.com/hoodsimcc"]').count()) === 1 &&
      (await footer.locator('a[href="https://t.me/HoodSIM"]').count()) === 1 &&
      (await footer.locator('a[href="https://github.com/HoodSim"]').count()) === 1 &&
      (await footer.evaluate(() => {
        const gh = document.querySelector('footer a[href="https://github.com/HoodSim"]');
        const email = document.querySelector('footer a[href^="mailto:"]');
        return !!gh && !!email &&
          email.getBoundingClientRect().top > gh.getBoundingClientRect().bottom - 1;
      }))
  );
  check(
    "footer has independence disclaimer",
    (await footer.getByText(/Not affiliated with, endorsed by/).count()) === 1
  );
  check(
    "landing page has NO Cryptorefills mention",
    !/cryptorefills/i.test(await page.locator("body").innerText())
  );
  check(
    "footer has copyright",
    (await footer.getByText("© 2026 HoodSIM").count()) === 1
  );

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}footer.png` });

  check("no console/page errors", errors.length === 0, errors.join(" | ").slice(0, 300));
  await context.close();
}

// --- Subpages: /terms, /privacy, /support, /app ---
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const resTerms = await page.goto(`${BASE}/terms`, { waitUntil: "domcontentloaded" });
  check("/terms returns 200", resTerms?.status() === 200);
  check(
    "/terms renders ToS",
    (await page.getByRole("heading", { name: "Terms of Service" }).count()) === 1 &&
      (await page.getByText(/Robinhood Markets, Inc\./).count()) >= 1
  );
  check(
    "/terms header always visible",
    parseFloat(await page.locator("header").evaluate((el) => getComputedStyle(el).opacity)) > 0.8
  );
  // Subpage header nav: Home / Support / Whitepaper / ToS / Privacy
  const headerNav = page.locator("header");
  check(
    "subpage header nav has Home/Support/Whitepaper/ToS/Privacy",
    (await headerNav.locator('a[href="/"]', { hasText: "Home" }).count()) === 1 &&
      (await headerNav.locator('a[href="/support"]').count()) === 1 &&
      (await headerNav.locator('a[href="/whitepaper"]').count()) === 1 &&
      (await headerNav.locator('a[href="/terms"]').count()) === 1 &&
      (await headerNav.locator('a[href="/privacy"]').count()) === 1
  );
  await page.screenshot({ path: `${OUT}terms.png` });

  const resPrivacy = await page.goto(`${BASE}/privacy`, { waitUntil: "domcontentloaded" });
  check("/privacy returns 200", resPrivacy?.status() === 200);
  check(
    "/privacy renders policy",
    (await page.getByRole("heading", { name: "Privacy Policy" }).count()) === 1 &&
      (await page.getByText("Information We Never Collect").count()) === 1
  );

  const resWp = await page.goto(`${BASE}/whitepaper`, { waitUntil: "domcontentloaded" });
  check("/whitepaper returns 200", resWp?.status() === 200);
  check(
    "/whitepaper renders",
    (await page.getByRole("heading", { name: "HoodSIM Whitepaper" }).count()) === 1 &&
      (await page.getByText("The $SIM Token").count()) >= 1 &&
      (await page.getByText(/not an investment/).count()) >= 1 &&
      (await page.getByText(/Not affiliated with, endorsed by/).count()) >= 1
  );
  check(
    "/whitepaper has no Cryptorefills mention",
    !/cryptorefills/i.test(await page.locator("body").innerText())
  );
  await page.screenshot({ path: `${OUT}whitepaper.png` });

  const resSupport = await page.goto(`${BASE}/support`, { waitUntil: "domcontentloaded" });
  check("/support returns 200", resSupport?.status() === 200);
  check(
    "/support lists email",
    (await page.locator('a[href="mailto:team@hoodsim.cc"]').count()) >= 1
  );
  check(
    "/support has Telegram + X cards",
    (await page.getByText("@HoodSIM", { exact: true }).count()) >= 1 &&
      (await page.getByText("@hoodsimcc", { exact: true }).count()) >= 1
  );
  const faqButtons = page.locator("main button[aria-controls]");
  const faqCount = await faqButtons.count();
  check("/support FAQ has 7 items", faqCount === 7, `got ${faqCount}`);
  // FAQ: opens with delivery answer, and only ONE question open at a time
  await faqButtons.filter({ hasText: "Who's behind delivery?" }).click();
  await page.waitForTimeout(450);
  check(
    "FAQ delivery answer opens (partner unnamed)",
    (await page.getByText(/licensed fulfillment partner/).count()) >= 1 &&
      !/cryptorefills/i.test(await page.locator("body").innerText())
  );
  await faqButtons.filter({ hasText: "What tokens can I pay with?" }).click();
  await page.waitForTimeout(450);
  const openCount = await page.locator('button[aria-controls][aria-expanded="true"]').count();
  check("FAQ single-open (only one expanded)", openCount === 1, `open=${openCount}`);
  check(
    "email channel card links to ticket form",
    (await page.locator('a[href="/support/ticket"]').count()) >= 1
  );
  await page.screenshot({ path: `${OUT}support.png`, fullPage: true });

  // Ticket form: fill, submit, success with HS- reference
  await page.goto(`${BASE}/support/ticket`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  await page.fill("#ticket-email", "traveler@example.com");
  await page.fill("#ticket-message", "eSIM will not activate on my device.");
  await page.getByRole("button", { name: "Send ticket" }).click();
  const sent = await page
    .getByText("Ticket sent.", { exact: true })
    .waitFor({ state: "visible", timeout: 4000 })
    .then(() => true)
    .catch(() => false);
  const ref = sent ? await page.locator("span.font-mono.text-volt").innerText().catch(() => "") : "";
  check("ticket form submits (simulated)", sent);
  check("ticket reference issued", /^HS-[A-Z0-9]{6}$/.test(ref), ref);
  await page.screenshot({ path: `${OUT}ticket.png` });

  // Next 16 scroll-behavior opt-in must be on <html> (review finding)
  check(
    "html has data-scroll-behavior=smooth",
    (await page.evaluate(() => document.documentElement.dataset.scrollBehavior)) === "smooth"
  );

  // Footer section links from a subpage must land on the section, not page top
  await page.goto(`${BASE}/support`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(600);
  await page
    .locator("footer")
    .getByRole("link", { name: "Destinations" })
    .click();
  await page.waitForFunction(
    () => window.location.pathname === "/" && !!document.querySelector("section#destinations"),
    { timeout: 5000 }
  );
  await page.waitForTimeout(1200); // allow smooth scroll to settle
  const destTop = await page.evaluate(
    () => document.querySelector("section#destinations").getBoundingClientRect().top
  );
  check(
    "footer section link from /support lands on #destinations",
    Math.abs(destTop) < 300,
    `top=${Math.round(destTop)}`
  );

  await page.close();
}

// --- /app wallet flow: mock EIP-1193/6963 provider drives the real UI ---
{
  const MOCK_ADDRESS = "0x1111222233334444555566667777888899990000";
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  await context.addInitScript(`(() => {
    let connected = false;
    const provider = {
      isMetaMask: true,
      request: async ({ method }) => {
        switch (method) {
          case "eth_requestAccounts": connected = true; return ["${MOCK_ADDRESS}"];
          case "eth_accounts": return connected ? ["${MOCK_ADDRESS}"] : [];
          case "eth_chainId": return "0x1237"; // Robinhood Chain 4663
          case "wallet_switchEthereumChain":
          case "wallet_addEthereumChain": return null;
          case "wallet_revokePermissions": connected = false; return null;
          case "wallet_requestPermissions":
          case "wallet_getPermissions":
            return connected ? [{ parentCapability: "eth_accounts" }] : [];
          default: return null;
        }
      },
      on: () => {},
      removeListener: () => {},
    };
    window.ethereum = provider;
    const info = Object.freeze({
      uuid: "11111111-2222-3333-4444-555566667777",
      name: "MockMask",
      icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4=",
      rdns: "io.mockmask",
    });
    const announce = () => window.dispatchEvent(
      new CustomEvent("eip6963:announceProvider", { detail: Object.freeze({ info, provider }) })
    );
    window.addEventListener("eip6963:requestProvider", announce);
    announce();
  })();`);
  const page = await context.newPage();

  const resApp = await page.goto(`${BASE}/app`, { waitUntil: "domcontentloaded" });
  check("/app returns 200", resApp?.status() === 200);
  check(
    "/app renders store preview",
    (await page.getByText("The store, before the store.").count()) === 1
  );
  check(
    "/app has NO Cryptorefills mention",
    !/cryptorefills/i.test(await page.locator("body").innerText())
  );
  await page.waitForTimeout(700); // hydration

  // App header: Dashboard / History / $SIM (greyed), no Get eSIM, 0x00000
  const appHeader = page.locator("header");
  check(
    "app header nav is Dashboard/History/$SIM",
    (await appHeader.getByText("Dashboard").count()) === 1 &&
      (await appHeader.getByText("History").count()) === 1 &&
      (await appHeader.getByText("$SIM", { exact: true }).count()) === 1
  );
  const simGreyed = await appHeader
    .getByText("$SIM", { exact: true })
    .evaluate((el) => el.getAttribute("aria-disabled") === "true" && getComputedStyle(el).cursor === "not-allowed");
  check("app header $SIM is greyed out/disabled", simGreyed);
  check("app header has no Get eSIM", (await appHeader.getByText("Get eSIM").count()) === 0);
  check("app header shows 0x00000 when disconnected", (await appHeader.getByText("0x00000").count()) === 1);

  // Disconnected: fullscreen gate — viewport-blurring overlay (header
  // included), page scroll locked, modal centered in the viewport.
  // Wait for hydration to mount the gate (first dev-mode hit compiles).
  await page.waitForSelector('[role="dialog"]', { timeout: 20000 });
  const gate = await page.evaluate(() => {
    const overlay = [...document.querySelectorAll("div")].find(
      (d) =>
        typeof d.className === "string" &&
        d.className.includes("backdrop-blur") &&
        getComputedStyle(d).position === "fixed"
    );
    const dialog = document.querySelector('[role="dialog"]');
    const r = dialog?.getBoundingClientRect();
    return {
      overlay: !!overlay,
      overlayCoversHeader: !!overlay && overlay.getBoundingClientRect().top <= 0,
      bodyLocked: getComputedStyle(document.body).overflow === "hidden",
      inert: !!document.querySelector("main [inert]"),
      centered: !!r && Math.abs(r.top + r.height / 2 - innerHeight / 2) < 200,
    };
  });
  check(
    "gate overlay blurs full viewport (incl. header)",
    gate.overlay && gate.overlayCoversHeader,
    JSON.stringify(gate)
  );
  check("page scroll locked while disconnected", gate.bodyLocked);
  check("store content inert while disconnected", gate.inert);
  check("connect modal centered in viewport", gate.centered, JSON.stringify(gate));
  const mockBtn = page.getByRole("button", { name: /MockMask/ });
  check("connect modal lists injected provider (MockMask)", (await mockBtn.count()) === 1);
  await page.screenshot({ path: `${OUT}app-locked.png` });

  // Connect → modal gone, unblurred, header shows abbreviated address
  await mockBtn.click();
  const shortAddr = "0x1111…0000";
  const connectedBtn = appHeader.getByRole("button", { name: new RegExp(shortAddr) });
  const connectedOk = await connectedBtn
    .waitFor({ state: "visible", timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  check("header shows abbreviated pubkey after connect", connectedOk);
  await page.waitForTimeout(400);
  const unlocked = await page.evaluate(() => ({
    inert: !!document.querySelector("main [inert]"),
    bodyLocked: getComputedStyle(document.body).overflow === "hidden",
  }));
  check("dashboard interactive after connect", !unlocked.inert);
  check("page scroll unlocked after connect", !unlocked.bodyLocked);
  check(
    "connect modal gone after connect",
    (await page.getByRole("button", { name: /MockMask/ }).count()) === 0
  );

  // Store E2E while connected: plan → device → quote → pay → delivered QR
  await page.getByRole("button", { name: /United States/ }).click();
  await page.getByText("My device supports eSIM and is carrier-unlocked").click();
  await page.getByRole("button", { name: "Lock quote" }).click();
  const clock = await page
    .getByText(/^4:5\d$/)
    .waitFor({ state: "visible", timeout: 3000 })
    .then(() => true)
    .catch(() => false);
  check("dashboard: quote locks with 5:00 countdown", clock);
  await page.getByRole("button", { name: "Pay", exact: true }).click();
  const deliveredQr = await page
    .getByText("Demo QR — real activations at launch.")
    .waitFor({ state: "visible", timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  check("dashboard: order timeline reaches Delivered + QR", deliveredQr);
  await page.screenshot({ path: `${OUT}app-delivered.png` });

  // Wallet menu: full address copy, explorer link, red disconnect
  await connectedBtn.click();
  const menu = page.getByRole("menu");
  check("wallet menu shows full address", (await menu.getByText(MOCK_ADDRESS).count()) === 1);
  const explorerHref = await menu.getByRole("menuitem", { name: /RobinhoodScan/ }).getAttribute("href");
  check(
    "explorer link points at Blockscout address page",
    explorerHref === `https://robinhoodchain.blockscout.com/address/${MOCK_ADDRESS}`,
    explorerHref ?? "(none)"
  );
  await menu.getByRole("menuitem", { name: "Copy address" }).click();
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  check("copy address puts full pubkey on clipboard", clip === MOCK_ADDRESS, clip);
  await page.screenshot({ path: `${OUT}app-wallet-menu.png` });

  // Disconnect: toast + redirect to landing + fully torn down
  // (the menu stays open after copying — click Disconnect directly)
  await page.waitForTimeout(350);
  const disconnectBtn = page.getByRole("menuitem", { name: "Disconnect" });
  if ((await disconnectBtn.count()) === 0) {
    await connectedBtn.click();
    await page.waitForTimeout(350);
  }
  await disconnectBtn.click();
  const toastShown = await page
    .getByText("Wallet disconnected", { exact: true })
    .waitFor({ state: "visible", timeout: 3000 })
    .then(() => true)
    .catch(() => false);
  check("disconnect toast shown", toastShown);
  const backHome = await page
    .waitForFunction(() => window.location.pathname === "/", { timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  check("disconnect redirects to landing page", backHome);

  // Return to /app: must be fully disconnected (no auto-reconnect)
  await page.goto(`${BASE}/app`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(900);
  check(
    "revisiting /app stays disconnected (0x00000 + modal back)",
    (await page.locator("header").getByText("0x00000").count()) === 1 &&
      (await page.getByRole("button", { name: /MockMask/ }).count()) === 1
  );
  const reGate = await page.evaluate(() => ({
    inert: !!document.querySelector("main [inert]"),
    bodyLocked: getComputedStyle(document.body).overflow === "hidden",
  }));
  check("dashboard re-gated after disconnect", reGate.inert && reGate.bodyLocked);

  await context.close();
}

// --- Reduced motion + mobile floor ---
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  const collapsed = await page
    .waitForFunction(() => !document.querySelector('[class*="h-[300vh]"]'), { timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  check("reduced-motion: 300vh stage collapses", collapsed);
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);
  const hasHScroll = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1
  );
  check("360px landing: no horizontal scroll", !hasHScroll);
  await page.goto(`${BASE}/support`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  const hasHScrollSupport = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1
  );
  check("360px support: no horizontal scroll", !hasHScrollSupport);
  await page.close();
}

await browser.close();
console.log(results.join("\n"));
const failed = results.filter((r) => r.startsWith("FAIL"));
process.exit(failed.length ? 1 : 0);
