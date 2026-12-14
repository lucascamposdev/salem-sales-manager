import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  chromium,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type Page,
} from "playwright";
import type { CrmSessionStore } from "../../persistence/crm-session-store";
import { dismissCenterModal } from "./dismiss-center-modal";
import { waitForManualLoginConfirmation as waitForManualLoginConfirmationWinForms } from "./login-confirmation-window";

function resolveBundledExecutablePath(folderPrefix: string, relativeExecutablePath: string): string | undefined {
  const resourcesPath = process.resourcesPath;
  if (!resourcesPath) {
    return undefined;
  }

  const browsersDir = join(resourcesPath, "ms-playwright");
  if (!existsSync(browsersDir)) {
    return undefined;
  }

  const folder = readdirSync(browsersDir).find((name) => name.startsWith(folderPrefix));
  if (!folder) {
    return undefined;
  }

  return join(browsersDir, folder, relativeExecutablePath);
}

function headlessExecutablePath(): string | undefined {
  return resolveBundledExecutablePath("chromium_headless_shell-", join("chrome-headless-shell-win64", "chrome-headless-shell.exe"));
}

function headedExecutablePath(): string | undefined {
  return resolveBundledExecutablePath("chromium-", join("chrome-win64", "chrome.exe"));
}

function launchOptions(headless: boolean, executablePath: string | undefined): Parameters<typeof chromium.launch>[0] {
  return executablePath ? { headless, executablePath } : { headless };
}

export type LoginConfirmationWaiter = (checkSuccess: () => boolean) => Promise<void>;

export type NotifyLoginRequired = () => void;

export const CRM_LEADS_URL = "https://mktlab.app/crm/leads";

const PAGE_GOTO_MAX_ATTEMPTS = 3;
const PAGE_GOTO_RETRY_DELAY_MS = 1500;

export interface CrmConnection {
  browser: Browser;
  context: BrowserContext;
  page: Page;
  didLogin: boolean;
}

function isLoginRedirect(url: string): boolean {
  return new URL(url).pathname.startsWith("/signin");
}

function isCrmLeadsPage(url: string): boolean {
  const parsed = new URL(url);
  const expected = new URL(CRM_LEADS_URL);
  return parsed.origin === expected.origin && parsed.pathname.startsWith(expected.pathname);
}

async function openLeadsPage(context: BrowserContext): Promise<Page> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= PAGE_GOTO_MAX_ATTEMPTS; attempt++) {
    const page = await context.newPage();
    try {
      await page.goto(CRM_LEADS_URL, { waitUntil: "domcontentloaded" });
      return page;
    } catch (error) {
      lastError = error;
      await page.close().catch(() => {});
      console.error(
        `[crm-connection] page.goto falhou na tentativa ${attempt}/${PAGE_GOTO_MAX_ATTEMPTS}, tentando novamente:`,
        error,
      );
      if (attempt < PAGE_GOTO_MAX_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, PAGE_GOTO_RETRY_DELAY_MS));
      }
    }
  }

  throw lastError;
}

async function waitForFreshAccessToken(context: BrowserContext, timeoutMs = 15000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const cookies = await context.cookies();
    if (cookies.some((cookie) => cookie.name === "mktlab_accessToken")) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

export async function ensureCrmConnection(
  sessionStore: CrmSessionStore,
  waitForManualLoginConfirmation: LoginConfirmationWaiter = waitForManualLoginConfirmationWinForms,
  notifyLoginRequired: NotifyLoginRequired = () => {},
): Promise<CrmConnection> {
  const savedState = sessionStore.load();
  const contextOptions: BrowserContextOptions = savedState
    ? { storageState: JSON.parse(savedState) as NonNullable<BrowserContextOptions["storageState"]> }
    : {};

  let browser: Browser | null = null;

  try {
    browser = await chromium.launch(launchOptions(true, headlessExecutablePath()));
    let context = await browser.newContext(contextOptions);
    let page = await openLeadsPage(context);
    let didLogin = false;

    if (isLoginRedirect(page.url())) {
      didLogin = true;
      notifyLoginRequired();
      await context.close();
      await browser.close();

      browser = await chromium.launch(launchOptions(false, headedExecutablePath()));
      context = await browser.newContext(contextOptions);
      const headedPage = await openLeadsPage(context);

      await waitForManualLoginConfirmation(() => isCrmLeadsPage(headedPage.url()));
      await waitForFreshAccessToken(context);

      const refreshedState = await context.storageState();
      sessionStore.save(JSON.stringify(refreshedState));

      await context.close();
      await browser.close();

      browser = await chromium.launch(launchOptions(true, headlessExecutablePath()));
      context = await browser.newContext({ storageState: refreshedState });
      page = await openLeadsPage(context);
    }

    await dismissCenterModal(page);

    return { browser, context, page, didLogin };
  } catch (error) {
    if (browser) {
      await browser.close().catch(() => {});
    }
    throw error;
  }
}
