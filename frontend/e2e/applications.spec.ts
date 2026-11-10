import { test, expect } from "@playwright/test";

test("application lifecycle persists in the real backend and works on mobile", async ({
  page,
}) => {
  const company = `Browser test ${Date.now()}`;
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "A little progress. Every day." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "New application" }).click();
  await page.getByLabel("Company *").fill(company);
  await page.getByLabel("Job title *").fill("Ausbildung Developer");
  await page.getByLabel("Location", { exact: true }).fill("Berlin");
  await page.getByLabel("Status", { exact: true }).selectOption("Applied");
  await page.getByLabel("Application date").fill("2026-11-10");
  await page.getByLabel("Notes").fill("Created by a browser test.");
  await page.getByRole("button", { name: "Save application" }).click();
  await expect(page.getByRole("status")).toHaveText("Application saved.×");
  await page.reload();
  await page.getByRole("searchbox").fill(company);
  await expect(
    page.getByRole("button", { name: company, exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: `Edit ${company}`, exact: true })
    .click();
  await expect(page.getByLabel("Notes")).toHaveValue(
    "Created by a browser test.",
  );
  await page.getByLabel("Status", { exact: true }).selectOption("Interview");
  await page.getByRole("button", { name: "Save application" }).click();
  await expect(
    page.getByRole("dialog", { name: "Edit application" }),
  ).not.toBeVisible();
  await page.getByRole("button", { name: "Interview", exact: true }).click();
  await expect(
    page.getByRole("row").filter({ hasText: company }),
  ).toContainText("Interview");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("button", { name: `Edit ${company}`, exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Edit application" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", { name: "Edit application" }),
  ).not.toBeVisible();
  await page
    .getByRole("button", { name: `Delete ${company}`, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Keep application", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: company, exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: `Delete ${company}`, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Delete application", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Application deleted.");
  await page.reload();
  await page.getByRole("searchbox").fill(company);
  await expect(page.getByText("No matching applications")).toBeVisible();
});
