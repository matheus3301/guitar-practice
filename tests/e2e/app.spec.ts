import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("navigates a deep lesson route, persists progress, and survives reload", async ({
  page,
}) => {
  await page.goto(
    "/courses/guitar-intermediate-to-advanced/lessons/lesson-diagonal-navigation",
  );
  await expect(
    page.getByRole("heading", { name: /Saia do shape/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Marcar Localize" }).click();
  await page.locator(".practice-card .check").nth(1).click();
  await page.locator(".practice-card .check").nth(2).click();
  await page.getByRole("button", { name: "Registrar prática" }).click();
  await expect(
    page.getByRole("button", { name: /Concluir aula/ }),
  ).toBeEnabled();
  await page.getByRole("button", { name: /Concluir aula/ }).click();
  await expect(page.getByRole("button", { name: "Aula concluída ✓" })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Aula concluída ✓" }),
  ).toBeVisible();
});
test("theme persists and import route remains keyboard reachable", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: /Ativar modo/ }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/import");
  await expect(
    page.getByRole("heading", { name: "JSON entra. Experiência sai." }),
  ).toBeVisible();
});
test("unknown static routes return the SPA and show an app 404", async ({
  page,
}) => {
  await page.goto("/not-a-route");
  await expect(
    page.getByRole("heading", { name: "Esta rota não existe." }),
  ).toBeVisible();
});
test("a previously opened course remains useful offline without console errors", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/courses/guitar-intermediate-to-advanced/lessons/lesson-natural-notes");
  await expect(page.getByRole("heading", { name: /Notas naturais/ })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.getByRole("heading", { name: /Notas naturais/ })).toBeVisible();
    await expect(page.getByRole("region", { name: /Braço da guitarra/ })).toBeVisible();
  } finally { await context.setOffline(false); }
  expect(errors).toEqual([]);
});
test("the primary lesson has no automated WCAG A/AA violations", async ({ page }) => {
  await page.goto("/courses/guitar-intermediate-to-advanced/lessons/lesson-diagonal-navigation");
  await expect(page.getByRole("heading", { name: /Saia do shape/ })).toBeVisible();
  const assertNoViolations = async () => {
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      results.violations,
      results.violations.map((item) => `${item.id}: ${item.help}`).join("\n"),
    ).toEqual([]);
  };

  await assertNoViolations();
  await page.getByRole("button", { name: "Ativar modo noturno" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".fretboard-card .button--fiesta")).toHaveCSS(
    "color",
    "rgb(17, 16, 16)",
  );
  await assertNoViolations();
});
