"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const locale = useLocale();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.register({
        displayName,
        email,
        password,
        preferredLocale: locale.toUpperCase() === "RU" ? "RU" : "EN",
      });
      setDone(true);
      toast.success("Verification email sent");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-12">
        <Container className="flex justify-center">
          <div className="w-full max-w-md border border-[var(--border-color)] bg-[var(--bg-primary)] p-6 sm:p-8">
            <h1 className="font-editorial text-2xl font-bold">{t("registerTitle")}</h1>
            {done ? (
              <div className="mt-4 space-y-3 text-sm">
                <p className="text-[var(--text-secondary)]">
                  Please check <strong>{email}</strong> and click the verification link to activate your account.
                </p>
                <Link href={`/${locale}/login`}>
                  <Button variant="outline" className="w-full">
                    {t("signIn")}
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <Input
                  label={t("displayName")}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
                <Input
                  type="email"
                  label={t("email")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  type="password"
                  label={t("password")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
                <Button type="submit" className="w-full" isLoading={loading}>
                  {t("register")}
                </Button>
              </form>
            )}

            <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
              {t("hasAccount")}{" "}
              <Link href={`/${locale}/login`} className="font-semibold text-[var(--text-primary)] underline">
                {t("signIn")}
              </Link>
            </p>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
