import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Heading from "@/components/ui/heading";
import {
  SettingsGroupCard,
  SPLIT_ROW_CLASS_NAME,
  DESCRIPTION_CLASS_NAME,
  CONTROL_COLUMN_CLASS_NAME,
} from "@/components/card/SettingsGroupCard";
import { useBranding } from "@/hooks/use-branding";

type FieldRowProps = {
  id: string;
  label: string;
  description: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
};

function FieldRow({
  id,
  label,
  description,
  placeholder,
  value,
  onChange,
}: FieldRowProps) {
  return (
    <div className={SPLIT_ROW_CLASS_NAME}>
      <div className="space-y-1.5">
        <Label htmlFor={id}>{label}</Label>
        <p className={DESCRIPTION_CLASS_NAME}>{description}</p>
      </div>
      <div className={`${CONTROL_COLUMN_CLASS_NAME} space-y-1.5`}>
        <Input
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

export default function BrandingSettingsView() {
  const { t } = useTranslation(["views/settings"]);
  const { branding, mutate } = useBranding();

  const [appName, setAppName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setAppName(branding?.app_name ?? "");
    setLogoUrl(branding?.logo_url ?? "");
    setFaviconUrl(branding?.favicon_url ?? "");
  }, [branding]);

  useEffect(() => {
    document.title = t("documentTitle.branding", {
      defaultValue: "Branding settings",
    });
  }, [t]);

  const onSave = useCallback(async () => {
    setSaving(true);
    try {
      await axios.put("branding", {
        app_name: appName.trim() || null,
        logo_url: logoUrl.trim() || null,
        favicon_url: faviconUrl.trim() || null,
      });
      await mutate();
      toast.success(
        t("branding.toast.success", {
          defaultValue: "Branding updated",
        }),
        { position: "top-center" },
      );
    } catch (err) {
      const axiosErr = err as {
        response?: { data?: { message?: string; detail?: string } };
      };
      const errorMessage =
        axiosErr.response?.data?.message ||
        axiosErr.response?.data?.detail ||
        "Unknown error";
      toast.error(
        t("branding.toast.error", {
          defaultValue: "Failed to save branding: {{errorMessage}}",
          errorMessage,
        }),
        { position: "top-center" },
      );
    } finally {
      setSaving(false);
    }
  }, [appName, logoUrl, faviconUrl, mutate, t]);

  const onReset = useCallback(() => {
    setAppName("");
    setLogoUrl("");
    setFaviconUrl("");
  }, []);

  return (
    <div className="flex size-full flex-col md:flex-row">
      <div className="scrollbar-container order-last mb-10 mt-2 flex h-full w-full flex-col overflow-y-auto rounded-lg border-[1px] border-secondary-foreground bg-background_alt p-2 md:order-none md:mb-0 md:mr-2 md:mt-0">
        <Heading as="h3" className="my-2">
          {t("menu.branding", { defaultValue: "Branding" })}
        </Heading>
        <div className="mb-4 max-w-6xl space-y-3 text-sm text-muted-foreground">
          <p>
            {t("branding.description", {
              defaultValue:
                "Customize the application name, logo, and favicon shown across the UI. Leave fields blank to use the defaults.",
            })}
          </p>
        </div>

        <SettingsGroupCard>
          <FieldRow
            id="branding-app-name"
            label={t("branding.appName.label", { defaultValue: "App name" })}
            description={t("branding.appName.desc", {
              defaultValue:
                "Replaces 'Frigate' in the browser tab title and login screen.",
            })}
            placeholder="Frigate"
            value={appName}
            onChange={setAppName}
          />
          <FieldRow
            id="branding-logo-url"
            label={t("branding.logoUrl.label", { defaultValue: "Logo URL" })}
            description={t("branding.logoUrl.desc", {
              defaultValue:
                "Public https URL to an image. Replaces the logo in the sidebar and login screen.",
            })}
            placeholder="https://example.com/logo.svg"
            value={logoUrl}
            onChange={setLogoUrl}
          />
          <FieldRow
            id="branding-favicon-url"
            label={t("branding.faviconUrl.label", {
              defaultValue: "Favicon URL",
            })}
            description={t("branding.faviconUrl.desc", {
              defaultValue:
                "Public https URL to a favicon image (ico/png/svg).",
            })}
            placeholder="https://example.com/favicon.ico"
            value={faviconUrl}
            onChange={setFaviconUrl}
          />
        </SettingsGroupCard>

        <div className="mt-4 flex gap-2">
          <Button onClick={onSave} disabled={saving} variant="select">
            {saving
              ? t("branding.saving", { defaultValue: "Saving..." })
              : t("branding.save", { defaultValue: "Save" })}
          </Button>
          <Button onClick={onReset} disabled={saving} variant="secondary">
            {t("branding.reset", { defaultValue: "Reset to defaults" })}
          </Button>
        </div>
      </div>
    </div>
  );
}
