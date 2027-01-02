import { test, expect, type Page } from "@playwright/test";
import axe from "axe-core";

const open = async (
  page: Page,
  story: string,
  {
    theme = "dark",
    density = "focus",
    direction = "ltr",
    width = 1440,
    height = 860,
  } = {},
) => {
  await page.setViewportSize({ width, height });
  await page.goto(
    `/iframe.html?id=biblioteca-acesso--${story}&viewMode=story&globals=theme:${theme};density:${density};direction:${direction}`,
  );
  await page.locator("#storybook-root :is(h1, input)").first().waitFor();
};
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const violations = async (page: Page) => {
  await page.addScriptTag({ content: axe.source });
  return page.evaluate(async () => {
    /* O Storybook também roda o axe ao abrir; espera a vez. */
    for (let attempt = 0; ; attempt++)
      try {
        const { violations } = await (window as any).axe.run(
          document.getElementById("storybook-root"),
        );
        return violations.map((v: any) => [
          v.id,
          v.nodes.map((n: any) => n.target),
        ]);
      } catch (error) {
        if (attempt > 50 || !String(error).includes("already running"))
          throw error;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
  });
};
const email = (page: Page) => page.getByLabel("E-mail");
const password = (page: Page) => page.getByLabel("Senha", { exact: true });

const SCREENS = [
  "with-aside",
  "form-only-providers",
  "sending",
  "failure-credentials",
  "failure-offline",
  "failure-locked",
  "failure-expired",
  "failure-unknown",
  "signup-leak-check",
  "forgot",
  "forgot-sent",
  "new-password",
  "new-password-done",
  "verify-code",
];
for (const theme of ["dark", "light", "contrast-dark", "contrast-light"])
  for (const [width, density] of [
    [320, "calm"],
    [1440, "focus"],
  ] as const)
    test(`telas de acesso acessíveis e sem rolagem lateral: ${theme}, ${width} px`, async ({
      page,
    }) => {
      test.slow();
      for (const story of SCREENS) {
        await open(page, story, { theme, density, width });
        expect(await violations(page), story).toEqual([]);
        expect(await overflow(page), story).toBeLessThanOrEqual(0);
      }
    });

test("o fio liga o botão à Costura em toda largura com painel", async ({
  page,
}) => {
  for (const direction of ["ltr", "rtl"])
    for (const width of [1024, 1180, 1440, 1920, 2560]) {
      await open(page, "with-aside", { width, direction });
      const gap = await page.evaluate(() => {
        const action = document.querySelector(".in-access__action")!;
        const box = action.getBoundingClientRect();
        const entry = document
          .querySelector(".in-access__entry")!
          .getBoundingClientRect();
        const line = parseFloat(
          getComputedStyle(action, "::before").inlineSize,
        );
        const rtl = getComputedStyle(action).direction === "rtl";
        return rtl
          ? box.left - line - entry.left
          : entry.right - (box.right + line);
      });
      // O fio termina na linha de 2 px.
      expect(gap, `${direction} ${width}`).toBeGreaterThanOrEqual(-0.5);
      expect(gap, `${direction} ${width}`).toBeLessThanOrEqual(2.5);
    }
});

test("o painel some em tela estreita e a Costura vai para a borda", async ({
  page,
}) => {
  await open(page, "with-aside", { width: 390 });
  await expect(page.locator(".in-access__aside")).toBeHidden();
  expect(
    await page.locator(".in-access__entry").evaluate((e) => {
      const s = getComputedStyle(e);
      return [e.getBoundingClientRect().left, s.borderInlineStartWidth];
    }),
  ).toEqual([0, "2px"]);
});

test("enquanto entra, o fio fica laranja e o botão avisa sem perder o foco", async ({
  page,
}) => {
  await open(page, "sending-with-aside");
  const button = page.getByRole("button", { name: "Entrando…" });
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByRole("status")).toHaveText("Entrando…");
  const line = () =>
    page.evaluate(() => {
      const at = (p: string) =>
        getComputedStyle(document.querySelector(".in-access__action")!, p);
      return {
        size: at("::before").backgroundSize.split(" ")[0],
        dot: at("::after").borderInlineStartColor === at("::before").color,
      };
    });
  // O laranja percorre o fio em 480 ms.
  await expect.poll(line).toEqual({ size: "100%", dot: true });
  // Com movimento reduzido, só a cor muda.
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page.evaluate(
      () =>
        getComputedStyle(
          document.querySelector(".in-access__action")!,
          "::before",
        ).transitionProperty,
    ),
  ).toBe("none");
});

test("mostrar a senha não perde o texto, o foco nem o cursor", async ({
  page,
}) => {
  await open(page, "form-only");
  const field = password(page);
  await field.fill("uma frase longa");
  await field.evaluate((e: HTMLInputElement) => e.setSelectionRange(3, 3));
  await page.getByRole("button", { name: "Mostrar senha" }).click();
  await expect(field).toHaveAttribute("type", "text");
  await expect(field).toHaveValue("uma frase longa");
  await expect(field).toBeFocused();
  const hide = page.getByRole("button", { name: "Ocultar senha" });
  await expect(hide).toHaveAttribute(
    "aria-controls",
    (await field.getAttribute("id"))!,
  );
  // Pelo teclado, o foco fica no botão.
  await page.keyboard.press("Tab");
  await expect(hide).toBeFocused();
  await page.keyboard.press("Space");
  await expect(field).toHaveAttribute("type", "password");
  await expect(
    page.getByRole("button", { name: "Mostrar senha" }),
  ).toBeFocused();
});

test("o botão da senha fica dentro do campo e tem área de toque em 320 px", async ({
  page,
}) => {
  await open(page, "form-only", { width: 320 });
  const [mail, pass, button] = await Promise.all(
    [
      email(page),
      password(page),
      page.getByRole("button", { name: "Mostrar senha" }),
    ].map((e) => e.boundingBox()),
  );
  expect(pass!.width).toBe(mail!.width);
  expect(button!.x + button!.width).toBeLessThanOrEqual(pass!.x + pass!.width);
  expect(button!.height).toBeGreaterThanOrEqual(44);
  expect(button!.width).toBeGreaterThanOrEqual(44);
});

test("o gerenciador de senhas reconhece os campos", async ({ page }) => {
  await open(page, "form-only");
  await expect(email(page)).toHaveAttribute("autocomplete", "username");
  await expect(password(page)).toHaveAttribute(
    "autocomplete",
    "current-password",
  );
  await open(page, "new-password");
  await expect(page.locator('input[autocomplete="username"]')).toHaveValue(
    "ana@exemplo.com",
  );
  await expect(page.getByLabel("Nova senha")).toHaveAttribute(
    "autocomplete",
    "new-password",
  );
  await open(page, "verify-code");
  await expect(page.getByLabel("Código")).toHaveAttribute(
    "autocomplete",
    "one-time-code",
  );
});

for (const [story, text, value, button] of [
  ["credentials", "E-mail ou senha não conferem.", "", "Entrar"],
  [
    "offline",
    "Não foi possível conectar.Seus dados não foram o problema.",
    "senha-de-exemplo",
    "Tentar novamente",
  ],
  [
    "unknown",
    "Não foi possível entrar.Tente novamente. Código: LG-208",
    "senha-de-exemplo",
    "Tentar novamente",
  ],
  [
    "expired",
    "Sua sessão terminou.Entre de novo e volte para a tela em que estava.",
    "",
    "Entrar",
  ],
  [
    "generic",
    "Não foi possível entrar.Verifique os dados e tente novamente.",
    "senha-de-exemplo",
    "Entrar",
  ],
] as const)
  test(`falha ${story}: avisa, mantém o e-mail e trata a senha`, async ({
    page,
  }) => {
    await open(page, `failure-${story}`);
    await expect(page.getByRole("alert")).toHaveText(text);
    await expect(email(page)).toHaveValue("ana@exemplo.com");
    await expect(password(page)).toHaveValue(value);
    await expect(
      page.getByRole("button", { name: button, exact: true }),
    ).toBeEnabled();
    if (story === "credentials") await expect(password(page)).toBeFocused();
  });

test("muitas tentativas: diz a hora, leva à redefinição e libera quando o prazo acaba", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-01-04T14:17:00") });
  await open(page, "failure-locked");
  await expect(page.getByRole("alert")).toHaveText(
    "Muitas tentativas.Você pode tentar de novo às 14:32.",
  );
  await expect(password(page)).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Redefinir a senha" }),
  ).toBeFocused();
  await expect(page.getByRole("button", { name: "Entrar" })).toBeDisabled();
  await page.clock.fastForward("15:05");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Entrar" })).toBeEnabled();
  await expect(password(page)).toBeVisible();
});

test("sem destino, o link e o botão não aparecem", async ({ page }) => {
  await open(page, "minimal");
  await expect(page.locator("#storybook-root a")).toHaveCount(0);
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.locator("#storybook-root button")).toHaveText([
    "Mostrar",
    "Entrar",
  ]);
});

test("com o teclado virtual aberto, o campo e o botão continuam alcançáveis", async ({
  page,
}) => {
  await open(page, "with-aside", { width: 320, height: 300 });
  await password(page).click();
  await expect(password(page)).toBeInViewport();
  const button = page.getByRole("button", { name: "Entrar", exact: true });
  await button.scrollIntoViewIfNeeded();
  await expect(button).toBeInViewport({ ratio: 1 });
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test("senha nova: os requisitos acompanham e a fraca não é enviada", async ({
  page,
}) => {
  await open(page, "signup-leak-check");
  await email(page).fill("ana@exemplo.com");
  const field = page.getByLabel("Crie uma senha");
  const rules = page.locator(".in-requirements > li");
  await field.fill("curta");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "A senha ainda não atende aos requisitos.",
  );
  await field.fill("senha123senha123");
  await expect(rules).toHaveText([/falta$/, /atendido$/]);
  await expect(page.getByRole("alert")).toHaveCount(1);
  await field.fill("quatro palavras bem soltas");
  await expect(rules).toHaveText([/atendido$/, /atendido$/]);
  await expect(page.getByRole("alert")).toHaveCount(0);
  await open(page, "signup");
  await expect(page.locator(".in-requirements > li")).toHaveCount(1);
});

test("esqueci a senha: confirma sem dizer se a conta existe e conta o tempo", async ({
  page,
}) => {
  await page.clock.install();
  await open(page, "forgot");
  await email(page).fill("ana@exemplo.com");
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(
    page.getByRole("heading", { name: "Confira seu e-mail" }),
  ).toBeFocused();
  await expect(page.locator("main")).toContainText(
    "Se houver uma conta com ana@exemplo.com",
  );
  await expect(
    page.getByRole("button", { name: /Enviar de novo em/ }),
  ).toBeDisabled();
  await page.clock.fastForward("01:01");
  await expect(
    page.getByRole("button", { name: "Enviar de novo", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Usar outro e-mail" }).click();
  await expect(email(page)).toHaveValue("ana@exemplo.com");
});

test("nova senha: salva e mostra a confirmação", async ({ page }) => {
  await open(page, "new-password");
  await page.getByLabel("Nova senha").fill("quatro palavras bem soltas");
  await page.getByRole("button", { name: "Salvar senha" }).click();
  await expect(
    page.getByRole("heading", { name: "Senha alterada" }),
  ).toBeFocused();
  await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
});

test("código: aceita colado com espaço e pede outro com espera", async ({
  page,
}) => {
  await open(page, "verify-code");
  const code = page.getByLabel("Código");
  await code.fill("481 200");
  await expect(code).toHaveValue("481200");
  await page.getByRole("button", { name: "Enviar outro código" }).click();
  await expect(
    page.getByRole("button", { name: /Enviar outro código em/ }),
  ).toBeDisabled();
});
