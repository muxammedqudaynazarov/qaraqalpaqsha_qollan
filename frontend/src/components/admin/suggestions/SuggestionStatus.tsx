import { t } from "@/lib/i18n/kaa";
import type { SuggestionStatus as Status } from "@/lib/admin/types";

const STYLES: Record<Status, string> = {
  pending: "bg-[#fdf3dc] text-[#7a5a12]",
  accepted: "bg-accent-soft text-accent-dark",
  rejected: "bg-surface text-muted",
};

export function SuggestionStatus({ status }: { status: Status }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[status]}`}>{t.admin.suggestions.status[status]}</span>;
}
