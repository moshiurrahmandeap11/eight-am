"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { authService } from "@/services/auth.service";
import { useAuth } from "@/components/providers/AuthProvider";
import { getApiErrorMessage } from "@/lib/axios";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

export default function LoginPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const { refetchUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.login({ email, password });
      if (res.data.mfaRequired) {
        setMfaStep(true);
        toast("Enter your 6-digit authenticator code");
      } else {
        refetchUser();
        toast.success("Signed in");
        router.push(`/${locale}/dashboard`);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.verifyLoginMfa(mfaCode);
      refetchUser();
      toast.success("MFA verified");
      router.push(`/${locale}/dashboard`);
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
            <h1 className="font-editorial text-2xl font-bold">
              {mfaStep ? t("mfaTitle") : t("loginTitle")}
            </h1>

            {!mfaStep ? (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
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
                  required
                />
                <div className="flex justify-end">
                  <Link
                    href={`/${locale}/forgot-password`}
                    className="text-xs text-[var(--text-secondary)] hover:underline"
                  >
                    {t("forgotPassword")}
                  </Link>
                </div>
                <Button type="submit" className="w-full" isLoading={loading}>
                  {t("signIn")}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleMfaVerify} className="mt-6 space-y-4">
                <Input
                  label={t("mfaCode")}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  maxLength={6}
                  required
                />
                <Button type="submit" className="w-full" isLoading={loading}>
                  {t("verify")}
                </Button>
              </form>
            )}

            <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
              {t("noAccount")}{" "}
              <Link href={`/${locale}/register`} className="font-semibold text-[var(--text-primary)] underline">
                {t("register")}
              </Link>
            </p>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
