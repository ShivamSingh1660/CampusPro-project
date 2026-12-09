import { CompanyDetailPage } from "@/features/companies/pages/CompanyDetailPage"

export default async function CompanyDetailRoutePage({
  params,
}: {
  params: Promise<{ companyId: string }>
}) {
  const { companyId } = await params
  return <CompanyDetailPage companyId={companyId} />
}
