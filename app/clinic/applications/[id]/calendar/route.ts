import { requireRole } from "@/lib/auth";
import { getApplicationForClinic } from "@/lib/candidate";
import { buildIcs, splitInterview } from "@/lib/interview-details";

// The interview as a calendar file (.ics) for the clinic. Only an application to one of the signed in clinic's own jobs is found
// (getApplicationForClinic reads as them), and anyone on the team, including a view only member, may add it to their own calendar.
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireRole("clinic");
  const { id } = await params;
  if (!UUID.test(id)) return new Response("Not found", { status: 404 });
  const found = await getApplicationForClinic(id);
  if (!found || found.application.status !== "interview") return new Response("Not found", { status: 404 });
  const a = found.application;
  const { interview, link } = splitInterview(a.clinic_message);
  const ics = interview ? buildIcs({ id: a.id, jobTitle: a.job_title, clinicName: a.clinic_name ?? "the clinic", interview, link, candidateName: a.applicant.name ?? null }) : null;
  if (!ics) return new Response("Not found", { status: 404 });
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="interview.ics"', "Cache-Control": "private, no-store" } });
}
