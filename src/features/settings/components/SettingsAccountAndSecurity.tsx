"use client"

import * as React from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { UserProfile } from "@/features/profile/types/profile"
import type { AuthOperationResult } from "@/features/settings/types/settings"
import { evaluatePasswordStrength } from "@/features/settings/utils/settingsCalculations"
import { cn } from "@/lib/utils"
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react"

export function AccountSettingsSection({ profile }: { profile: UserProfile }) {
  return (
    <div className="space-y-6">
      <Card className="border-border/80 bg-card/85">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg font-heading flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Account Identity
              </CardTitle>
              <CardDescription>
                Account identity linked with your CampusPro Profile and current
                authentication context
              </CardDescription>
            </div>
            <Link href="/profile">
              <Button type="button" variant="outline" size="sm">
                Edit Profile Details
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ReadOnlyField
              label="Full Name"
              value={profile.personalInfo.fullName || "Not set"}
              hint="Managed inside your Profile"
            />
            <ReadOnlyField
              label="Account ID"
              value={profile.userId}
              hint="Stable internal account identifier"
            />
            <ReadOnlyField
              label="Email Address"
              value={profile.personalInfo.email || "Unavailable"}
              hint={
                profile.personalInfo.emailManagedByAuth
                  ? "Managed by authentication provider (read-only locally)"
                  : "Local account contact"
              }
              icon={<Mail className="h-3.5 w-3.5 text-muted-foreground" />}
            />
            <ReadOnlyField
              label="Phone Number"
              value={profile.personalInfo.phone || "Not added"}
              hint="Optional contact number from Profile"
              icon={<Phone className="h-3.5 w-3.5 text-muted-foreground" />}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div className="rounded-lg border border-border/70 bg-secondary/25 p-3 space-y-1">
              <p className="text-[11px] font-medium text-muted-foreground">
                Authentication Provider
              </p>
              <p className="text-sm font-semibold text-foreground">
                CampusPro Local Demo Auth
              </p>
            </div>
            <div className="rounded-lg border border-border/70 bg-secondary/25 p-3 space-y-1">
              <p className="text-[11px] font-medium text-muted-foreground">
                Email Verification Status
              </p>
              <Badge variant="warning" className="text-[11px]">
                Requires Backend Auth
              </Badge>
            </div>
            <div className="rounded-lg border border-border/70 bg-secondary/25 p-3 space-y-1">
              <p className="text-[11px] font-medium text-muted-foreground">
                Profile Last Updated
              </p>
              <p className="text-xs font-medium text-foreground">
                {new Date(profile.updatedAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-secondary/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-foreground">
                Change Email Address
              </p>
              <p className="text-xs text-muted-foreground">
                Email changes require backend identity verification and confirmation
                tokens, so local editing is disabled for safety.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" disabled>
              Requires Backend Auth
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function SecuritySettingsSection({
  isSaving,
  onChangePassword,
  onSignOutOtherSessions,
}: {
  isSaving: boolean
  onChangePassword: (input: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }) => Promise<AuthOperationResult>
  onSignOutOtherSessions: () => Promise<AuthOperationResult>
}) {
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showCurrent, setShowCurrent] = React.useState(false)
  const [showNew, setShowNew] = React.useState(false)
  const [showConfirm, setShowConfirm] = React.useState(false)
  const [passwordFeedback, setPasswordFeedback] =
    React.useState<AuthOperationResult | null>(null)
  const [sessionFeedback, setSessionFeedback] =
    React.useState<AuthOperationResult | null>(null)

  const strength = React.useMemo(
    () => evaluatePasswordStrength(newPassword),
    [newPassword]
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = await onChangePassword({
      currentPassword,
      newPassword,
      confirmPassword,
    })
    setPasswordFeedback(result)
  }

  return (
    <div className="space-y-6">
      {/* Security Notice Banner */}
      <Card className="border-primary/25 bg-primary/5">
        <CardContent className="p-4 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-foreground">
              Security Safeguard Active
            </p>
            <p className="text-muted-foreground leading-relaxed">
              CampusPro never stores plaintext passwords or session secrets in{" "}
              <code>localStorage</code> or <code>sessionStorage</code>. Password
              validation runs locally, and updates require backend authentication
              endpoints.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Change Password Card */}
      <Card className="border-border/80 bg-card/85">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg font-heading flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-primary" />
                Change Password
              </CardTitle>
              <CardDescription>
                Validate strength requirements or proceed through the reset workflow
              </CardDescription>
            </div>
            <Link href="/forgot-password">
              <Button type="button" variant="ghost" size="sm" className="text-primary">
                Forgot Password?
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <PasswordInputField
              id="sec_current_password"
              label="Current Password"
              value={currentPassword}
              show={showCurrent}
              onChange={setCurrentPassword}
              onToggleShow={() => setShowCurrent((p) => !p)}
            />

            <PasswordInputField
              id="sec_new_password"
              label="New Password"
              value={newPassword}
              show={showNew}
              onChange={setNewPassword}
              onToggleShow={() => setShowNew((p) => !p)}
            />

            {newPassword.length > 0 && (
              <div className="rounded-lg border border-border/70 bg-secondary/20 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-muted-foreground">
                    Password Strength
                  </span>
                  <span
                    className={cn(
                      "font-semibold",
                      strength.score <= 1
                        ? "text-error"
                        : strength.score === 2
                        ? "text-warning"
                        : "text-success"
                    )}
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={cn(
                        "h-1.5 rounded-full transition-colors",
                        strength.score >= step
                          ? strength.score <= 1
                            ? "bg-error"
                            : strength.score === 2
                            ? "bg-warning"
                            : "bg-success"
                          : "bg-secondary"
                      )}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-muted-foreground pt-1">
                  <RequirementLine met={strength.hasMinLength} text="8+ characters" />
                  <RequirementLine met={strength.hasUppercase} text="Uppercase letter" />
                  <RequirementLine met={strength.hasLowercase} text="Lowercase letter" />
                  <RequirementLine met={strength.hasNumber} text="At least 1 number" />
                </div>
              </div>
            )}

            <PasswordInputField
              id="sec_confirm_password"
              label="Confirm New Password"
              value={confirmPassword}
              show={showConfirm}
              onChange={setConfirmPassword}
              onToggleShow={() => setShowConfirm((p) => !p)}
            />

            {passwordFeedback && (
              <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-foreground flex items-start gap-2">
                <Info className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                <span>{passwordFeedback.message}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <span className="text-xs text-muted-foreground">
                Requires connected authentication server to apply
              </span>
              <Button type="submit" disabled={isSaving}>
                Request Password Update
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Active Sessions & Login Status */}
      <Card className="border-border/80 bg-card/85">
        <CardHeader>
          <CardTitle className="text-base font-heading">
            Sessions &amp; Account Access
          </CardTitle>
          <CardDescription>
            Local browser session visibility and authentication actions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border/70 bg-background/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-foreground">
                  Current Browser Session
                </p>
                <Badge variant="success" className="text-[10px]">
                  Local Demo Context
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Multi-device session tracking and IP login audit history require a
                backend session store.
              </p>
            </div>

            <Link href="/login">
              <Button type="button" variant="outline" size="sm">
                <LogOut className="h-3.5 w-3.5" />
                Sign Out / Switch Account
              </Button>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div>
              <p className="text-sm font-medium text-foreground">
                Sign out from other devices
              </p>
              <p className="text-xs text-muted-foreground">
                Revokes refresh tokens once backend authentication is active.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => {
                void onSignOutOtherSessions().then(setSessionFeedback)
              }}
            >
              Sign Out Other Sessions
            </Button>
          </div>

          {sessionFeedback && (
            <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-foreground flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-warning shrink-0 mt-0.5" />
              <span>{sessionFeedback.message}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function ReadOnlyField({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string
  hint: string
  icon?: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="h-9 rounded-md border border-border/80 bg-secondary/20 px-3 flex items-center gap-2 text-sm text-foreground">
        {icon}
        <span className="truncate">{value}</span>
      </div>
      <p className="text-[11px] text-muted-foreground">{hint}</p>
    </div>
  )
}

function PasswordInputField({
  id,
  label,
  value,
  show,
  onChange,
  onToggleShow,
}: {
  id: string
  label: string
  value: string
  show: boolean
  onChange: (val: string) => void
  onToggleShow: () => void
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          className="pr-10"
        />
        <button
          type="button"
          aria-label={show ? `Hide ${label}` : `Show ${label}`}
          onClick={onToggleShow}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}

function RequirementLine({ met, text }: { met: boolean; text: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1", met && "text-success")}>
      <CheckCircle2 className="h-3 w-3 shrink-0" />
      <span>{text}</span>
    </span>
  )
}
