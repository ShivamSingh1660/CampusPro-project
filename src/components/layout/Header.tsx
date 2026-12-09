"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Search, Bell, Menu, X } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { sidebarItems, bottomItems } from "@/components/layout/Sidebar"
import { calendarService } from "@/features/calendar/services/calendarService"
import type { UnifiedCalendarEvent } from "@/features/calendar/types/calendar"
import { settingsService } from "@/features/settings/services/settingsService"
import { filterCalendarAlertsBySettings } from "@/features/settings/utils/settingsCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"
import { cn } from "@/lib/utils"

export function Header() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [notifOpen, setNotifOpen] = React.useState(false)
  const [alerts, setAlerts] = React.useState<UnifiedCalendarEvent[]>([])
  const [inAppEnabled, setInAppEnabled] = React.useState(true)

  const refreshAlerts = React.useCallback(async () => {
    try {
      const [settings, agenda] = await Promise.all([
        settingsService.getUserSettings(),
        calendarService.getDashboardSummary(),
      ])
      setInAppEnabled(settings.notifications.inAppEnabled)
      const combined = [...agenda.overdueEvents, ...agenda.todayEvents.filter((e) => !e.isCompleted)]
      setAlerts(filterCalendarAlertsBySettings(combined, settings).slice(0, 6))
    } catch {
      // Safe fallback when reading local storage
    }
  }, [])

  React.useEffect(() => {
    let active = true

    async function loadInitialAlerts() {
      try {
        const [settings, agenda] = await Promise.all([
          settingsService.getUserSettings(),
          calendarService.getDashboardSummary(),
        ])
        if (!active) return
        setInAppEnabled(settings.notifications.inAppEnabled)
        const combined = [
          ...agenda.overdueEvents,
          ...agenda.todayEvents.filter((e) => !e.isCompleted),
        ]
        setAlerts(filterCalendarAlertsBySettings(combined, settings).slice(0, 6))
      } catch {
        // Safe fallback when reading local storage
      }
    }

    void loadInitialAlerts()
    const unsubs = [
      domainEvents.subscribe("settings:changed", () => void refreshAlerts()),
      domainEvents.subscribe("applications:changed", () => void refreshAlerts()),
      domainEvents.subscribe("studySessions:changed", () => void refreshAlerts()),
      domainEvents.subscribe("reminders:changed", () => void refreshAlerts()),
      domainEvents.subscribe("mockTest:sessionChanged", () => void refreshAlerts()),
    ]
    return () => {
      active = false
      unsubs.forEach((u) => u())
    }
  }, [refreshAlerts])

  React.useEffect(() => {
    if (!mobileMenuOpen && !notifOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false)
        setNotifOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [mobileMenuOpen, notifOpen])

  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full border-b border-border/40 bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="font-heading text-xl font-bold text-primary">
            CampusPro
          </Link>
        </div>
        
        <div className="hidden lg:flex flex-1 items-center gap-4 md:gap-8">
          <form className="relative w-full max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search jobs, mock interviews, preparation material..."
              className="w-full bg-secondary pl-9 md:w-[300px] lg:w-[400px]"
            />
          </form>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 relative">
          <ThemeToggle />
          <div className="relative">
            <button
              type="button"
              aria-label="Open notifications"
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((p) => !p)}
              className="relative rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              <Bell className="h-5 w-5" />
              {inAppEnabled && alerts.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="In-app notifications"
                className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-border bg-surface p-3.5 shadow-xl z-50 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                  <span className="text-xs font-semibold text-foreground">
                    In-App Alerts ({alerts.length})
                  </span>
                  <Link
                    href="/settings"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] font-medium text-primary hover:underline"
                  >
                    Preferences
                  </Link>
                </div>

                {!inAppEnabled ? (
                  <p className="text-xs text-muted-foreground py-2">
                    In-app alerts are disabled in Settings.
                  </p>
                ) : alerts.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {alerts.map((ev) => (
                      <Link
                        key={ev.id}
                        href={ev.href ?? "/calendar"}
                        onClick={() => setNotifOpen(false)}
                        className="block rounded-lg border border-border/70 bg-background/60 p-2.5 hover:border-primary/40 transition-colors"
                      >
                        <p className="text-xs font-semibold text-foreground truncate">
                          {ev.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {ev.statusLabel} • {ev.timeLabel}
                        </p>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground py-2">
                    No active due alerts matching your notification filters.
                  </p>
                )}

                <div className="border-t border-border/60 pt-2 flex justify-between items-center text-[11px]">
                  <Link
                    href="/calendar"
                    onClick={() => setNotifOpen(false)}
                    className="text-primary font-medium hover:underline"
                  >
                    Open Calendar
                  </Link>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>

          <Link href="/profile" aria-label="Open Profile">
            <Avatar className="h-8 w-8 cursor-pointer border border-border">
              <AvatarImage src="https://github.com/shadcn.png" alt="@student" />
              <AvatarFallback>ST</AvatarFallback>
            </Avatar>
          </Link>
        </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-xl">
            <div className="flex h-16 items-center justify-between px-4 border-b border-border/40">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="font-heading text-xl font-bold text-primary flex items-center gap-2"
              >
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">CP</span>
                </div>
                CampusPro
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              <nav className="space-y-1 px-3">
                {sidebarItems.map((item) => {
                  const isActive =
                    item.href !== "#" &&
                    (pathname === item.href ||
                      (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`)))
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  )
                })}
              </nav>
            </div>
            <div className="border-t border-border/40 p-4">
              <nav className="space-y-1">
                {bottomItems.map((item) => {
                  const isActive =
                    item.href !== "#" &&
                    (pathname === item.href || pathname.startsWith(`${item.href}/`))
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  )
                })}
              </nav>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
