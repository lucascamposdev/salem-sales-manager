import type { Page } from "playwright";

const MODAL_SELECTOR = '[role="dialog"][aria-modal="true"]:visible';

export async function dismissCenterModal(page: Page, timeoutMs = 5000): Promise<boolean> {
  const modal = page.locator(MODAL_SELECTOR).first();
  const appeared = await modal
    .waitFor({ state: "visible", timeout: timeoutMs })
    .then(() => true)
    .catch(() => false);

  if (!appeared) {
    return false;
  }

  const closeButton = modal.getByRole("button", { name: /fechar/i });
  if (await closeButton.count()) {
    await closeButton.first().click();
  } else {
    await page.keyboard.press("Escape");
  }

  await modal.waitFor({ state: "hidden", timeout: timeoutMs }).catch(() => undefined);
  return true;
}
