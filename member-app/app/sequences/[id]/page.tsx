export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { getSequenceById, getTemplatesForSequence } from "@/lib/content";
import SequenceDetailClient from "@/components/SequenceDetailClient";

export default async function SequenceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sequence = await getSequenceById(id);

  if (!sequence) notFound();

  const templates = await getTemplatesForSequence(id);

  return <SequenceDetailClient sequence={sequence} templates={templates} />;
}
