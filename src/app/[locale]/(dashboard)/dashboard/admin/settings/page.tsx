"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminService } from "@/services/admin.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

export default function AdminSettingsPage() {
  const { data: settings } = useQuery({
    queryKey: ["settings", "public"],
    queryFn: () => adminService.getPublicSettings(),
  });

  const [siteTitle, setSiteTitle] = useState("STNN reports");
  const [timezone, setTimezone] = useState("Asia/Dhaka");
  const [policySlug, setPolicySlug] = useState("about");
  const [titleEn, setTitleEn] = useState("");
  const [titleRu, setTitleRu] = useState("");
  const [bodyHtmlEn, setBodyHtmlEn] = useState("");
  const [bodyHtmlRu, setBodyHtmlRu] = useState("");

  useEffect(() => {
    if (settings) {
      setSiteTitle(settings.siteTitle || "STNN reports");
      setTimezone(settings.timezone || "Asia/Dhaka");
    }
  }, [settings]);

  useEffect(() => {
    adminService.getPolicyPage(policySlug).then((p) => {
      setTitleEn(p.titleEn);
      setTitleRu(p.titleRu);
      setBodyHtmlEn(p.bodyHtmlEn);
      setBodyHtmlRu(p.bodyHtmlRu);
    }).catch(() => {});
  }, [policySlug]);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminService.updateSettings({ siteTitle, timezone });
      toast.success("Site settings saved");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const savePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminService.updatePolicyPage(policySlug, { titleEn, titleRu, bodyHtmlEn, bodyHtmlRu });
      toast.success("Policy page updated");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <h1 className="font-editorial text-2xl font-bold border-b border-[var(--border-color)] pb-3">
        System Settings & Policies CMS
      </h1>

      <form onSubmit={saveSettings} className="space-y-4 border border-[var(--border-color)] p-4">
        <h2 className="text-sm font-bold uppercase tracking-wider">General Settings</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Site Title" value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} />
          <Input label="Configured Timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
        </div>
        <Button type="submit" size="sm">Save Settings</Button>
      </form>

      <form onSubmit={savePolicy} className="space-y-4 border border-[var(--border-color)] p-4">
        <h2 className="text-sm font-bold uppercase tracking-wider">Edit Policy Page</h2>
        <Select
          label="Page"
          value={policySlug}
          onChange={(e) => setPolicySlug(e.target.value)}
          options={[
            { label: "About", value: "about" },
            { label: "Contact", value: "contact" },
            { label: "Editorial Policy", value: "editorial-policy" },
            { label: "Corrections Policy", value: "corrections" },
            { label: "Privacy Policy", value: "privacy" },
            { label: "Terms of Use", value: "terms" },
            { label: "Comment Policy", value: "comment-policy" },
          ]}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Title (EN)"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            translateDirection="EN_TO_RU"
            onTranslated={(ru) => setTitleRu(ru)}
          />
          <Input
            label="Title (RU)"
            value={titleRu}
            onChange={(e) => setTitleRu(e.target.value)}
            translateDirection="RU_TO_EN"
            onTranslated={(en) => setTitleEn(en)}
          />
        </div>
        <textarea
          rows={4}
          value={bodyHtmlEn}
          onChange={(e) => setBodyHtmlEn(e.target.value)}
          placeholder="English HTML content"
          className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 text-sm"
        />
        <textarea
          rows={4}
          value={bodyHtmlRu}
          onChange={(e) => setBodyHtmlRu(e.target.value)}
          placeholder="Russian HTML content"
          className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 text-sm"
        />
        <Button type="submit" size="sm">Save Policy Page</Button>
      </form>
    </div>
  );
}
