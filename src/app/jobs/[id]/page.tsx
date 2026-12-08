import { JobDetailsView } from "@/features/jobs/components/JobDetailsView"

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <JobDetailsView jobId={id} />
}
