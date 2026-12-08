import type { ApplicationStatus } from "@/features/applications/types/application"

export interface StatusPresentation {
  label: ApplicationStatus
  badgeClass: string
  dotClass: string
  borderAccentClass: string
}

export const APPLICATION_STATUS_STYLES: Record<ApplicationStatus, StatusPresentation> = {
  Applied: {
    label: "Applied",
    badgeClass: "border-info/30 bg-info/10 text-info",
    dotClass: "bg-info",
    borderAccentClass: "border-t-info",
  },
  "Under Review": {
    label: "Under Review",
    badgeClass: "border-warning/30 bg-warning/10 text-warning",
    dotClass: "bg-warning",
    borderAccentClass: "border-t-warning",
  },
  Interview: {
    label: "Interview",
    badgeClass: "border-primary/30 bg-primary/10 text-primary",
    dotClass: "bg-primary",
    borderAccentClass: "border-t-primary",
  },
  Offer: {
    label: "Offer",
    badgeClass: "border-success/30 bg-success/10 text-success",
    dotClass: "bg-success",
    borderAccentClass: "border-t-success",
  },
  Rejected: {
    label: "Rejected",
    badgeClass: "border-error/30 bg-error/10 text-error",
    dotClass: "bg-error",
    borderAccentClass: "border-t-error",
  },
  Withdrawn: {
    label: "Withdrawn",
    badgeClass: "border-border bg-secondary text-muted-foreground",
    dotClass: "bg-muted-foreground",
    borderAccentClass: "border-t-muted-foreground",
  },
}
