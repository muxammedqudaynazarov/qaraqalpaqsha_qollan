import Link from "next/link";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { paths } from "@/lib/paths";
import type { Task } from "@/lib/types";

export function TaskCard({ task }: { task: Pick<Task, "slug" | "title" | "difficulty" | "language"> }) {
  return (
    <Link href={paths.task(task.slug)} className="flex h-full flex-col gap-3 rounded-xl border border-line bg-white p-4 text-ink no-underline hover:border-accent">
      <span className="flex items-center justify-between gap-2">
        <DifficultyBadge value={task.difficulty} />
        {task.language && <span className="font-mono text-xs text-subtle">{task.language.name}</span>}
      </span>
      <span className="font-semibold leading-snug">{task.title}</span>
    </Link>
  );
}
