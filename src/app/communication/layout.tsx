import { AppShell } from "@/components/layout/AppShell"

export default function CommunicationLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AppShell>{children}</AppShell>
}
