import { expect, test, type Page } from "./fixtures.ts";

const meta = (page: Page, property: string) =>
  page.locator(`meta[property="${property}"]`);

test("describes the overview for link previews", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Axon Ivy Market");
  await expect(meta(page, "og:title")).toHaveAttribute(
    "content",
    "Axon Ivy Market",
  );
  await expect(meta(page, "og:description")).toHaveAttribute(
    "content",
    /accelerate process automation/,
  );
  await expect(meta(page, "og:url")).toHaveAttribute(
    "content",
    "https://market.axonivy.com/",
  );
  await expect(meta(page, "og:image")).toHaveAttribute(
    "content",
    "https://market.axonivy.com/web-app-manifest-512x512.png",
  );
  await expect(meta(page, "og:locale")).toHaveAttribute("content", "en_US");
});

test("describes a product for link previews", async ({ page }) => {
  await page.goto("/de/product/portal/");
  await expect(page).toHaveTitle("Axon Ivy Portal | Axon Ivy Marktplatz");
  await expect(meta(page, "og:title")).toHaveAttribute(
    "content",
    "Axon Ivy Portal | Axon Ivy Marktplatz",
  );
  await expect(meta(page, "og:description")).toHaveAttribute(
    "content",
    /single-point-of-contact/,
  );
  await expect(meta(page, "og:url")).toHaveAttribute(
    "content",
    "https://market.axonivy.com/de/product/portal/",
  );
  await expect(meta(page, "og:image")).toHaveAttribute(
    "content",
    /^https:\/\/market\.axonivy\.com\/_astro\/logo\..+\.png$/,
  );
  await expect(meta(page, "og:locale")).toHaveAttribute("content", "de_DE");
});
