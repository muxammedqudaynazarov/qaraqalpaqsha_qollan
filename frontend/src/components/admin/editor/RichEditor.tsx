"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { useState } from "react";
import { buildExtensions } from "@/lib/admin/editor/extensions";
import { MediaPicker } from "./MediaPicker";
import { Toolbar } from "./Toolbar";

/** TipTap muharriri: HTML qiymat (backend allowlist'iga mos) bilan ishlaydi. */
export function RichEditor({ id, value, onChange, editable = true }: { id: string; value: string; onChange: (html: string) => void; editable?: boolean }) {
  const [picking, setPicking] = useState(false);
  const editor = useEditor({
    extensions: buildExtensions(),
    content: value,
    editable,
    immediatelyRender: false,
    editorProps: { attributes: { id, class: "tiptap-content min-h-[320px] px-4 py-3 outline-none" } },
    onUpdate: ({ editor: ed }) => onChange(ed.isEmpty ? "" : ed.getHTML()),
  });

  if (!editor) return <div className="min-h-[360px] rounded-xl border border-line bg-surface" />;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white focus-within:border-accent">
      {editable && <Toolbar editor={editor} onImage={() => setPicking(true)} />}
      <EditorContent editor={editor} />
      {picking && (
        <MediaPicker onClose={() => setPicking(false)} onPick={(m) => {
          editor.chain().focus().setImage({ src: m.url, alt: m.original_name.replace(/\.[a-z0-9]+$/i, "") }).run();
          setPicking(false);
        }} />
      )}
    </div>
  );
}
