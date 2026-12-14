import { requireUser } from "@/lib/auth";
import { CreateInvitationForm } from "@/components/dashboard/CreateInvitationForm";
import { resolveTemplateId } from "@/lib/validation-helpers";

export const metadata = { title: "New invitation" };

export default async function NewInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  await requireUser("/dashboard/new");
  const { template } = await searchParams;
  const defaultTemplate = resolveTemplateId(template);

  // Default to a pleasant evening ceremony six months from today.
  const future = new Date();
  future.setMonth(future.getMonth() + 6);
  const defaultDate = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, "0")}-${String(future.getDate()).padStart(2, "0")}T17:00`;

  return <CreateInvitationForm defaultTemplate={defaultTemplate} defaultDate={defaultDate} />;
}
