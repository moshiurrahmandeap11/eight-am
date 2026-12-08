"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import toast from "react-hot-toast";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

export default function ForgotPasswordPage() {
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success("Reset link sent");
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
            <h1 className="font-editorial text-2xl font-bold">Forgot Password</h1>
            {sent ? (
              <div className="mt-4 space-y-4 text-sm text-[var(--text-secondary)]">
                <p>If an account exists for {email}, a password reset link has been sent.</p>
                <Link href={`/${locale}/login`}>
                  <Button variant="outline" className="w-full">Back to Sign In</Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <Input
                  type="email"
                  label="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Button type="submit" className="w-full" isLoading={loading}>
                  Send Reset Link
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
