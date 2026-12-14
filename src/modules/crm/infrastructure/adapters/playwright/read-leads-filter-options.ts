import type { Page } from "playwright";

const LEADS_FILTER_BUTTON_SELECTOR =
  "body > div.v4-sidebar-layout > div.v4-sidebar-inset > main > div > div > " +
  "div.flex.min-h-0.flex-1.flex-col > " +
  "div.mb-6.flex.flex-wrap.items-center.justify-between.gap-x-3.gap-y-3 > " +
  "div.flex.shrink-0.flex-wrap.items-center.gap-3 > " +
  "div.flex.h-10.box-border.items-stretch.border.border-border.rounded-md.\\*\\*\\:border-none > " +
  "div > button";

const FILTER_POPOVER_SELECTOR = '[role="dialog"][aria-modal="false"]:visible';

export async function readLeadsFilterOptions(page: Page): Promise<string[]> {
  const button = page.locator(LEADS_FILTER_BUTTON_SELECTOR).first();
  await button.click();

  const popover = page.locator(FILTER_POPOVER_SELECTOR).first();
  await popover.waitFor({ state: "visible" });

  const options = await popover.getByRole("menuitem").allTextContents();
  return options.map((text) => text.trim()).filter((text) => text.length > 0);
}
