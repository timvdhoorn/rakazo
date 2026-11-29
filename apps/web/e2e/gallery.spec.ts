import { expect, test } from "@playwright/test";
import { captureScreenshot } from "./helpers/helpers";

// Tall enough that each scenario's transcript fits without scrolling inside the chat pane.
test.use({ viewport: { width: 1280, height: 2200 } });

test("gallery keeps a paginated call closed and its follow-up visible", async ({
  page,
}, testInfo) => {
  await page.goto("/e2e/fixtures/gallery.html?scenario=calls&theme=light");
  const call = page.getByTestId("voice-chat-card").first();
  await expect(call.getByText("Deploy check", { exact: true })).toBeVisible();
  await expect(call.getByText("2:05", { exact: true })).toBeVisible();
  await expect(page.getByText("Here is the deployment checklist.", { exact: true })).toBeVisible();
  await expect(call.getByText("Here is the deployment checklist.")).toHaveCount(0);
  await captureScreenshot(page, testInfo, "paginated-call-marker");
});

test("gallery shows a tool's question as plain text with its form", async ({ page }, testInfo) => {
  await page.goto("/e2e/fixtures/gallery.html?scenario=approvals&theme=light");
  const [open, declined] = await page.getByTestId("tool-question-card").all();
  await expect(open!.getByText("Run **send_email** to sam@example.test?")).toBeVisible();
  await expect(open!.getByRole("checkbox", { name: "Approve this call" })).toBeVisible();
  await expect(open!.getByRole("textbox", { name: "Reason" })).toBeVisible();
  await expect(open!.getByText("This call", { exact: true })).toBeVisible();
  await expect(open!.getByRole("button", { name: "Accept" })).toBeEnabled();
  await expect(open!.getByRole("button", { name: "Decline" })).toBeEnabled();
  await expect(declined!.getByText("Declined", { exact: true })).toBeVisible();
  await open!.scrollIntoViewIfNeeded();
  await captureScreenshot(page, testInfo, "tool-question-card");
});

test("gallery shows routine changes as small rows", async ({ page }, testInfo) => {
  await page.goto("/e2e/fixtures/gallery.html?scenario=routines&theme=light");
  const rows = page.getByTestId("routine-event-row");
  await expect(rows).toHaveText([
    'Created routine "Morning stretch"',
    'Updated routine "Morning stretch"',
    'Updated routine "Morning stretch"',
    'Disabled routine "Morning stretch"',
    'Enabled routine "Morning stretch"',
    'Deleted routine "Morning stretch"',
  ]);
  await captureScreenshot(page, testInfo, "routine-change-rows");
});

test("gallery tightens the corners where bubbles from one sender meet, in both directions", async ({
  page,
}, testInfo) => {
  for (const dir of ["ltr", "rtl"]) {
    await page.goto("/e2e/fixtures/gallery.html?scenario=bubble-groups&theme=light");
    await expect(page.getByTestId("message-user-bubble")).toHaveCount(4);
    await page.evaluate((dir) => document.documentElement.setAttribute("dir", dir), dir);
    await expect(page.locator("html")).toHaveCSS("direction", dir);
    // Corners as top-left, top-right, bottom-right, bottom-left; a bubble is joined where it is 6px.
    const joined = (testId: string) =>
      page.getByTestId(testId).evaluateAll((nodes) =>
        nodes.map((node) => {
          const s = getComputedStyle(node);
          return [
            s.borderTopLeftRadius,
            s.borderTopRightRadius,
            s.borderBottomRightRadius,
            s.borderBottomLeftRadius,
          ].map((radius) => radius === "6px");
        }),
      );
    // Your bubbles sit on the right in left-to-right text and on the left in right-to-left text.
    const [top, bottom] = dir === "ltr" ? [1, 2] : [0, 3];
    const mine = (corners: number[]) => [0, 1, 2, 3].map((corner) => corners.includes(corner));
    await expect
      .poll(() => joined("message-user-bubble"))
      .toEqual([mine([bottom]), mine([top, bottom]), mine([top]), mine([])]);
    // A bot's bubbles sit on the opposite side.
    const [botTop, botBottom] = dir === "ltr" ? [0, 3] : [1, 2];
    expect(await joined("message-bot-bubble")).toEqual([
      mine([botBottom]),
      mine([botTop, botBottom]),
      mine([botTop]),
    ]);
  }
  await captureScreenshot(page, testInfo, "bubble-groups");
});

test("gallery renders every chat scenario in both themes", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/e2e/fixtures/gallery.html?theme=light");
  const nav = page.getByRole("navigation");
  const scenarios = await nav.locator("button:not([aria-pressed])").all();
  expect(scenarios.length).toBeGreaterThan(5);

  for (const scenario of scenarios) {
    const label = (await scenario.textContent())!;
    await scenario.click();
    await expect(scenario).toHaveAttribute("aria-current", "page");
    for (const theme of ["light", "dark"]) {
      const dark = nav.getByRole("button", { name: "Dark" });
      if ((await dark.getAttribute("aria-pressed")) !== String(theme === "dark"))
        await dark.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.getByTestId("gallery-frame")).not.toBeEmpty();
      if (label === "Rich content") {
        // Both load after mount and fall back quietly, so wait for the real content.
        await expect(page.locator("svg[class^='plot-']")).toBeVisible();
        await expect
          .poll(() =>
            page
              .locator('img[alt="whiteboard.svg"]')
              .evaluate((image: HTMLImageElement) => image.naturalWidth),
          )
          .toBeGreaterThan(0);
      }
      await captureScreenshot(
        page,
        testInfo,
        `gallery-${label.toLowerCase().replaceAll(" ", "-")}-${theme}`,
      );
    }
  }

  await nav.getByRole("button", { name: "Questions" }).click();
  await nav.getByRole("button", { name: "Phone width" }).click();
  const phone = page.frameLocator('iframe[title="Phone preview"]');
  await expect(phone.getByText("Which city should I use?")).toBeVisible();
  expect(
    await phone.locator("main").evaluate((element) => element.getBoundingClientRect().width),
  ).toBe(390);
  await captureScreenshot(page, testInfo, "gallery-questions-phone");
  expect(errors).toEqual([]);
});
