"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createAdminClient } from "@/lib/admin/client";
import { safeNext } from "@/lib/auth";
import type { AuthConfig } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { FormError } from "./Field";
import { LoginForm } from "./LoginForm";
import { OAuthButtons } from "./OAuthButtons";
import { RegisterForm } from "./RegisterForm";

/** `/login` va `/register` sahifalari: kalitlar sozlangan OAuth tugmalari + forma. */
export function AuthScreen({ mode, apiUrl, error, next, icons }: {
  mode: "login" | "register"; apiUrl: string; error?: string; next?: string; icons?: Partial<Record<string, string>>;
}) {
  const client = useMemo(() => createAdminClient(apiUrl), [apiUrl]);
  const router = useRouter();
  // Kirgandan keyin: boshlangan admin sahifasi (masalan, taklif formasi) yoki bosh panel.
  const target = safeNext(next) ?? paths.admin();
  const [config, setConfig] = useState<AuthConfig | null>(null);

  useEffect(() => {
    client.get<{ data: AuthConfig }>("/auth/config").then((r) => setConfig(r.data)).catch(() => null);
    // Allaqachon kirgan bo'lsa — to'g'ridan-to'g'ri panelga.
    client.get("/me").then(() => router.replace(target)).catch(() => null);
  }, [client, router, target]);

  const done = () => router.replace(target);
  const errorMessage = error ? t.auth.errors[error as keyof typeof t.auth.errors] ?? t.auth.generic : null;
  const closed = mode === "register" && config && !config.registration_open;

  return (
    <section className="mx-auto w-full max-w-[420px] px-5 py-14">
      <h1 className="text-3xl font-extrabold tracking-tight">{mode === "login" ? t.auth.loginTitle : t.auth.registerTitle}</h1>
      <p className="mt-2 text-muted">{mode === "login" ? t.auth.loginLead : t.auth.registerLead}</p>
      <div className="mt-8 flex flex-col gap-5">
        <FormError message={errorMessage} />
        {closed ? (
          <FormError message={t.auth.registrationClosed} />
        ) : (
          <>
            {config && config.providers.length > 0 && (
              <>
                <OAuthButtons apiUrl={apiUrl} providers={config.providers} next={next} icons={icons} />
                <p className="text-center text-sm text-subtle">{t.auth.or}</p>
              </>
            )}
            {mode === "login"
              ? <LoginForm client={client} onSuccess={done} />
              : <RegisterForm client={client} turnstileSiteKey={config?.turnstile_site_key ?? null} onSuccess={done} />}
          </>
        )}
        <p className="text-center text-sm text-muted">
          {mode === "login" ? t.auth.noAccount : t.auth.haveAccount}{" "}
          <Link href={`${mode === "login" ? paths.register() : paths.login()}${safeNext(next) ? `?next=${encodeURIComponent(target)}` : ""}`}>{mode === "login" ? t.auth.registerButton : t.auth.loginButton}</Link>
        </p>
      </div>
    </section>
  );
}
