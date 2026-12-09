"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  SETTINGS_APP_VERSION,
  SETTINGS_FAQS,
  SETTINGS_SUPPORTED_TIMEZONES,
} from "@/features/settings/data/settingsFaq"
import type {
  AuthOperationResult,
  DateFormatPreference,
  NotificationCategoryPreferences,
  ReminderLeadTime,
  TimeFormatPreference,
  UiDensity,
  UpdateUserSettingsInput,
  UserSettingsRecord,
} from "@/features/settings/types/settings"
import {
  formatDateWithPreferences,
  formatTimeWithPreferences,
} from "@/features/settings/utils/settingsCalculations"
import { cn } from "@/lib/utils"
import {
  AlertTriangle,
  Bell,
  Copy,
  Download,
  Globe,
  HelpCircle,
  Info,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Shield,
  Sun,
  Trash2,
} from "lucide-react"

export function AppearanceSettingsSection({
  settings,
  isSaving,
  onSave,
}: {
  settings: UserSettingsRecord
  isSaving: boolean
  onSave: (patch: UpdateUserSettingsInput, message?: string) => Promise<boolean>
}) {
  const { theme, resolvedTheme, setTheme } = useTheme()

  const themeOptions: Array<{
    id: "light" | "dark" | "system"
    label: string
    detail: string
    accentLabel: string
    icon: React.ComponentType<{ className?: string }>
  }> = [
    {
      id: "light",
      label: "Light Theme",
      detail: "Clean slate light surfaces",
      accentLabel: "Green Primary Accent",
      icon: Sun,
    },
    {
      id: "dark",
      label: "Dark Theme",
      detail: "Deep dark workspace surfaces",
      accentLabel: "Purple Primary Accent",
      icon: Moon,
    },
    {
      id: "system",
      label: "System Default",
      detail: "Matches your OS appearance setting",
      accentLabel: "Auto Green / Purple",
      icon: Monitor,
    },
  ]

  return (
    <div className="space-y-6">
      <Card className="border-border/80 bg-card/85">
        <CardHeader>
          <CardTitle className="text-lg font-heading flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            Theme &amp; Brand Accents
          </CardTitle>
          <CardDescription>
            Connected directly to CampusPro&apos;s global ThemeProvider—changes apply
            immediately across every module and survive refresh.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themeOptions.map((opt) => {
              const Icon = opt.icon
              const isSelected = theme === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTheme(opt.id)
                    toast.success(`Theme switched to ${opt.label}`)
                  }}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-all cursor-pointer space-y-2",
                    isSelected
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : "border-border/80 bg-background/60 hover:border-primary/40"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Icon className="h-5 w-5 text-primary" />
                    {isSelected && (
                      <Badge variant="secondary" className="text-[10px]">
                        Active
                      </Badge>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{opt.label}</p>
                    <p className="text-xs text-muted-foreground">{opt.detail}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {opt.accentLabel}
                  </Badge>
                </button>
              )
            })}
          </div>

          <div className="rounded-lg border border-border/70 bg-secondary/20 p-3 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
            <span>
              Resolved active theme:{" "}
              <strong className="text-foreground uppercase">
                {resolvedTheme ?? theme ?? "system"}
              </strong>{" "}
              ({resolvedTheme === "dark" ? "Purple Accent" : "Green Accent"})
            </span>
            <span>Synced with Header theme toggle</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/85">
        <CardHeader>
          <CardTitle className="text-base font-heading">UI Density</CardTitle>
          <CardDescription>
            Adjust spacing density preference for cards and list rows
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(["comfortable", "compact"] as UiDensity[]).map((density) => {
            const active = settings.appearance.uiDensity === density
            return (
              <button
                key={density}
                type="button"
                disabled={isSaving}
                onClick={() =>
                  void onSave(
                    { appearance: { uiDensity: density } },
                    `UI density set to ${density}`
                  )
                }
                className={cn(
                  "rounded-xl border p-4 text-left transition-colors cursor-pointer space-y-1",
                  active
                    ? "border-primary bg-primary/10"
                    : "border-border/80 bg-background/60 hover:border-primary/40"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm capitalize text-foreground">
                    {density}
                  </span>
                  {active && <Badge variant="secondary">Selected</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">
                  {density === "comfortable"
                    ? "Balanced padding and airy card rhythm (default)."
                    : "Tighter spacing to fit more rows on smaller screens."}
                </p>
              </button>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}

export function NotificationsSettingsSection({
  settings,
  isSaving,
  onDirtyChange,
  onSave,
}: {
  settings: UserSettingsRecord
  isSaving: boolean
  onDirtyChange: (dirty: boolean) => void
  onSave: (patch: UpdateUserSettingsInput, message?: string) => Promise<boolean>
}) {
  return (
    <NotificationsFormBody
      key={settings.updatedAt}
      settings={settings}
      isSaving={isSaving}
      onDirtyChange={onDirtyChange}
      onSave={onSave}
    />
  )
}

function NotificationsFormBody({
  settings,
  isSaving,
  onDirtyChange,
  onSave,
}: {
  settings: UserSettingsRecord
  isSaving: boolean
  onDirtyChange: (dirty: boolean) => void
  onSave: (patch: UpdateUserSettingsInput, message?: string) => Promise<boolean>
}) {
  const [inAppEnabled, setInAppEnabled] = React.useState(
    settings.notifications.inAppEnabled
  )
  const [categories, setCategories] =
    React.useState<NotificationCategoryPreferences>(() => ({
      ...settings.notifications.categories,
    }))
  const [leadTime, setLeadTime] = React.useState<ReminderLeadTime>(
    settings.notifications.reminderLeadTime
  )

  const toggleCat = (key: keyof NotificationCategoryPreferences) => {
    setCategories((prev) => ({ ...prev, [key]: !prev[key] }))
    onDirtyChange(true)
  }

  const categoryRows: Array<{
    key: keyof NotificationCategoryPreferences
    title: string
    detail: string
  }> = [
    {
      key: "interviews",
      title: "Interview Reminders",
      detail: "Scheduled technical/HR rounds from Application Tracker & Calendar.",
    },
    {
      key: "applicationDeadlines",
      title: "Application Deadlines",
      detail: "Upcoming job opportunity deadlines from the Jobs catalog.",
    },
    {
      key: "studySessions",
      title: "Study Session Reminders",
      detail: "Planned & overdue study blocks in your Study Planner.",
    },
    {
      key: "mockTests",
      title: "Mock Test Alerts",
      detail: "Active timed assessment sessions awaiting completion.",
    },
    {
      key: "preparation",
      title: "Preparation & Personal Reminders",
      detail: "Personal reminders and revision alerts inside Header & Calendar.",
    },
    {
      key: "productUpdates",
      title: "Product Announcements",
      detail: "In-app release highlights once connected to platform updates.",
    },
  ]

  return (
    <div className="space-y-6">
      <Card className="border-border/80 bg-card/85">
        <CardHeader>
          <CardTitle className="text-lg font-heading flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Notification Preferences
          </CardTitle>
          <CardDescription>
            Controls what appears in the Header Notification Bell popover and in-app
            agenda alerts.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="rounded-xl border border-border/80 bg-secondary/20 p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-foreground">
                In-App Header Notifications
              </p>
              <p className="text-xs text-muted-foreground">
                Master toggle for the Header bell badge and alert feed
              </p>
            </div>
            <Button
              type="button"
              variant={inAppEnabled ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setInAppEnabled((p) => !p)
                onDirtyChange(true)
              }}
            >
              {inAppEnabled ? "Enabled" : "Disabled"}
            </Button>
          </div>

          <div className="space-y-2.5">
            {categoryRows.map((row) => {
              const checked = categories[row.key]
              return (
                <div
                  key={row.key}
                  className="rounded-lg border border-border/70 bg-background/60 p-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">{row.title}</p>
                    <p className="text-xs text-muted-foreground">{row.detail}</p>
                  </div>
                  <Button
                    type="button"
                    variant={checked ? "secondary" : "outline"}
                    size="sm"
                    disabled={!inAppEnabled}
                    onClick={() => toggleCat(row.key)}
                  >
                    {checked ? "On" : "Off"}
                  </Button>
                </div>
              )
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/60">
            <div className="space-y-1.5">
              <Label htmlFor="notif_lead_time">Reminder Lead Timing</Label>
              <select
                id="notif_lead_time"
                value={leadTime}
                onChange={(e) => {
                  setLeadTime(e.target.value as ReminderLeadTime)
                  onDirtyChange(true)
                }}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="same_day">Same day only</option>
                <option value="1_day_before">1 day before (Recommended)</option>
                <option value="2_days_before">2 days before</option>
              </select>
            </div>

            <div className="rounded-lg border border-border/70 bg-secondary/20 p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Email &amp; Push Delivery
                </span>
                <Badge variant="outline" className="text-[10px]">
                  Unavailable
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Requires backend email/push infrastructure; not simulated locally.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="button"
              disabled={isSaving}
              onClick={() =>
                void onSave(
                  {
                    notifications: {
                      inAppEnabled,
                      categories,
                      reminderLeadTime: leadTime,
                    },
                  },
                  "Notification preferences saved"
                )
              }
            >
              <Save className="h-4 w-4" />
              Save Notification Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function PrivacyAndDataSection({
  settings,
  isSaving,
  onSave,
  onExportData,
  onClearLocalData,
  onDeleteAccount,
}: {
  settings: UserSettingsRecord
  isSaving: boolean
  onSave: (patch: UpdateUserSettingsInput, message?: string) => Promise<boolean>
  onExportData: () => Promise<boolean>
  onClearLocalData: () => Promise<boolean>
  onDeleteAccount: (confirmText: string) => Promise<AuthOperationResult>
}) {
  const [confirmClear, setConfirmClear] = React.useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = React.useState("")
  const [deleteFeedback, setDeleteFeedback] =
    React.useState<AuthOperationResult | null>(null)

  return (
    <div className="space-y-6">
      <Card className="border-border/80 bg-card/85">
        <CardHeader>
          <CardTitle className="text-lg font-heading flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Privacy &amp; Personal Data Export
          </CardTitle>
          <CardDescription>
            Export your CampusPro workspace records or manage local browser data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border/70 bg-secondary/20 p-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">
                Public Profile Visibility
              </p>
              <p className="text-xs text-muted-foreground">
                Public sharing URLs are not supported without a hosted backend. Your
                profile remains strictly local to this browser.
              </p>
            </div>
            <Badge variant="outline">Private (Local Only)</Badge>
          </div>

          <div className="rounded-lg border border-border/70 bg-background/60 p-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">
                Include Personal Notes &amp; Answer Drafts in Export
              </p>
              <p className="text-xs text-muted-foreground">
                Applies to study notes, company notes, and interview Q&amp;A drafts.
                Passwords and tokens are always excluded.
              </p>
            </div>
            <Button
              type="button"
              variant={settings.privacy.includeNotesInExport ? "secondary" : "outline"}
              size="sm"
              disabled={isSaving}
              onClick={() =>
                void onSave(
                  {
                    privacy: {
                      includeNotesInExport: !settings.privacy.includeNotesInExport,
                    },
                  },
                  "Export preference updated"
                )
              }
            >
              {settings.privacy.includeNotesInExport ? "Included" : "Excluded"}
            </Button>
          </div>

          <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-foreground">Export My Data</p>
              <p className="text-xs text-muted-foreground">
                Downloads a credential-free JSON archive from existing repositories.
              </p>
            </div>
            <Button
              type="button"
              disabled={isSaving}
              onClick={() => void onExportData()}
            >
              <Download className="h-4 w-4" />
              Download JSON Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Clear Local Application Data */}
      <Card className="border-warning/30 bg-card/85">
        <CardHeader>
          <CardTitle className="text-base font-heading flex items-center gap-2 text-warning">
            <RotateCcw className="h-4 w-4" />
            Clear Local Application Activity
          </CardTitle>
          <CardDescription>
            Removes saved jobs, applications, study sessions, reminders, prep progress,
            mock tests, and preferences for the current user only.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {!confirmClear ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Preserves the shared Jobs catalog and other users&apos; records.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmClear(true)}
              >
                Clear Local Data
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border border-warning/40 bg-warning/10 p-4 space-y-3">
              <p className="text-xs text-foreground leading-relaxed">
                This will permanently erase local applications, saved jobs, study
                plans, reminders, coding/aptitude/mock test records, and settings for
                user <strong>{settings.userId}</strong>. Shared catalog data will remain
                intact.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => {
                    void onClearLocalData().then((ok) => {
                      if (ok) setConfirmClear(false)
                    })
                  }}
                >
                  Confirm Clear My Local Data
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Account Danger Zone */}
      <Card className="border-error/30 bg-error/5">
        <CardHeader>
          <CardTitle className="text-base font-heading flex items-center gap-2 text-error">
            <AlertTriangle className="h-4 w-4" />
            Delete Account (Danger Zone)
          </CardTitle>
          <CardDescription>
            Permanent account deletion requires server-side authentication and identity
            re-verification.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="delete_confirm_input" className="text-xs">
              Type <strong>DELETE</strong> to proceed with deletion request
            </Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                id="delete_confirm_input"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="sm:max-w-xs bg-background"
              />
              <Button
                type="button"
                variant="danger"
                disabled={isSaving}
                onClick={() => {
                  void onDeleteAccount(deleteConfirmText).then(setDeleteFeedback)
                }}
              >
                <Trash2 className="h-4 w-4" />
                Request Account Deletion
              </Button>
            </div>
          </div>

          {deleteFeedback && (
            <div className="rounded-lg border border-warning/40 bg-background/80 p-3 text-xs text-foreground flex items-start gap-2">
              <Info className="h-4 w-4 text-warning shrink-0 mt-0.5" />
              <span>{deleteFeedback.message}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function RegionalPreferencesSection({
  settings,
  isSaving,
  onDirtyChange,
  onSave,
}: {
  settings: UserSettingsRecord
  isSaving: boolean
  onDirtyChange: (dirty: boolean) => void
  onSave: (patch: UpdateUserSettingsInput, message?: string) => Promise<boolean>
}) {
  return (
    <RegionalFormBody
      key={settings.updatedAt}
      settings={settings}
      isSaving={isSaving}
      onDirtyChange={onDirtyChange}
      onSave={onSave}
    />
  )
}

function RegionalFormBody({
  settings,
  isSaving,
  onDirtyChange,
  onSave,
}: {
  settings: UserSettingsRecord
  isSaving: boolean
  onDirtyChange: (dirty: boolean) => void
  onSave: (patch: UpdateUserSettingsInput, message?: string) => Promise<boolean>
}) {
  const [dateFormat, setDateFormat] = React.useState<DateFormatPreference>(
    settings.regional.dateFormat
  )
  const [timeFormat, setTimeFormat] = React.useState<TimeFormatPreference>(
    settings.regional.timeFormat
  )
  const [timeZone, setTimeZone] = React.useState<string>(
    settings.regional.timeZone
  )

  const previewIso = "2026-12-09T14:30:00.000Z"
  const previewFormattedDate = formatDateWithPreferences(previewIso, {
    language: "en",
    dateFormat,
    timeFormat,
    timeZone,
  })
  const previewFormattedTime = formatTimeWithPreferences(previewIso, {
    language: "en",
    dateFormat,
    timeFormat,
    timeZone,
  })

  return (
    <Card className="border-border/80 bg-card/85">
      <CardHeader>
        <CardTitle className="text-lg font-heading flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          Language &amp; Regional Preferences
        </CardTitle>
        <CardDescription>
          Configure date formatting, 12h/24h clock display, and time zone preferences
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="reg_language">Display Language</Label>
          <select
            id="reg_language"
            value="en"
            disabled
            className="h-9 w-full rounded-md border border-input bg-secondary/30 px-3 text-sm text-foreground opacity-80"
          >
            <option value="en">English (Default)</option>
          </select>
          <p className="text-[11px] text-muted-foreground">
            Additional interface languages are hidden until full translations are added.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="reg_date_format">Date Format</Label>
            <select
              id="reg_date_format"
              value={dateFormat}
              onChange={(e) => {
                setDateFormat(e.target.value as DateFormatPreference)
                onDirtyChange(true)
              }}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
            >
              <option value="DD MMM YYYY">09 Dec 2026 (DD MMM YYYY)</option>
              <option value="MM/DD/YYYY">12/09/2026 (MM/DD/YYYY)</option>
              <option value="YYYY-MM-DD">2026-12-09 (ISO YYYY-MM-DD)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg_time_format">Time Format</Label>
            <select
              id="reg_time_format"
              value={timeFormat}
              onChange={(e) => {
                setTimeFormat(e.target.value as TimeFormatPreference)
                onDirtyChange(true)
              }}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
            >
              <option value="12h">12-hour (e.g., 2:30 PM)</option>
              <option value="24h">24-hour (e.g., 14:30)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg_timezone">Time Zone</Label>
          <select
            id="reg_timezone"
            value={timeZone}
            onChange={(e) => {
              setTimeZone(e.target.value)
              onDirtyChange(true)
            }}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
          >
            {SETTINGS_SUPPORTED_TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-lg border border-border/70 bg-secondary/20 p-3 text-xs text-muted-foreground">
          Sample Preview:{" "}
          <strong className="text-foreground">
            {previewFormattedDate} • {previewFormattedTime}
          </strong>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="button"
            disabled={isSaving}
            onClick={() =>
              void onSave(
                {
                  regional: {
                    dateFormat,
                    timeFormat,
                    timeZone,
                  },
                },
                "Regional preferences saved"
              )
            }
          >
            <Save className="h-4 w-4" />
            Save Regional Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function HelpSupportSection({ settings }: { settings: UserSettingsRecord }) {
  const { theme } = useTheme()

  const handleCopyDiagnostics = async () => {
    const diag = JSON.stringify(
      {
        app: "CampusPro",
        version: SETTINGS_APP_VERSION,
        theme: theme ?? "system",
        uiDensity: settings.appearance.uiDensity,
        regional: settings.regional,
        inAppNotificationsEnabled: settings.notifications.inAppEnabled,
      },
      null,
      2
    )
    try {
      await navigator.clipboard.writeText(diag)
      toast.success("Non-sensitive diagnostics copied to clipboard")
    } catch {
      toast.error("Clipboard access unavailable in this browser")
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-border/80 bg-card/85">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg font-heading flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" />
                Help, Diagnostics &amp; About CampusPro
              </CardTitle>
              <CardDescription>
                Platform answers, version information, and integration notes
              </CardDescription>
            </div>
            <Badge variant="secondary">v{SETTINGS_APP_VERSION}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {SETTINGS_FAQS.map((faq) => (
              <div
                key={faq.id}
                className="rounded-lg border border-border/70 bg-background/60 p-4 space-y-1.5"
              >
                <p className="text-sm font-semibold text-foreground">{faq.question}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border/80 bg-secondary/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Support Diagnostics Snapshot
              </p>
              <p className="text-xs text-muted-foreground">
                Copies app version, theme, and format preferences (no emails or tokens).
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopyDiagnostics()}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Diagnostics
            </Button>
          </div>

          <div className="rounded-lg border border-border/70 bg-background/60 p-3.5 text-xs text-muted-foreground">
            Direct support ticketing, email submission, and hosted Privacy Policy /
            Terms of Service pages require external hosted endpoints and are intentionally
            omitted rather than fabricated.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
