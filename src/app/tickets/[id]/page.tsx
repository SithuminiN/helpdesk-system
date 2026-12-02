import { TicketConversationWorkspace } from "@/components/frontend3/TicketConversationWorkspace";

export default async function TicketDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketConversationWorkspace initialTicketId={id} />;
}

