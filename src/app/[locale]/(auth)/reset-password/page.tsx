"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import toast from "react-hot-toast";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [valid, setValid] = useState<boolean | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setValid(false);
      return;
    }
    authService
      .verifyResetToken(token)
      .then(() => setValid(true))
      .catch(() => setValid(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.resetPassword({ token, newPassword });
      toast.success("Password reset successful");
      router.push(`/${locale}/login`);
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
          <div className="w-full max-w-md border border-[var(--border-color)] p-6 sm:p-8">
            <h1 className="font-editorial text-2xl font-bold">Reset Password</h1>
            {valid === null ? (
              <p className="mt-4 text-sm text-[var(--text-secondary)]">Validating link...</p>
            ) : valid === false ? (
              <div className="mt-4 space-y-4 text-sm text-[var(--text-secondary)]">
                <p>This password reset link is invalid or expired.</p>
                <Link href={`/${locale}/forgot-password`}>
                  <Button variant="outline" className="w-full">Request a new link</Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <Input
                  type="password"
                  label="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                />
                <Button type="submit" className="w-full" isLoading={loading}>
                  Update Password
                </Button>
              </form>
            )}
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
