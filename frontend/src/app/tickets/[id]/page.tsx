import { TicketView } from "@/components/TicketView";

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketView initialTicketId={Number(id)} />;
}

