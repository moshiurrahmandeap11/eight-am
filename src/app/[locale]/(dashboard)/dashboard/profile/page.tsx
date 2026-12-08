"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";

export default function ProfilePage() {
  const { user, refetchUser } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [bioEn, setBioEn] = useState(user?.profile?.bioEn || "");
  const [bioRu, setBioRu] = useState(user?.profile?.bioRu || "");
  const [preferredLocale, setPreferredLocale] = useState(user?.preferredLocale || "EN");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authService.updateMe({ displayName, bioEn, bioRu, preferredLocale });
      refetchUser();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const changePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password changed");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const startMfa = async () => {
    try {
      const res = await authService.setupMfa();
      setQrDataUrl(res.qrCodeDataUrl);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const confirmMfa = async () => {
    try {
      await authService.enableMfa(mfaCode);
      setQrDataUrl(null);
      setMfaCode("");
      refetchUser();
      toast.success("MFA enabled");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const disableMfa = async () => {
    try {
      await authService.disableMfa(mfaCode);
      setMfaCode("");
      refetchUser();
      toast.success("MFA disabled");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <h1 className="font-editorial text-2xl font-bold border-b border-[var(--border-color)] pb-3">
        Profile & Security
      </h1>

      <form onSubmit={saveProfile} className="space-y-4">
        <Input label="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        <Select
          label="Preferred Language"
          value={preferredLocale}
          onChange={(e) => setPreferredLocale(e.target.value as "EN" | "RU")}
          options={[
            { label: "English (EN)", value: "EN" },
            { label: "Russian (RU)", value: "RU" },
          ]}
        />
        <Input label="Bio (English)" value={bioEn} onChange={(e) => setBioEn(e.target.value)} />
        <Input label="Bio (Russian)" value={bioRu} onChange={(e) => setBioRu(e.target.value)} />
        <Button type="submit">Save Profile</Button>
      </form>

      <form onSubmit={changePwd} className="space-y-4 border-t border-[var(--border-color)] pt-6">
        <h2 className="text-sm font-bold uppercase tracking-wider">Change Password</h2>
        <Input
          type="password"
          label="Current Password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
        <Input
          type="password"
          label="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          minLength={8}
          required
        />
        <Button type="submit" variant="outline">
          Update Password
        </Button>
      </form>

      <div className="space-y-4 border-t border-[var(--border-color)] pt-6">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wider">Multi-Factor Authentication</h2>
          <Badge variant={user?.mfaEnabled ? "lime" : "outline"}>
            {user?.mfaEnabled ? "Enabled" : "Disabled"}
          </Badge>
        </div>

        {!user?.mfaEnabled ? (
          qrDataUrl ? (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt="MFA QR Code" className="h-44 w-44 border border-[var(--border-color)]" />
              <div className="flex gap-2">
                <Input
                  placeholder="6-digit code"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  maxLength={6}
                />
                <Button onClick={confirmMfa}>Enable MFA</Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" onClick={startMfa}>
              Setup Authenticator App
            </Button>
          )
        ) : (
          <div className="flex gap-2">
            <Input
              placeholder="6-digit code to disable"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              maxLength={6}
            />
            <Button variant="danger" onClick={disableMfa}>
              Disable MFA
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
