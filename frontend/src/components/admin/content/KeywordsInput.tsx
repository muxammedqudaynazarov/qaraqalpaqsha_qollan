"use client";

import Autocomplete from "@mui/material/Autocomplete";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import { useState } from "react";

const MAX = 20;

/**
 * Kalit so'zlar: yozib Enter (yoki vergul) bosiladi, chip bo'lib qo'shiladi; chip'dagi ✕ o'chiradi.
 * Takrorlar (katta-kichik harfsiz) qo'shilmaydi.
 */
export function KeywordsInput({ id, label, value, onChange, error, hint, disabled, max = MAX }: {
  id: string; label: string; value: string[]; onChange: (v: string[]) => void; error?: string; hint?: string; disabled?: boolean; max?: number;
}) {
  const [input, setInput] = useState("");
  /** Bir yoki bir nechta so'zni (masalan, vergul bilan joylangan) bir martada qo'shadi. */
  const add = (raws: string[]) => {
    const next = [...value];
    for (const raw of raws) {
      const word = raw.replace(/\s+/g, " ").trim();
      if (word && next.length < max && !next.some((v) => v.toLowerCase() === word.toLowerCase())) next.push(word);
    }
    if (next.length !== value.length) onChange(next);
  };

  return (
    <Autocomplete
      id={id}
      multiple
      freeSolo
      options={[]}
      value={value}
      disabled={disabled}
      inputValue={input}
      onInputChange={(_, text, reason) => {
        if (reason === "input" && text.includes(",")) {
          add(text.split(",").slice(0, -1));
          setInput(text.split(",").at(-1) ?? "");
          return;
        }
        setInput(text);
      }}
      onChange={(_, next, reason) => {
        if (reason === "createOption") {
          add([String(next.at(-1) ?? "")]);
          setInput("");
        } else {
          onChange(next.map(String));
        }
      }}
      renderValue={(items, getItemProps) => items.map((word, index) => {
        const { key, ...props } = getItemProps({ index });
        return <Chip key={key} size="small" label={word} {...props} />;
      })}
      renderInput={(params) => <TextField {...params} label={label} error={!!error} helperText={error ?? hint} />}
    />
  );
}
