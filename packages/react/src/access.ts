import {
  createElement as h,
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Button,
  Checkbox,
  TextField,
  type TextFieldProps,
} from "./components.ts";
import { HTML } from "./markup.ts";

/* ---- Campos ---- */
export interface PasswordRequirement {
  label: string;
  met: boolean;
  /** No HTML pronto: tamanho mínimo que o inteiro.js confere, ou "leak" para perguntar ao produto. */
  rule?: number | "leak";
}
export type PasswordFieldProps = Omit<
  TextFieldProps,
  "type" | "autoComplete"
> & {
  /** Diz ao gerenciador de senhas se é a senha atual ou uma nova. */
  autoComplete: "current-password" | "new-password";
  /** O que a senha precisa ter, com o que já foi atendido. */
  requirements?: PasswordRequirement[];
  labels?: Partial<PasswordLabels>;
};
const PASSWORD_LABELS = {
  reveal: "Mostrar",
  hide: "Ocultar",
  /** Nomes para o leitor de tela. Começam com o texto visível. */
  revealName: "Mostrar senha",
  hideName: "Ocultar senha",
  met: "atendido",
  unmet: "falta",
};
export type PasswordLabels = typeof PASSWORD_LABELS;
/** Senha com o botão Mostrar dentro do campo. */
export function PasswordField({
  requirements,
  labels,
  id: supplied,
  ...props
}: PasswordFieldProps) {
  const text = { ...PASSWORD_LABELS, ...labels };
  const generated = useId();
  const id = supplied ?? generated;
  const [shown, setShown] = useState(false);
  useEffect(() => {
    // Ao enviar, volta a ocultar: o navegador não guarda a senha como texto.
    const form = (document.getElementById(id) as HTMLInputElement | null)?.form;
    const conceal = () => setShown(false);
    form?.addEventListener("submit", conceal);
    return () => form?.removeEventListener("submit", conceal);
  }, [id]);
  return h(
    Fragment,
    null,
    h(TextField, {
      ...props,
      id,
      type: shown ? "text" : "password",
      spellCheck: false,
      autoCapitalize: "none",
      "aria-describedby":
        [props["aria-describedby"], requirements?.length && `${id}-rules`]
          .filter(Boolean)
          .join(" ") || undefined,
      trailing: h(
        Button,
        {
          variant: "ghost",
          "aria-label": shown ? text.hideName : text.revealName,
          "aria-controls": id,
          disabled: props.disabled,
          ...(HTML && {
            "data-in-reveal": id,
            "data-in-hide": `${text.hide}|${text.hideName}`,
          }),
          // O clique não tira o foco nem a posição do cursor no campo.
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => setShown(!shown),
        },
        shown ? text.hide : text.reveal,
      ),
    } as TextFieldProps),
    requirements?.length
      ? h(
          "ul",
          { id: `${id}-rules`, className: "in-requirements" },
          requirements.map((rule) =>
            h(
              "li",
              {
                key: rule.label,
                "data-in-met": rule.met ? "" : undefined,
                ...(HTML && {
                  "data-in-rule": rule.rule,
                  "data-in-said": `${text.met}|${text.unmet}`,
                }),
              },
              rule.label,
              h(
                "span",
                { className: "in-sr-only" },
                `: ${rule.met ? text.met : text.unmet}`,
              ),
            ),
          ),
        )
      : null,
  );
}
/** Código de verificação em um campo só: colar e preencher sozinho funcionam. */
export function CodeField({
  length = 6,
  onChange,
  className,
  ...props
}: Omit<TextFieldProps, "type" | "maxLength"> & { length?: number }) {
  return h(TextField, {
    autoComplete: "one-time-code",
    inputMode: "numeric",
    pattern: `[0-9]{${length}}`,
    ...props,
    className: ["in-code-field", className].filter(Boolean).join(" "),
    ...(HTML && { "data-in-code": length }),
    onChange: (event) => {
      // Aceita “481 200” e “481-200” colados da mensagem.
      const digits = event.target.value.replace(/\D/g, "").slice(0, length);
      if (digits !== event.target.value) event.target.value = digits;
      onChange?.(event);
    },
  });
}

/* ---- Moldura ---- */
export interface AccessFrameProps {
  /** Nome ou marca do produto. */
  brand?: ReactNode;
  description?: ReactNode;
  /** Um pedaço do produto, com dados de exemplo. Some em tela estreita. */
  aside?: ReactNode;
  footer?: ReactNode;
  /** Atributos do formulário, como `action` e `method`, para enviar sem JavaScript. */
  form?: ComponentProps<"form">;
  /** Campos ocultos do produto, como o token contra CSRF. */
  fields?: ReactNode;
}
/** Moldura das telas de acesso. A Costura separa quem entra do que vai encontrar. */
export function AccessFrame({
  brand,
  title,
  description,
  aside,
  footer,
  pending,
  step,
  children,
}: AccessFrameProps & {
  title: string;
  /** Mudou o passo na mesma tela: o foco vai para o título novo. */
  step?: string | boolean;
  /** Acesso em andamento: o fio do botão fica laranja. */
  pending?: boolean;
  children?: ReactNode;
}) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current !== step) heading.current?.focus();
    shown.current = step;
  }, [step]);
  return h(
    "div",
    {
      className: "in-access",
      "data-in-aside": aside ? "" : undefined,
      "data-in-pending": pending ? "" : undefined,
    } as ComponentProps<"div">,
    h(
      "main",
      { className: "in-access__entry" },
      h("div", { className: "in-access__brand" }, brand),
      h(
        "div",
        { className: "in-access__form" },
        h(
          "h1",
          {
            ref: heading,
            tabIndex: -1,
            ...(description && { "aria-describedby": id }),
          },
          title,
        ),
        description && h("p", { id }, description),
        children,
      ),
      h("div", null, footer),
    ),
    aside && h("aside", { className: "in-access__aside" }, aside),
  );
}
/** Botão principal, ligado à Costura por um fio decorativo. */
const Action = ({
  pending,
  pendingLabel,
  children,
}: {
  pending: boolean;
  pendingLabel: string;
  children?: ReactNode;
}) =>
  h(
    "div",
    { className: "in-access__action" },
    // Sem `disabled`: o botão mantém o foco enquanto o envio acontece.
    h(
      Button,
      {
        type: "submit",
        "aria-disabled": pending || undefined,
        "aria-busy": pending || undefined,
        ...(HTML && { "data-in-pending-label": pendingLabel }),
      },
      pending ? pendingLabel : children,
    ),
    h(
      "span",
      { role: "status", className: "in-sr-only" },
      pending && pendingLabel,
    ),
  );
const LinkButton = (props: ComponentProps<"button">) =>
  h("button", { type: "button", className: "in-access__link", ...props });

/* ---- Falhas ---- */
export type LoginFailure =
  "credentials" | "offline" | "locked" | "expired" | "unknown";
export interface FailureText {
  title: string;
  text?: string | undefined;
}
/** `generic` vale quando o produto não informa o motivo. */
export type FailureLabels = Record<
  LoginFailure | "generic",
  (detail: { time?: string; retryAt?: Date; code?: string }) => FailureText
>;
const SEVERITY = {
  credentials: "danger",
  offline: "warning",
  locked: "warning",
  expired: "info",
  unknown: "danger",
  generic: "danger",
} as const;
const failureLabels = (what: string): FailureLabels => ({
  generic: () => ({
    title: what,
    text: "Verifique os dados e tente novamente.",
  }),
  credentials: () => ({ title: "E-mail ou senha não conferem." }),
  offline: () => ({
    title: "Não foi possível conectar.",
    text: "Seus dados não foram o problema.",
  }),
  locked: ({ time }) => ({
    title: "Muitas tentativas.",
    text: time
      ? `Você pode tentar de novo às ${time}.`
      : "Espere alguns minutos e tente de novo.",
  }),
  expired: () => ({
    title: "Sua sessão terminou.",
    text: "Entre de novo e volte para a tela em que estava.",
  }),
  unknown: ({ code }) => ({
    title: what,
    text: `Tente novamente.${code ? ` Código: ${code}` : ""}`,
  }),
});
export interface AccessFailureProps {
  /** Mensagem própria do produto. Vale no lugar da frase do motivo. */
  error?: string;
  /** Motivo da falha. Sem ele, vale a mensagem genérica. */
  failure?: LoginFailure | undefined;
  /** Quando o acesso volta, em `locked`. */
  retryAt?: Date;
  /** Código para o suporte, em `unknown`. */
  supportCode?: string;
}
/** Segundos que faltam até `target`; zero quando já passou. */
function useSecondsLeft(target: number | undefined) {
  const [now, setNow] = useState(() => Date.now());
  const left = target ? Math.max(0, Math.ceil((target - now) / 1000)) : 0;
  useEffect(() => {
    if (!left) return;
    const timer = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(timer);
  }, [left, now]);
  // `target` novo começa a contar do instante atual.
  useEffect(() => setNow(Date.now()), [target]);
  return left;
}
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Espera que o inteiro.js conta: segundos, texto durante e texto depois. */
const wait = (
  seconds: number,
  during: (time: string) => string,
  after: string,
) =>
  HTML && { "data-in-wait": `${seconds}|${during("{t}")}|${after}` };

/** Envio, espera e falha: a mesma regra em todas as telas de acesso. */
function useAccess(
  { error, failure, retryAt, supportCode }: AccessFailureProps,
  failures: FailureLabels,
  action: (data: FormData) => Promise<void>,
) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const sent = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const left = useSecondsLeft(
    failure === "locked" ? retryAt?.getTime() : undefined,
  );
  const over = failure === "locked" && !!retryAt && !left;
  const kind =
    pending || over
      ? undefined
      : (failure ?? (failed ? ("generic" as const) : undefined));
  async function run(data: FormData) {
    if (pending) return;
    sent.current = true;
    setPending(true);
    setFailed(false);
    try {
      await action(data);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }
  useEffect(() => {
    // O botão que tinha o foco saiu da tela.
    if (kind === "locked" && sent.current)
      (
        form.current?.querySelector("a") ?? form.current?.querySelector("input")
      )?.focus();
    if (kind !== "credentials" && kind !== "expired") return;
    const input = form.current?.querySelector<HTMLInputElement>(
      '[autocomplete="current-password"]',
    );
    if (!input) return;
    input.value = "";
    if (sent.current) input.focus();
  }, [kind, pending]);
  const text: FailureText | undefined =
    error && !pending
      ? { title: error }
      : kind &&
        failures[kind]({
          // 24 horas em qualquer idioma; para outro formato, o rótulo recebe a data.
          ...(retryAt && {
            retryAt,
            time: [retryAt.getHours(), retryAt.getMinutes()]
              .map((part) => String(part).padStart(2, "0"))
              .join(":"),
          }),
          ...(supportCode && { code: supportCode }),
        });
  return {
    pending,
    kind,
    run,
    form,
    notice:
      text &&
      // `alert` em todos os motivos: a pessoa acabou de enviar e espera resposta.
      h(
        "div",
        {
          role: "alert",
          className: `in-alert in-alert--${kind ? SEVERITY[kind] : "danger"}`,
        },
        h("strong", null, text.title),
        text.text && h("div", null, text.text),
      ),
  };
}
const submitTo =
  (run: (data: FormData) => Promise<void>) =>
  (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void run(new FormData(event.currentTarget));
  };
const value = (data: FormData, name: string) => String(data.get(name) ?? "");

/* ---- Entrar ---- */
export interface LoginLabels {
  email: string;
  password: string;
  passwordField: Partial<PasswordLabels>;
  remember: string;
  forgot: string;
  /** Botão principal. Sem ele, vale o título. */
  submit?: string;
  pending: string;
  retry: string;
  reset: string;
  providers: string;
  signupPrompt: string;
  signup: string;
  failures: Partial<FailureLabels>;
}
const LOGIN_LABELS: LoginLabels = {
  email: "E-mail",
  password: "Senha",
  passwordField: {},
  remember: "Manter conectado",
  forgot: "Esqueci a senha",
  pending: "Entrando…",
  retry: "Tentar novamente",
  reset: "Redefinir a senha",
  providers: "ou continue com",
  signupPrompt: "Sem conta?",
  signup: "Criar conta",
  failures: {},
};
export interface LoginTemplateProps
  extends AccessFrameProps, AccessFailureProps {
  onSubmit: (data: {
    email: string;
    password: string;
    remember: boolean;
  }) => Promise<void>;
  title?: string;
  /** E-mail já conhecido, como o da sessão que terminou. */
  defaultEmail?: string;
  forgotHref?: string;
  signupHref?: string;
  /** Mostra “Manter conectado”. */
  remember?: boolean;
  providers?: {
    id: string;
    label: string;
    icon?: ReactNode;
    onSelect: () => void;
  }[];
  labels?: Partial<LoginLabels>;
}
export function LoginTemplate({
  onSubmit,
  title = "Entrar",
  defaultEmail,
  forgotHref,
  signupHref,
  remember,
  providers,
  labels,
  footer,
  ...rest
}: LoginTemplateProps) {
  const text = { ...LOGIN_LABELS, ...labels };
  const { pending, kind, run, form, notice } = useAccess(
    rest,
    { ...failureLabels("Não foi possível entrar."), ...text.failures },
    (data) =>
      onSubmit({
        email: value(data, "email"),
        password: value(data, "password"),
        remember: data.has("remember"),
      }),
  );
  const locked = kind === "locked";
  const enter = text.submit ?? title;
  return h(
    AccessFrame,
    {
      ...rest,
      title,
      pending,
      footer:
        footer ??
        (signupHref &&
          h(
            "span",
            null,
            text.signupPrompt,
            " ",
            h("a", { href: signupHref }, text.signup),
          )),
    },
    notice,
    h(
      "form",
      { ...rest.form, ref: form, onSubmit: submitTo(run) },
      rest.fields,
      h(TextField, {
        name: "email",
        label: text.email,
        type: "email",
        autoComplete: "username",
        autoCapitalize: "none",
        defaultValue: defaultEmail,
        readOnly: pending,
        required: true,
      }),
      !locked &&
        h(PasswordField, {
          name: "password",
          label: text.password,
          autoComplete: "current-password",
          labels: text.passwordField,
          readOnly: pending,
          required: true,
        }),
      !locked && (remember || forgotHref)
        ? h(
            "div",
            { className: "in-row" },
            remember && h(Checkbox, { name: "remember", label: text.remember }),
            forgotHref && h("a", { href: forgotHref }, text.forgot),
          )
        : null,
      locked && forgotHref
        ? h(
            "div",
            { className: "in-access__action" },
            h(
              "a",
              { className: "in-button in-button--primary", href: forgotHref },
              text.reset,
            ),
          )
        : null,
      locked
        ? h(
            Button,
            {
              type: "submit",
              variant: "secondary",
              disabled: true,
              ...(HTML && { "data-in-unlock": rest.retryAt?.getTime() }),
            },
            enter,
          )
        : h(
            Action,
            { pending, pendingLabel: text.pending },
            kind === "offline" || kind === "unknown" ? text.retry : enter,
          ),
    ),
    providers?.length && !locked
      ? h(
          "div",
          { className: "in-row" },
          h("p", { className: "in-access__or" }, text.providers),
          providers.map((provider) =>
            h(
              Button,
              {
                key: provider.id,
                variant: "secondary",
                onClick: provider.onSelect,
                ...(HTML && {
                  "data-in-action": "provider",
                  "data-in-detail": provider.id,
                }),
              },
              provider.icon,
              provider.label,
            ),
          ),
        )
      : null,
  );
}

/* ---- Senha nova: criar conta e redefinir ---- */
export interface NewPasswordRules {
  /** Tamanho mínimo da senha. */
  minLength?: number;
  /** Serviço do produto que diz se a senha já vazou. Sem ele, a linha não aparece. */
  checkLeak?: (password: string) => Promise<boolean>;
}
const RULE_LABELS = {
  length: (n: number) => `Pelo menos ${n} caracteres`,
  leak: "Não aparece em vazamentos conhecidos",
  unmet: "A senha ainda não atende aos requisitos.",
};
function useNewPassword(
  { minLength = 12, checkLeak }: NewPasswordRules,
  text: typeof RULE_LABELS,
) {
  const [password, setPassword] = useState("");
  const [leaked, setLeaked] = useState<boolean | "failed">();
  const [refused, setRefused] = useState(false);
  const check = useRef(checkLeak);
  check.current = checkLeak;
  useEffect(() => {
    setLeaked(undefined);
    if (!check.current || password.length < minLength) return;
    let current = true;
    const timer = setTimeout(() => {
      check.current!(password).then(
        (found) => current && setLeaked(found),
        // Serviço fora do ar não impede a pessoa de criar a senha.
        () => current && setLeaked("failed"),
      );
    }, 400);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [password, minLength]);
  const requirements = [
    ...(checkLeak && leaked !== "failed"
      ? [{ label: text.leak, met: leaked === false, rule: "leak" as const }]
      : []),
    {
      label: text.length(minLength),
      met: password.length >= minLength,
      rule: minLength,
    },
  ];
  const accepted = password.length >= minLength && leaked !== true;
  return {
    /** Só envia a senha aceita; se não, diz por que parou. */
    submit:
      (run: (data: FormData) => Promise<void>) =>
      (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (accepted) void run(new FormData(event.currentTarget));
        else setRefused(true);
      },
    field: {
      name: "password",
      autoComplete: "new-password" as const,
      required: true,
      requirements,
      ...(HTML && { "data-in-unmet": text.unmet }),
      ...(refused && !accepted && { error: text.unmet }),
      onChange: (event: { target: { value: string } }) =>
        setPassword(event.target.value),
    },
  };
}
export type SignupLabels = typeof SIGNUP_LABELS & {
  passwordField: Partial<PasswordLabels>;
  failures: Partial<FailureLabels>;
};
const SIGNUP_LABELS = {
  ...RULE_LABELS,
  email: "E-mail",
  password: "Crie uma senha",
  submit: "Criar conta",
  pending: "Criando…",
  loginPrompt: "Já tem conta?",
  login: "Entrar",
};
export function SignupTemplate({
  onSubmit,
  title = "Criar conta",
  loginHref,
  minLength,
  checkLeak,
  labels,
  footer,
  ...rest
}: AccessFrameProps &
  AccessFailureProps &
  NewPasswordRules & {
    onSubmit: (data: { email: string; password: string }) => Promise<void>;
    title?: string;
    loginHref?: string;
    labels?: Partial<SignupLabels>;
  }) {
  const text = { ...SIGNUP_LABELS, ...labels };
  const rules = useNewPassword(
    { ...(minLength && { minLength }), ...(checkLeak && { checkLeak }) },
    text,
  );
  const { pending, run, form, notice } = useAccess(
    rest,
    {
      ...failureLabels("Não foi possível criar a conta."),
      ...labels?.failures,
    },
    (data) =>
      onSubmit({
        email: value(data, "email"),
        password: value(data, "password"),
      }),
  );
  return h(
    AccessFrame,
    {
      ...rest,
      title,
      pending,
      footer:
        footer ??
        (loginHref &&
          h(
            "span",
            null,
            text.loginPrompt,
            " ",
            h("a", { href: loginHref }, text.login),
          )),
    },
    notice,
    h(
      "form",
      { ...rest.form, ref: form, onSubmit: rules.submit(run) },
      rest.fields,
      h(TextField, {
        name: "email",
        label: text.email,
        type: "email",
        autoComplete: "username",
        autoCapitalize: "none",
        readOnly: pending,
        required: true,
      }),
      h(PasswordField, {
        ...rules.field,
        label: text.password,
        readOnly: pending,
        ...(labels?.passwordField && { labels: labels.passwordField }),
      }),
      h(Action, { pending, pendingLabel: text.pending }, text.submit),
    ),
  );
}
const NEW_PASSWORD_LABELS = {
  ...RULE_LABELS,
  password: "Nova senha",
  submit: "Salvar senha",
  pending: "Salvando…",
  doneTitle: "Senha alterada",
  doneText: "Entre com a nova senha para continuar.",
  login: "Entrar",
};
export type NewPasswordLabels = typeof NEW_PASSWORD_LABELS & {
  passwordField: Partial<PasswordLabels>;
  failures: Partial<FailureLabels>;
};
export function NewPasswordTemplate({
  onSubmit,
  title = "Criar nova senha",
  email,
  loginHref,
  done: finished = false,
  minLength,
  checkLeak,
  labels,
  ...rest
}: AccessFrameProps &
  AccessFailureProps &
  NewPasswordRules & {
    onSubmit: (data: { password: string }) => Promise<void>;
    title?: string;
    /** Conta da senha nova, para o gerenciador de senhas atualizar a certa. */
    email?: string;
    loginHref?: string;
    /** Começa na confirmação “Senha alterada”. */
    done?: boolean;
    labels?: Partial<NewPasswordLabels>;
  }) {
  const text = { ...NEW_PASSWORD_LABELS, ...labels };
  const [done, setDone] = useState(finished);
  const rules = useNewPassword(
    { ...(minLength && { minLength }), ...(checkLeak && { checkLeak }) },
    text,
  );
  const { pending, run, form, notice } = useAccess(
    rest,
    {
      ...failureLabels("Não foi possível salvar a senha."),
      expired: () => ({
        title: "Este link venceu.",
        text: "Peça outro para continuar.",
      }),
      ...labels?.failures,
    },
    async (data) => {
      await onSubmit({ password: value(data, "password") });
      setDone(true);
    },
  );
  if (done)
    return h(
      AccessFrame,
      {
        ...rest,
        title: text.doneTitle,
        description: text.doneText,
        step: done,
      },
      loginHref &&
        h(
          "div",
          { className: "in-access__action" },
          h(
            "a",
            { className: "in-button in-button--primary", href: loginHref },
            text.login,
          ),
        ),
    );
  return h(
    AccessFrame,
    { ...rest, title, pending, step: done },
    notice,
    h(
      "form",
      { ...rest.form, ref: form, onSubmit: rules.submit(run) },
      rest.fields,
      email &&
        h("input", {
          type: "text",
          autoComplete: "username",
          value: email,
          readOnly: true,
          hidden: true,
        }),
      h(PasswordField, {
        ...rules.field,
        label: text.password,
        readOnly: pending,
        ...(labels?.passwordField && { labels: labels.passwordField }),
      }),
      h(Action, { pending, pendingLabel: text.pending }, text.submit),
    ),
  );
}

/* ---- Esqueci a senha ---- */
const FORGOT_LABELS = {
  email: "E-mail",
  submit: "Enviar link",
  pending: "Enviando…",
  back: "Voltar para entrar",
  sentTitle: "Confira seu e-mail",
  /** Não diz se a conta existe. */
  sentText: (email: string) =>
    `Se houver uma conta com ${email}, o link chega em alguns minutos.`,
  resend: "Enviar de novo",
  resendIn: (time: string) => `Enviar de novo em ${time}`,
  other: "Usar outro e-mail",
};
export type ForgotPasswordLabels = typeof FORGOT_LABELS & {
  failures: Partial<FailureLabels>;
};
export function ForgotPasswordTemplate({
  onSubmit,
  title = "Esqueci a senha",
  description = "Enviaremos um link para criar outra.",
  loginHref,
  sentTo,
  resendAfter = 60,
  labels,
  ...rest
}: AccessFrameProps &
  AccessFailureProps & {
    onSubmit: (data: { email: string }) => Promise<void>;
    title?: string;
    loginHref?: string;
    /** Começa em “Confira seu e-mail”, com o link já enviado para este endereço. */
    sentTo?: string;
    /** Segundos até poder enviar de novo. */
    resendAfter?: number;
    labels?: Partial<ForgotPasswordLabels>;
  }) {
  const text = { ...FORGOT_LABELS, ...labels };
  const [email, setEmail] = useState(sentTo ?? "");
  const [sent, setSent] = useState(!!sentTo);
  const [until, setUntil] = useState(() =>
    sentTo ? Date.now() + resendAfter * 1000 : undefined,
  );
  const left = useSecondsLeft(until);
  const { pending, run, form, notice } = useAccess(
    rest,
    {
      ...failureLabels("Não foi possível enviar o link."),
      ...labels?.failures,
    },
    async (data) => {
      const to = value(data, "email");
      await onSubmit({ email: to });
      setEmail(to);
      setSent(true);
      setUntil(Date.now() + resendAfter * 1000);
    },
  );
  return h(
    AccessFrame,
    {
      ...rest,
      pending,
      title: sent ? text.sentTitle : title,
      step: sent,
      description: sent ? text.sentText(email) : description,
    },
    notice,
    h(
      "form",
      { ...rest.form, ref: form, onSubmit: submitTo(run) },
      rest.fields,
      sent
        ? h("input", { type: "hidden", name: "email", value: email })
        : h(TextField, {
            key: "email",
            name: "email",
            label: text.email,
            type: "email",
            autoComplete: "username",
            autoCapitalize: "none",
            defaultValue: email,
            readOnly: pending,
            required: true,
          }),
      sent && left
        ? h(
            Button,
            {
              type: "submit",
              variant: "secondary",
              disabled: true,
              ...wait(left, text.resendIn, text.resend),
            },
            text.resendIn(clock(left)),
          )
        : h(
            Action,
            { pending, pendingLabel: text.pending },
            sent ? text.resend : text.submit,
          ),
    ),
    sent
      ? h(
          LinkButton,
          {
            onClick: () => setSent(false),
            ...(HTML && { "data-in-action": "other" }),
          },
          text.other,
        )
      : loginHref && h("a", { href: loginHref }, text.back),
  );
}

/* ---- Código de verificação ---- */
const CODE_LABELS = {
  code: "Código",
  submit: "Confirmar",
  pending: "Confirmando…",
  resend: "Enviar outro código",
  resendIn: (time: string) => `Enviar outro código em ${time}`,
};
export type VerifyCodeLabels = typeof CODE_LABELS & {
  failures: Partial<FailureLabels>;
};
export function VerifyCodeTemplate({
  onSubmit,
  title = "Digite o código",
  length = 6,
  onResend,
  resendAfter = 60,
  labels,
  ...rest
}: AccessFrameProps &
  AccessFailureProps & {
    onSubmit: (data: { code: string }) => Promise<void>;
    title?: string;
    /** Quantidade de números do código. */
    length?: number;
    /** Pede outro código. Sem ele, o botão não aparece. */
    onResend?: () => Promise<void>;
    /** Segundos até poder pedir outro depois de um envio. */
    resendAfter?: number;
    labels?: Partial<VerifyCodeLabels>;
  }) {
  const text = { ...CODE_LABELS, ...labels };
  const [until, setUntil] = useState<number>();
  const left = useSecondsLeft(until);
  const again = useRef(false);
  const { pending, run, form, notice } = useAccess(
    rest,
    {
      ...failureLabels("Não foi possível confirmar."),
      credentials: () => ({ title: "O código não confere." }),
      expired: () => ({
        title: "Este código venceu.",
        text: "Peça outro para continuar.",
      }),
      ...labels?.failures,
    },
    async (data) => {
      if (!again.current) return onSubmit({ code: value(data, "code") });
      again.current = false;
      await onResend!();
      setUntil(Date.now() + resendAfter * 1000);
    },
  );
  return h(
    AccessFrame,
    { ...rest, title, pending },
    notice,
    h(
      "form",
      { ...rest.form, ref: form, onSubmit: submitTo(run) },
      rest.fields,
      h(CodeField, {
        name: "code",
        label: text.code,
        length,
        readOnly: pending,
        required: true,
      }),
      h(Action, { pending, pendingLabel: text.pending }, text.submit),
    ),
    onResend &&
      h(
        LinkButton,
        {
          disabled: pending || left > 0,
          ...(HTML && { "data-in-action": "resend" }),
          ...wait(resendAfter, text.resendIn, text.resend),
          onClick: () => {
            again.current = true;
            void run(new FormData());
          },
        },
        left ? text.resendIn(clock(left)) : text.resend,
      ),
  );
}
