"use client";

import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AdminApiError } from "@/lib/admin/client";
import { t } from "@/lib/i18n/kaa";

export type MergeOption = { id: number; label: string; secondary?: string };
const m = t.admin.merge;

/** Birlashtirish oynasi: qidirib nishonni tanlash → tasdiqlash. Manba variantlar ro'yxatiga kirmaydi. */
export function MergeDialog({ title, lead, targetLabel, sourceId, search, onConfirm, onClose }: {
  title: string; lead: string; targetLabel: string; sourceId: number;
  search: (q: string) => Promise<MergeOption[]>; onConfirm: (targetId: number) => Promise<void>; onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const [target, setTarget] = useState<MergeOption | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const options = useQuery({
    queryKey: ["merge-options", title, input],
    queryFn: () => search(input.trim()),
    placeholderData: keepPreviousData,
  });

  async function confirm() {
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      await onConfirm(target.id);
      onClose();
    } catch (e) {
      setError(e instanceof AdminApiError ? e.field("into") ?? e.message : t.auth.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          <Typography color="text.secondary">{lead}</Typography>
          <Autocomplete
            options={(options.data ?? []).filter((o) => o.id !== sourceId)}
            value={target}
            onChange={(_, value) => setTarget(value)}
            inputValue={input}
            onInputChange={(_, value) => setInput(value)}
            filterOptions={(x) => x}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            getOptionLabel={(o) => (o.secondary ? `${o.label} (${o.secondary})` : o.label)}
            loading={options.isFetching}
            noOptionsText={m.noOptions}
            renderInput={(params) => <TextField {...params} label={targetLabel} autoFocus />}
          />
          <Alert severity="warning">{m.irreversible}</Alert>
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={onClose}>{t.admin.cancel}</Button>
        <Button variant="contained" color="error" disabled={!target || busy} onClick={confirm}>{m.confirm}</Button>
      </DialogActions>
    </Dialog>
  );
}
