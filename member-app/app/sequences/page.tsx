export const dynamic = "force-dynamic";

import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import { getSequences } from "@/lib/content";

export default async function SequencesPage() {
  const sequences = await getSequences();
  return (
    <div>
      <PageHeader title="Your" gradientWord="Sequences" subtitle="Pick a goal to work toward" />

      <div className="space-y-3 px-6">
        {sequences.map((seq) => (
          <Link key={seq.id} href={`/sequences/${seq.id}`} className="block">
            <Card className="py-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg">{seq.title}</h2>
                <span className="label text-grey-500">
                  {seq.goal}
                </span>
              </div>
              <p className="mt-2 text-sm text-grey-300">{seq.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
