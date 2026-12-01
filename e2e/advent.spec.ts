import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
});

test("opens one freely chosen drawer and preserves the daily limit", async ({ page }) => {
  await page.getByRole("button", { name: "Ouvrir mon calendrier" }).click();
  await expect(page.getByRole("heading", { name: "Choisis ta magie du jour" })).toBeVisible();
  await expect(page.locator(".calendar-drawer")).toHaveCount(24);

  const chosen = page.locator('[data-day="7"]');
  await chosen.click();
  await expect(page.getByRole("dialog", { name: "Une vidéo surprise" })).toBeVisible();
  await expect(page.locator('[data-day="8"]')).toHaveAttribute("aria-disabled", "true");

  await page.getByRole("button", { name: "Fermer", exact: true }).click();
  await expect(page.locator('[data-day="7"]')).toHaveAttribute("data-state", "discovered");
});

test("keeps a discovered gift in the collection and requires confirmation to redeem", async ({ page }) => {
  await page.getByRole("button", { name: "Ouvrir mon calendrier" }).click();
  await page.locator('[data-day="2"]').click();
  await page.getByRole("button", { name: "Garder mon cadeau" }).click();
  await page.getByRole("button", { name: "Mes surprises" }).click();

  await expect(page.locator(".gift-collection__stats > div").first().getByText("1", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Consulter le cadeau du jour 2 : Un bisou à l’endroit de ton choix" }).click();
  await page.getByRole("button", { name: "Utiliser mon cadeau" }).click();
  await expect(page.getByRole("alertdialog", { name: "Utiliser ce cadeau ?" })).toBeVisible();
  await page.getByRole("button", { name: "Oui, utiliser ce cadeau" }).click();
  await expect(page.getByText("Cadeau utilisé")).toBeVisible();
});

test("supports keyboard dismissal and development preview", async ({ page }) => {
  await page.goto("./?preview=1");
  await page.getByRole("button", { name: "Ouvrir mon calendrier" }).click();
  await expect(page.locator('.calendar-drawer[data-state="available"]')).toHaveCount(24);
  await page.locator('[data-day="24"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Une nuit de Noël rien qu’à nous" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Une nuit de Noël rien qu’à nous" })).toBeHidden();
});

test("serializes simultaneous choices across two tabs", async ({ page }) => {
  await page.getByRole("button", { name: "Ouvrir mon calendrier" }).click();
  await expect(page.getByRole("heading", { name: "Choisis ta magie du jour" })).toBeVisible();

  const secondPage = await page.context().newPage();
  await secondPage.goto("./");
  await secondPage.getByRole("button", { name: "Ouvrir mon calendrier" }).click();
  await expect(secondPage.getByRole("heading", { name: "Choisis ta magie du jour" })).toBeVisible();

  await Promise.all([
    page.locator('[data-day="3"]').click(),
    secondPage.locator('[data-day="4"]').click(),
  ]);

  await expect.poll(async () => {
    const firstDialogs = await page.getByRole("dialog").count();
    const secondDialogs = await secondPage.getByRole("dialog").count();
    return firstDialogs + secondDialogs;
  }).toBe(1);
  await expect.poll(async () => page.evaluate(() => {
    const stored = JSON.parse(window.localStorage.getItem("advent:v2:progress") ?? "[]");
    return stored.length;
  })).toBe(1);

  await secondPage.close();
});

test("restores the finale after a reload following the last discovery", async ({ page }) => {
  await page.evaluate(() => {
    const progress = Array.from({ length: 23 }, (_, index) => ({
      giftId: index + 1,
      status: "discovered",
      openedAt: `2026-11-${String(index + 1).padStart(2, "0")}T10:00:00.000Z`,
    }));
    window.localStorage.setItem("advent:v2:progress", JSON.stringify(progress));
  });
  await page.goto("./?preview=1");
  await page.getByRole("button", { name: "Ouvrir mon calendrier" }).click();
  await page.locator('[data-day="24"]').click();
  await expect(page.getByRole("dialog", { name: "Une nuit de Noël rien qu’à nous" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("dialog", { name: /Le calendrier se referme/ })).toBeVisible();
  await expect(page.getByText(/un peu de magie qui ne coûte rien, mais qui change tout/i)).toBeVisible();
});

test("unlocks Web Audio inside the first trusted gesture", async ({ page }) => {
  await page.addInitScript(() => {
    const audit: Array<{ type: "resume" | "start"; insideGesture?: boolean }> = [];
    let insideGesture = false;
    const markGesture = () => {
      insideGesture = true;
      window.setTimeout(() => {
        insideGesture = false;
      }, 0);
    };

    document.addEventListener("pointerdown", markGesture, true);
    document.addEventListener("keydown", markGesture, true);

    class FakeAudioParam {
      value = 1;

      setValueAtTime(value: number) {
        this.value = value;
        return this;
      }

      exponentialRampToValueAtTime(value: number) {
        this.value = value;
        return this;
      }
    }

    class FakeAudioNode {
      connect() {
        return this;
      }
    }

    class FakeGainNode extends FakeAudioNode {
      gain = new FakeAudioParam();
    }

    class FakeOscillatorNode extends FakeAudioNode {
      type: OscillatorType = "sine";
      frequency = new FakeAudioParam();

      start() {
        audit.push({ type: "start" });
      }

      stop() {}
    }

    class GestureGatedAudioContext {
      state: AudioContextState = "suspended";
      currentTime = 0;
      destination = new FakeAudioNode();

      createGain() {
        return new FakeGainNode();
      }

      createOscillator() {
        return new FakeOscillatorNode();
      }

      resume() {
        audit.push({ type: "resume", insideGesture });
        if (insideGesture) this.state = "running";
        return Promise.resolve();
      }
    }

    Object.defineProperty(window, "__audioAudit", { configurable: true, value: audit });
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      value: GestureGatedAudioContext,
    });
  });

  await page.goto("./");
  await page.getByRole("button", { name: "Ouvrir mon calendrier" }).click();

  const readAudit = () => page.evaluate(() => (
    window as Window & {
      __audioAudit?: Array<{ type: "resume" | "start"; insideGesture?: boolean }>;
    }
  ).__audioAudit ?? []);

  await expect.poll(async () => (await readAudit()).some(
    (entry) => entry.type === "resume" && entry.insideGesture === true,
  )).toBe(true);
  await expect.poll(async () => (await readAudit()).some(
    (entry) => entry.type === "start",
  )).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("data-sound-state", "running");
});

test("routes magical sound cues through the welcome, drawer and card journey", async ({ page }) => {
  await page.goto("./?reset=1");
  await expect(page.getByRole("button", { name: "Couper le son" })).toBeVisible();

  await page.getByRole("button", { name: "Couper le son" }).click();
  await expect(page.getByRole("button", { name: "Activer le son" })).toBeVisible();
  await expect.poll(async () => page.locator("html").getAttribute("data-sound-sequence"))
    .toContain("disable");
  await page.getByRole("button", { name: "Activer le son" }).click();
  await expect(page.getByRole("button", { name: "Couper le son" })).toBeVisible();
  await expect.poll(async () => page.locator("html").getAttribute("data-sound-sequence"))
    .toContain("enable");

  await page.getByRole("button", { name: "Ouvrir mon calendrier" }).click();
  await expect(page.getByRole("heading", { name: "Choisis ta magie du jour" })).toBeVisible();
  await expect.poll(async () => page.locator("html").getAttribute("data-sound-sequence"))
    .toContain("portal");
  await expect(page.locator("html")).toHaveAttribute("data-sound-state", "running");

  await page.locator('[data-day="11"]').click();
  await expect(page.getByRole("dialog", { name: "Un jeu de séduction les yeux bandés" })).toBeVisible();
  await expect.poll(async () => page.locator("html").getAttribute("data-sound-sequence"))
    .toContain("drawer");
  await expect.poll(async () => page.locator("html").getAttribute("data-last-sound"))
    .toBe("reveal");

  await page.getByRole("button", { name: "Fermer", exact: true }).click();
  await expect.poll(async () => page.locator("html").getAttribute("data-last-sound"))
    .toBe("close");
});
