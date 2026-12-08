import * as React from "react"
import { cn } from "@/lib/utils"

interface CompanyAvatarProps {
  companyName: string
  companyLogo?: string
  size?: "md" | "lg"
  className?: string
}

export function CompanyAvatar({
  companyName,
  companyLogo,
  size = "md",
  className,
}: CompanyAvatarProps) {
  const initials = React.useMemo(() => {
    if (companyLogo && companyLogo.trim().length <= 3 && !companyLogo.startsWith("http")) {
      return companyLogo.trim().toUpperCase()
    }
    const words = companyName.trim().split(/\s+/)
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase()
    }
    return companyName.slice(0, 2).toUpperCase()
  }, [companyLogo, companyName])

  return (
    <div
      aria-hidden="true"
      className={cn(
        "shrink-0 rounded-xl border border-primary/20 bg-primary/10 text-primary font-heading font-bold flex items-center justify-center shadow-sm select-none",
        size === "lg" ? "h-14 w-14 text-lg" : "h-12 w-12 text-sm",
        className
      )}
    >
      {initials}
    </div>
  )
}
