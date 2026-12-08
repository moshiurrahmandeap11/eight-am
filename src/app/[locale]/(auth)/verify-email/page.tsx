"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const token = searchParams.get("token");
  const [statusMsg, setStatusMsg] = useState("Verifying your email...");
  const [ok, setOk] = useState(false);
  const calledRef = useRef(false);

  useEffect(() => {
    if (!token) {
      setStatusMsg("Verification token is missing.");
      return;
    }
    if (calledRef.current) return;
    calledRef.current = true;

    authService
      .verifyEmail(token)
      .then(() => {
        setOk(true);
        setStatusMsg("Your email has been verified. You can now sign in.");
      })
      .catch((err) => {
        setStatusMsg(getApiErrorMessage(err, "Verification link is invalid or expired."));
      });
  }, [token]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-16">
        <Container className="flex justify-center">
          <div className="w-full max-w-md border border-[var(--border-color)] p-6 text-center space-y-4">
            <h1 className="font-editorial text-2xl font-bold">Email Verification</h1>
            <p className="text-sm text-[var(--text-secondary)]">{statusMsg}</p>
            {ok ? (
              <Link href={`/${locale}/login`}>
                <Button className="w-full">Go to Sign In</Button>
              </Link>
            ) : null}
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
