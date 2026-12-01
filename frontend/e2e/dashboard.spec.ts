import { test, expect } from "@playwright/test";

for (const width of [1440, 390]) {
  test(`dashboard shortcuts and follow-up date work at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    let application = {
      id: 1,
      company: "Demo Company",
      position: "Developer",
      location: "Berlin",
      status: "Applied",
      applied_on: "2026-12-01",
      follow_up_on: null as string | null,
      job_url: null,
      notes: null,
    };
    await page.route("**/api/applications**", async (route) => {
      if (route.request().method() === "PUT") {
        application = { ...application, ...route.request().postDataJSON() };
        await route.fulfill({ json: { data: application } });
      } else {
        await route.fulfill({ json: { data: [application] } });
      }
    });
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Demo Company", exact: true }),
    ).toBeVisible();
    await page.getByRole("searchbox").fill("no match");
    await page
      .getByRole("button", { name: "View applied applications", exact: true })
      .click();
    await expect(page.getByRole("searchbox")).toHaveValue("");
    await expect(
      page.getByRole("button", { name: "Applied", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("heading", { name: /Your applications/ }),
    ).toBeFocused();
    await page
      .getByRole("button", { name: "Set follow-up for Demo Company" })
      .click();
    await expect(page.getByLabel("Follow-up date")).toBeFocused();
    await page.getByLabel("Follow-up date").fill("2026-12-15");
    await page.getByRole("button", { name: "Save application" }).click();
    await expect(
      page.getByRole("button", { name: "Change follow-up for Demo Company" }),
    ).toHaveText("15 Dec 2026");
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await expect(
      page.getByRole("button", { name: /15 Dec Demo Company/ }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Show rejected applications", exact: true })
      .focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("No matching applications")).toBeVisible();
    await page
      .getByRole("navigation")
      .getByRole("button", { name: /Applications/ })
      .click();
    await expect(
      page.getByRole("button", { name: "Demo Company", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await page.screenshot({
      path: `/tmp/job-tracker-dashboard-${width}.png`,
      fullPage: true,
    });
  });
}
