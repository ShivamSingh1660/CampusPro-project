import { SubjectWorkspaceView } from "@/features/preparation/components/SubjectWorkspaceView"

export default async function PreparationSubjectPage({
  params,
}: {
  params: Promise<{ subjectId: string }>
}) {
  const { subjectId } = await params
  return <SubjectWorkspaceView subjectId={subjectId} />
}
