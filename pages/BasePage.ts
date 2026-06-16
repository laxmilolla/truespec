/**
 * BasePage.ts
 *
 * Base class for all page objects.
 * Selectors imported from repository/base.repo.ts — none defined here.
 */

import { Page, Locator } from '@playwright/test';
import { BaseRepo } from '../repository/base.repo';

export class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Dismiss the NIH warning modal if it appears.
   * Safe to call when modal is absent (short timeout, silent catch).
   */
  async dismissModalIfVisible(): Promise<void> {
    try {
      const btn = this.page.locator(BaseRepo.modal.continueBtn);
      await btn.waitFor({ state: 'visible', timeout: 5_000 });
      await btn.click();
      await btn.waitFor({ state: 'hidden', timeout: 5_000 });
    } catch {
      // Modal not present — continue
    }
  }

  async goto(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: 'networkidle' });
  }

  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  protected async scrollAndClick(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }
}
