import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import { COURSES } from "@/lib/courses";

export default function CoursesPage() {
  return (
    <div>
      <PageHeader title="Courses" subtitle="Learn the system" />

      <div className="space-y-4 px-6">
        {COURSES.map((c) => (
          <Card key={c.id} className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full insta-gradient-bg text-ink">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            </div>
            <div>
              <h2 className="font-display text-lg">{c.title}</h2>
              <p className="mt-1 text-sm text-grey-300">{c.desc}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
