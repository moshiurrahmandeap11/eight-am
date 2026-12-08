"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { authService } from "@/services/auth.service";
import { uploadService } from "@/services/upload.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { ImageDropzone } from "@/components/shared/ImageDropzone";

export default function ProfilePage() {
  const { user, refetchUser } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [preferredLocale, setPreferredLocale] = useState<"EN" | "RU">("EN");
  const [portraitUrl, setPortraitUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [roleTitle, setRoleTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [languages, setLanguages] = useState("");
  const [areasOfInterest, setAreasOfInterest] = useState("");
  const [bioEn, setBioEn] = useState("");
  const [bioRu, setBioRu] = useState("");
  const [twitterUrl, setTwitterUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName || "");
    setPreferredLocale(user.preferredLocale || "EN");
    setPortraitUrl(user.profile?.portraitUrl || null);
    setRoleTitle(user.profile?.roleTitle || "");
    setDepartment(user.profile?.department || "");
    setLanguages(user.profile?.languages || "");
    setAreasOfInterest(user.profile?.areasOfInterest || "");
    setBioEn(user.profile?.bioEn || "");
    setBioRu(user.profile?.bioRu || "");
    setTwitterUrl(user.profile?.socialLinks?.twitter || "");
    setLinkedinUrl(user.profile?.socialLinks?.linkedin || "");
  }, [user]);

  const handleAvatarSelected = async (file: File | null) => {
    setAvatarFile(file);
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const uploaded = await uploadService.uploadAvatar(file);
      await authService.updateMe({ portraitUrl: uploaded.url });
      setPortraitUrl(uploaded.url);
      setAvatarFile(null);
      refetchUser();
      toast.success("Profile picture updated");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const socialLinks: Record<string, string> = {};
      if (twitterUrl.trim()) socialLinks.twitter = twitterUrl.trim();
      if (linkedinUrl.trim()) socialLinks.linkedin = linkedinUrl.trim();

      await authService.updateMe({
        displayName,
        preferredLocale,
        portraitUrl,
        roleTitle: roleTitle || null,
        department: department || null,
        languages: languages || null,
        areasOfInterest: areasOfInterest || null,
        bioEn: bioEn || null,
        bioRu: bioRu || null,
        socialLinks: Object.keys(socialLinks).length ? socialLinks : null,
      });
      refetchUser();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const changePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password changed");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingPwd(false);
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
    <div className="space-y-8 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
        <h1 className="font-editorial text-2xl font-bold">Profile & Security</h1>
        {user?.isVerifiedContributor ? <Badge variant="lime">Verified Contributor</Badge> : null}
      </div>

      <form onSubmit={saveProfile} className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {portraitUrl && !avatarFile ? (
            <div className="shrink-0 space-y-2">
              <span className="block text-xs sm:text-sm font-medium">Current Portrait</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portraitUrl}
                alt={displayName}
                className="h-28 w-28 border border-[var(--border-color)] object-cover"
              />
            </div>
          ) : null}
          <div className="flex-1 space-y-1">
            <ImageDropzone
              label={uploadingAvatar ? "Uploading Portrait..." : "Profile Portrait (Auto-saves on drop/select)"}
              value={avatarFile}
              onChange={handleAvatarSelected}
              maxSizeMb={5}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Display Name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
          <Select
            label="Preferred Language"
            value={preferredLocale}
            onChange={(e) => setPreferredLocale(e.target.value as "EN" | "RU")}
            options={[
              { label: "English (EN)", value: "EN" },
              { label: "Russian (RU)", value: "RU" },
            ]}
          />
          <Input
            label="Role / Title"
            placeholder="e.g. Campus Reporter"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
          />
          <Input
            label="Faculty / Department"
            placeholder="e.g. Journalism"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
          <Input
            label="Languages"
            placeholder="English, Russian"
            value={languages}
            onChange={(e) => setLanguages(e.target.value)}
          />
          <Input
            label="Areas of Interest"
            placeholder="Politics, Campus, Sports"
            value={areasOfInterest}
            onChange={(e) => setAreasOfInterest(e.target.value)}
          />
        </div>

        <Input
          label="Bio (English)"
          value={bioEn}
          onChange={(e) => setBioEn(e.target.value)}
          translateDirection="EN_TO_RU"
          onTranslated={(ru) => setBioRu(ru)}
        />
        <Input
          label="Bio (Russian)"
          value={bioRu}
          onChange={(e) => setBioRu(e.target.value)}
          translateDirection="RU_TO_EN"
          onTranslated={(en) => setBioEn(en)}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            type="url"
            label="X / Twitter URL"
            placeholder="https://x.com/..."
            value={twitterUrl}
            onChange={(e) => setTwitterUrl(e.target.value)}
          />
          <Input
            type="url"
            label="LinkedIn URL"
            placeholder="https://linkedin.com/in/..."
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
          />
        </div>

        <Button type="submit" isLoading={savingProfile}>
          Save Profile
        </Button>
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
        <Button type="submit" variant="outline" isLoading={savingPwd}>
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
