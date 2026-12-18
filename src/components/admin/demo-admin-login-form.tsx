"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/i18n/locale-provider";
import { LanguageToggle } from "@/components/i18n/language-toggle";

export function DemoAdminLoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/admin/demo-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? t("admin.login.error"));
      setLoading(false);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md border border-border/70 bg-surface p-8 shadow-sm">
      <div className="mb-4 flex justify-end">
        <LanguageToggle />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("admin.login.eyebrow")}</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">{t("admin.login.title")}</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{t("admin.login.description")}</p>
      <label className="mt-6 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t("admin.login.password")}
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
          autoComplete="current-password"
          required
        />
      </label>
      {error && (
        <p role="alert" className="mt-4 text-sm text-error">
          {error}
        </p>
      )}
      <Button type="submit" variant="accent" className="mt-6 w-full" disabled={loading}>
        {loading ? t("admin.login.signingIn") : t("admin.login.submit")}
      </Button>
      <p className="mt-4 text-center text-[11px] leading-5 text-muted-foreground">
        {t("admin.login.hint", { password: "colombia-admin", envVar: "DEMO_ADMIN_PASSWORD" })}
      </p>
    </form>
  );
}