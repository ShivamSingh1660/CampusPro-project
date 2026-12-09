"use client"

import * as React from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AccountSettingsSection,
  SecuritySettingsSection,
} from "@/features/settings/components/SettingsAccountAndSecurity"
import {
  AppearanceSettingsSection,
  HelpSupportSection,
  NotificationsSettingsSection,
  PrivacyAndDataSection,
  RegionalPreferencesSection,
} from "@/features/settings/components/SettingsPreferencesSections"
import { useSettingsWorkspace } from "@/features/settings/hooks/useSettingsWorkspace"
import type { SettingsSectionId } from "@/features/settings/types/settings"
import { countEnabledNotificationCategories } from "@/features/settings/utils/settingsCalculations"
import { cn } from "@/lib/utils"
import {
  ArrowRight,
  Bell,
  Globe,
  HelpCircle,
  KeyRound,
  LayoutGrid,
  Palette,
  RotateCcw,
  Settings,
  Shield,
  User,
} from "lucide-react"

const SETTINGS_NAV_ITEMS: Array<{
  id: SettingsSectionId
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  {
    id: "overview",
    label: "Overview",
    description: "Account & setup summary",
    icon: LayoutGrid,
  },
  {
    id: "account",
    label: "Account",
    description: "Identity & verification",
    icon: User,
  },
  {
    id: "security",
    label: "Password & Security",
    description: "Password & sessions",
    icon: KeyRound,
  },
  {
    id: "appearance",
    label: "Appearance",
    description: "Theme & UI density",
    icon: Palette,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "In-app alert categories",
    icon: Bell,
  },
  {
    id: "privacy",
    label: "Privacy & Data",
    description: "Export, clear & account",
    icon: Shield,
  },
  {
    id: "regional",
    label: "Language & Region",
    description: "Date, clock & timezone",
    icon: Globe,
  },
  {
    id: "help",
    label: "Help & Support",
    description: "FAQs & diagnostics",
    icon: HelpCircle,
  },
]

export function SettingsCenterPage() {
  const {
    settings,
    profile,
    profileCompletion,
    activeSection,
    hasUnsavedChanges,
    pendingSectionSwitch,
    isLoading,
    isSaving,
    error,
    setHasUnsavedChanges,
    requestSectionChange,
    confirmDiscardAndSwitch,
    cancelSectionSwitch,
    saveSettingsPatch,
    resetToDefaults,
    exportDataJson,
    clearLocalData,
    submitPasswordChange,
    signOutOtherSessions,
    submitAccountDeletion,
    refresh,
  } = useSettingsWorkspace()

  const { theme, resolvedTheme } = useTheme()
  const [confirmReset, setConfirmReset] = React.useState(false)

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-96 lg:col-span-3 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="max-w-2xl mx-auto border-error/30 bg-error/5 my-8">
        <CardContent className="p-8 text-center space-y-3">
          <p className="font-semibold text-error">Unable to load Settings</p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  const enabledNotifCount = countEnabledNotificationCategories(
    settings.notifications.categories
  )

  return (
    <div
      className={cn(
        "animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12",
        settings.appearance.uiDensity === "compact" ? "space-y-4" : "space-y-6"
      )}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
            <Settings className="h-3.5 w-3.5" />
            Account &amp; Workspace Preferences
          </div>
          <h1 className="text-3xl font-bold font-heading tracking-tight text-foreground">
            Settings &amp; Account Center
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage appearance, notifications, privacy exports, regional formatting, and
            account security safeguards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!confirmReset ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Preferences
            </Button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-2.5 py-1">
              <span className="text-xs text-foreground">Reset to defaults?</span>
              <Button
                type="button"
                size="sm"
                disabled={isSaving}
                onClick={() => {
                  void resetToDefaults().then(() => setConfirmReset(false))
                }}
              >
                Confirm
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Unsaved Changes Guard Banner */}
      {pendingSectionSwitch && (
        <Card className="border-warning/40 bg-warning/10">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-medium text-foreground">
              You have unsaved changes in this section. Discard edits and switch sections?
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={confirmDiscardAndSwitch}
              >
                Discard &amp; Switch
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={cancelSectionSwitch}
              >
                Stay Here
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mobile Section Navigation */}
      <nav
        aria-label="Settings sections mobile navigation"
        className="flex lg:hidden gap-2 overflow-x-auto pb-1 scrollbar-hide"
      >
        {SETTINGS_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => requestSectionChange(item.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Main Split Layout: Desktop Left Rail + Section Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <aside className="hidden lg:block sticky top-20">
          <Card className="border-border/80 bg-card/85">
            <CardContent className="p-2.5 space-y-1">
              {SETTINGS_NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = activeSection === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => requestSectionChange(item.id)}
                    className={cn(
                      "w-full text-left rounded-lg px-3 py-2.5 transition-colors flex items-center gap-3 cursor-pointer",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-tight truncate">
                        {item.label}
                      </p>
                      <p className="text-[11px] opacity-75 truncate">
                        {item.description}
                      </p>
                    </div>
                  </button>
                )
              })}
            </CardContent>
          </Card>
        </aside>

        <div className="lg:col-span-3 space-y-6">
          {hasUnsavedChanges && !pendingSectionSwitch && (
            <div className="rounded-lg border border-warning/30 bg-warning/10 px-4 py-2 text-xs text-foreground">
              Unsaved preference edits in this section — click Save before switching.
            </div>
          )}

          {activeSection === "overview" && (
            <div className="space-y-6">
              {/* Account & Profile Shortcut Card */}
              <Card className="border-primary/20 bg-card/85">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <CardTitle className="text-lg font-heading">
                        {profile.personalInfo.fullName}
                      </CardTitle>
                      <CardDescription>{profile.personalInfo.email}</CardDescription>
                    </div>
                    <Link href="/profile">
                      <Button type="button" variant="outline" size="sm">
                        Open Career Profile
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Profile Completion (from Profile module)
                    </span>
                    <span className="font-semibold text-foreground">
                      {profileCompletion.percentage}%
                    </span>
                  </div>
                  <Progress
                    value={profileCompletion.percentage}
                    className="h-2 bg-secondary [&>div]:bg-primary"
                  />
                </CardContent>
              </Card>

              {/* Overview Summary Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <OverviewQuickCard
                  title="Appearance Preference"
                  value={`${(theme ?? "system").toUpperCase()} (${
                    resolvedTheme === "dark" ? "Purple" : "Green"
                  })`}
                  detail={`UI density: ${settings.appearance.uiDensity}`}
                  icon={<Palette className="h-4 w-4 text-primary" />}
                  onOpen={() => requestSectionChange("appearance")}
                />
                <OverviewQuickCard
                  title="Notification Preferences"
                  value={
                    settings.notifications.inAppEnabled
                      ? `${enabledNotifCount}/6 categories active`
                      : "In-app notifications off"
                  }
                  detail={`Lead time: ${settings.notifications.reminderLeadTime.replaceAll(
                    "_",
                    " "
                  )}`}
                  icon={<Bell className="h-4 w-4 text-info" />}
                  onOpen={() => requestSectionChange("notifications")}
                />
                <OverviewQuickCard
                  title="Security Status"
                  value="Local Demo Context"
                  detail="Backend auth required for password & session controls"
                  icon={<KeyRound className="h-4 w-4 text-warning" />}
                  onOpen={() => requestSectionChange("security")}
                />
                <OverviewQuickCard
                  title="Privacy & Formatting"
                  value={`${settings.regional.dateFormat} • ${settings.regional.timeFormat}`}
                  detail={`Export notes: ${
                    settings.privacy.includeNotesInExport ? "Yes" : "No"
                  } • ${settings.regional.timeZone}`}
                  icon={<Globe className="h-4 w-4 text-success" />}
                  onOpen={() => requestSectionChange("regional")}
                />
              </div>
            </div>
          )}

          {activeSection === "account" && (
            <AccountSettingsSection profile={profile} />
          )}

          {activeSection === "security" && (
            <SecuritySettingsSection
              isSaving={isSaving}
              onChangePassword={submitPasswordChange}
              onSignOutOtherSessions={signOutOtherSessions}
            />
          )}

          {activeSection === "appearance" && (
            <AppearanceSettingsSection
              settings={settings}
              isSaving={isSaving}
              onSave={saveSettingsPatch}
            />
          )}

          {activeSection === "notifications" && (
            <NotificationsSettingsSection
              settings={settings}
              isSaving={isSaving}
              onDirtyChange={setHasUnsavedChanges}
              onSave={saveSettingsPatch}
            />
          )}

          {activeSection === "privacy" && (
            <PrivacyAndDataSection
              settings={settings}
              isSaving={isSaving}
              onSave={saveSettingsPatch}
              onExportData={exportDataJson}
              onClearLocalData={clearLocalData}
              onDeleteAccount={submitAccountDeletion}
            />
          )}

          {activeSection === "regional" && (
            <RegionalPreferencesSection
              settings={settings}
              isSaving={isSaving}
              onDirtyChange={setHasUnsavedChanges}
              onSave={saveSettingsPatch}
            />
          )}

          {activeSection === "help" && <HelpSupportSection settings={settings} />}
        </div>
      </div>
    </div>
  )
}

function OverviewQuickCard({
  title,
  value,
  detail,
  icon,
  onOpen,
}: {
  title: string
  value: string
  detail: string
  icon: React.ReactNode
  onOpen: () => void
}) {
  return (
    <Card className="border-border/80 bg-card/85 hover:border-primary/40 transition-colors">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
          {icon}
        </div>
        <div>
          <p className="font-heading text-base font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{detail}</p>
        </div>
        <Button type="button" variant="ghost" size="sm" className="-ml-2" onClick={onOpen}>
          Configure
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </CardContent>
    </Card>
  )
}
