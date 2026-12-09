"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  BookOpen,
  Code2,
  FileBadge2,
  Users,
  BarChart3,
  Calendar,
  Bookmark,
  Bot,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  Target,
  ClipboardCheck,
  MessageSquareText,
  Building2,
} from "lucide-react"

export const sidebarItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Jobs & Internships", href: "/jobs", icon: Briefcase },
  { name: "Companies", href: "/companies", icon: Building2 },
  { name: "Applications", href: "/applications", icon: FileText },
  { name: "Preparation", href: "/preparation", icon: BookOpen },
  { name: "Coding", href: "/coding", icon: Code2 },
  { name: "Aptitude", href: "/aptitude", icon: Target },
  { name: "Mock Tests", href: "/mock-tests", icon: ClipboardCheck },
  { name: "Resume Builder", href: "/resume", icon: FileBadge2 },
  { name: "Interviews", href: "/interviews", icon: Users },
  { name: "Communication", href: "/communication", icon: MessageSquareText },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { name: "AI Assistant", href: "#", icon: Bot },
]

export const bottomItems = [
  { name: "Profile", href: "/profile", icon: User },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <div
      className={cn(
        "hidden lg:block relative h-full shrink-0 transition-[width] duration-300 ease-in-out",
        collapsed ? "w-0" : "w-64"
      )}
    >
      {/* Inner overflow clipper slides the fixed-width sidebar without losing scroll state */}
      <div className="h-full w-full overflow-hidden">
        <aside
          aria-label="Sidebar navigation"
          aria-hidden={collapsed}
          className={cn(
            "flex h-full w-64 flex-col border-r border-border/40 bg-surface transition-transform duration-300 ease-in-out",
            collapsed ? "-translate-x-full pointer-events-none" : "translate-x-0"
          )}
        >
          {/* Fixed Header */}
          <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-border/40">
            <Link
              href="/"
              tabIndex={collapsed ? -1 : undefined}
              className="font-heading text-xl font-bold text-primary flex items-center gap-2 truncate"
            >
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <span className="text-primary-foreground font-bold text-sm">CP</span>
              </div>
              CampusPro
            </Link>
          </div>

          {/* Conditionally Scrollable Navigation */}
          <div className="flex-1 min-h-0 overflow-y-auto sidebar-scroll py-4">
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
                    tabIndex={collapsed ? -1 : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors relative group",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-5 w-5 shrink-0",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground group-hover:text-foreground"
                      )}
                    />
                    <span>{item.name}</span>
                    {isActive && (
                      <span className="absolute right-2 h-1.5 w-1.5 rounded-full bg-primary" />
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Fixed Bottom Footer (Profile & Settings) */}
          <div className="shrink-0 border-t border-border/40 p-4 bg-surface">
            <nav className="space-y-1">
              {bottomItems.map((item) => {
                const isActive =
                  item.href !== "#" &&
                  (pathname === item.href || pathname.startsWith(`${item.href}/`))
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    tabIndex={collapsed ? -1 : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors group",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-5 w-5 shrink-0",
                        isActive ? "text-primary" : "group-hover:text-foreground"
                      )}
                    />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>
          </div>
        </aside>
      </div>

      {/* Boundary Arrow Toggle attached to the sidebar right boundary */}
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={cn(
          "absolute top-[74px] right-0 z-30 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground shadow-md transition-all duration-300 ease-in-out hover:bg-secondary hover:text-foreground hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
          collapsed ? "translate-x-2" : "translate-x-1/2"
        )}
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>
    </div>
  )
}
