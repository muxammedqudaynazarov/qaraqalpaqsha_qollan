import Chip from "@mui/material/Chip";
import type { SuggestionStatus as Status } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";

const COLOR: Record<Status, "warning" | "success" | "default"> = { pending: "warning", accepted: "success", rejected: "default" };

export function SuggestionStatus({ status }: { status: Status }) {
  return <Chip size="small" color={COLOR[status]} variant={status === "rejected" ? "outlined" : "filled"} label={t.admin.suggestions.status[status]} />;
}
