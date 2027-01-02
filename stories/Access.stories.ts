import { createElement as h, useState } from "react";
import {
  Card,
  CodeField,
  ForgotPasswordTemplate,
  LoginTemplate,
  NewPasswordTemplate,
  PasswordField,
  SignupTemplate,
  VerifyCodeTemplate,
  type LoginFailure,
  type LoginTemplateProps,
} from "../packages/react/src/index.ts";

/** Acesso: entrar, criar conta e recuperar a senha, na mesma moldura. */
export default {
  title: "Biblioteca/Acesso",
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { story: { inline: false, height: "44rem" } },
  },
  decorators: [
    // A tela de acesso ocupa a janela inteira.
    (Story: any) =>
      h(
        "div",
        { style: { margin: "calc(-1 * var(--in-space-600))" } },
        h(Story),
      ),
  ],
};
const never = () => new Promise<void>(() => {});
const ok = async () => {};
const queue: [string, string, number?, string?][] = [
  ["Erasure coding, parte 2", "GPU, render final", 72, "12 min"],
  ["Narração do episódio 14", "NPU, voz", 38, "4 min"],
  ["Legendas em inglês", "CPU, texto", 91, "1 min"],
  ["Capa do episódio 15", "Na fila"],
  ["Cortes para o TikTok", "Na fila"],
  ["Revisão do roteiro 16", "Na fila"],
  ["Trilha do episódio 15", "Na fila"],
];
/** Um pedaço do produto com dados de exemplo, nunca reais. */
const aside = [
  h(
    "h2",
    { key: "h" },
    "Seus vídeos seguem",
    h("br"),
    "enquanto você faz",
    h("br"),
    "outra coisa.",
  ),
  h(
    Card,
    { key: "c", title: "Produção" },
    h("p", { className: "in-muted" }, "3 em andamento, 4 na fila"),
    queue.map(([name, where, done = 0, left = "–"]) =>
      h(
        "div",
        {
          key: name,
          style: {
            display: "grid",
            gridTemplateColumns: "1fr minmax(4rem, 9rem) 4rem",
            gap: "var(--in-space-400)",
            alignItems: "center",
            paddingBlock: "var(--in-space-300)",
            borderBlockStart:
              "var(--in-border-hairline) solid var(--in-color-border-subtle)",
          },
        },
        h(
          "span",
          null,
          name,
          h("br"),
          h("small", { className: "in-muted" }, where),
        ),
        h("progress", {
          className: "in-progress",
          max: 100,
          value: done,
          "aria-label": `Andamento de ${name}`,
        }),
        h("span", { className: "in-muted", style: { textAlign: "end" } }, left),
      ),
    ),
  ),
];
const full: LoginTemplateProps = {
  onSubmit: ok,
  brand: "Usina",
  description: "Use sua conta da Usina.",
  remember: true,
  forgotHref: "#esqueci",
  signupHref: "#acesso",
  labels: { signup: "Peça acesso" },
};
const providers = [
  { id: "google", label: "Google", onSelect: () => {} },
  { id: "microsoft", label: "Microsoft", onSelect: () => {} },
];
/** Preenche e envia, como a pessoa faria. */
const send = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  const form = canvasElement.querySelector("form")!;
  for (const input of form.querySelectorAll<HTMLInputElement>(
    '[name="password"]',
  ))
    input.value = "senha-de-exemplo";
  form.requestSubmit();
};
function Failing({
  kind,
  ...props
}: { kind: LoginFailure } & Partial<LoginTemplateProps>) {
  const [failure, setFailure] = useState<LoginFailure>();
  return h(LoginTemplate, {
    ...full,
    ...props,
    defaultEmail: "ana@exemplo.com",
    ...(failure && { failure }),
    onSubmit: async () => setFailure(kind),
  });
}
const failing = (
  kind: LoginFailure,
  props: Partial<LoginTemplateProps> = {},
) => ({
  render: () => h(Failing, { kind, ...props }),
  play: send,
});

/** Com painel ao lado. Em tela estreita o painel some. */
export const WithAside = {
  render: () => h(LoginTemplate, { ...full, aside, providers }),
};
/** Só o formulário, preso à Costura pelo fio. */
export const FormOnly = { render: () => h(LoginTemplate, full) };
export const FormOnlyProviders = {
  render: () => h(LoginTemplate, { ...full, providers }),
};
/** Sem opções: nenhum link ou botão sem destino aparece. */
export const Minimal = { render: () => h(LoginTemplate, { onSubmit: ok }) };
export const Sending = {
  render: () =>
    h(LoginTemplate, {
      ...full,
      onSubmit: never,
      defaultEmail: "ana@exemplo.com",
    }),
  play: send,
};
export const SendingWithAside = {
  render: () =>
    h(LoginTemplate, {
      ...full,
      aside,
      providers,
      onSubmit: never,
      defaultEmail: "ana@exemplo.com",
    }),
  play: send,
};
export const FailureCredentials = failing("credentials");
export const FailureOffline = failing("offline");
export const FailureLocked = {
  render: () =>
    h(Failing, { kind: "locked", retryAt: new Date(Date.now() + 15 * 60_000) }),
  play: send,
};
export const FailureExpired = {
  render: () =>
    h(LoginTemplate, {
      ...full,
      failure: "expired",
      defaultEmail: "ana@exemplo.com",
    }),
};
export const FailureUnknown = failing("unknown", { supportCode: "LG-208" });
/** O produto não disse o motivo. */
export const FailureGeneric = {
  render: () =>
    h(LoginTemplate, {
      ...full,
      defaultEmail: "ana@exemplo.com",
      onSubmit: async () => {
        throw new Error("falhou");
      },
    }),
  play: send,
};
export const English = {
  render: () =>
    h(LoginTemplate, {
      ...full,
      title: "Sign in",
      description: "Use your Usina account.",
      failure: "locked",
      retryAt: new Date(Date.now() + 15 * 60_000),
      labels: {
        email: "Email",
        password: "Password",
        remember: "Keep me signed in",
        forgot: "Forgot password",
        pending: "Signing in…",
        reset: "Reset password",
        signupPrompt: "No account?",
        signup: "Request access",
        failures: {
          locked: ({ time }) => ({
            title: "Too many attempts.",
            text: `You can try again at ${time}.`,
          }),
        },
      },
    }),
};

/** Sem o serviço de vazamentos do produto, a linha dele não aparece. */
export const Signup = {
  render: () =>
    h(SignupTemplate, {
      onSubmit: ok,
      brand: "Usina",
      description: "Você confirma o e-mail no próximo passo.",
      loginHref: "#entrar",
    }),
};
export const SignupLeakCheck = {
  render: () =>
    h(SignupTemplate, {
      onSubmit: ok,
      brand: "Usina",
      description: "Você confirma o e-mail no próximo passo.",
      loginHref: "#entrar",
      checkLeak: async (password: string) => password === "senha123senha123",
    }),
};
export const Forgot = {
  render: () =>
    h(ForgotPasswordTemplate, {
      onSubmit: ok,
      brand: "Usina",
      loginHref: "#entrar",
    }),
};
export const ForgotSent = {
  render: () =>
    h(ForgotPasswordTemplate, {
      onSubmit: ok,
      brand: "Usina",
      sentTo: "ana@exemplo.com",
    }),
};
export const NewPassword = {
  render: () =>
    h(NewPasswordTemplate, {
      onSubmit: ok,
      brand: "Usina",
      description: "As outras sessões serão encerradas.",
      email: "ana@exemplo.com",
      loginHref: "#entrar",
    }),
};
export const NewPasswordDone = {
  render: () =>
    h(NewPasswordTemplate, {
      onSubmit: ok,
      brand: "Usina",
      loginHref: "#entrar",
      done: true,
    }),
};
export const VerifyCode = {
  render: () =>
    h(VerifyCodeTemplate, {
      onSubmit: ok,
      onResend: ok,
      brand: "Usina",
      description: "Enviamos seis números para ana@exemplo.com.",
    }),
};
/** Outras telas também aceitam o painel. */
export const SignupWithAside = {
  render: () =>
    h(SignupTemplate, {
      onSubmit: ok,
      brand: "Usina",
      loginHref: "#entrar",
      aside,
    }),
};
export const Fields = {
  render: () =>
    h(
      "div",
      {
        className: "in-stack",
        style: { padding: "var(--in-space-600)", maxWidth: "26rem" },
      },
      h(PasswordField, {
        label: "Senha atual",
        autoComplete: "current-password",
      }),
      h(PasswordField, {
        label: "Nova senha",
        autoComplete: "new-password",
        helpText: "Uma frase curta é fácil de lembrar.",
        requirements: [
          { label: "Não aparece em vazamentos conhecidos", met: true },
          { label: "Pelo menos 12 caracteres", met: false },
        ],
      }),
      h(PasswordField, {
        label: "Senha com erro",
        autoComplete: "current-password",
        error: "Digite a senha.",
      }),
      h(PasswordField, {
        label: "Senha bloqueada",
        autoComplete: "current-password",
        disabled: true,
      }),
      h(CodeField, { label: "Código" }),
    ),
};
