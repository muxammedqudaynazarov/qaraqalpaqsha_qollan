"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { CALLOUT_KINDS, type Alignment } from "@/lib/admin/editor/extensions";
import { useStructure } from "@/lib/admin/queries";
import { t } from "@/lib/i18n/kaa";

const e = t.admin.editor;
const CODE_LANGUAGES = ["html", "css", "javascript", "php", "python", "cpp", "c", "csharp", "sql", "node", "bash", "json", "text"];

function Tool({ label, active, onClick, children, disabled }: { label: string; active?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled}
      onMouseDown={(ev) => ev.preventDefault()} onClick={onClick}
      className={`h-8 min-w-8 rounded-md px-2 text-[0.8125rem] font-medium disabled:opacity-40 ${active ? "bg-accent-soft text-accent-dark" : "text-ink hover:bg-surface"}`}>
      {children}
    </button>
  );
}

const ALIGN_TOOLS: [Alignment, string][] = [["left", e.alignLeft], ["center", e.alignCenter], ["right", e.alignRight], ["justify", e.alignJustify]];

/** Tekislash belgisi: to'rt chiziq, uzunligi va joylashuvi tekislashga mos. */
function AlignIcon({ align }: { align: Alignment }) {
  const lines: [number, number][] = {
    left: [[3, 21], [3, 15], [3, 19], [3, 13]],
    center: [[3, 21], [6, 18], [4, 20], [7, 17]],
    right: [[3, 21], [9, 21], [5, 21], [11, 21]],
    justify: [[3, 21], [3, 21], [3, 21], [3, 21]],
  }[align] as [number, number][];
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {lines.map(([x1, x2], i) => <path key={i} d={`M${x1} ${5 + i * 4.7}H${x2}`} />)}
    </svg>
  );
}

const Sep = () => <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />;

export function Toolbar({ editor, onImage }: { editor: Editor; onImage: () => void }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: ed }) => ({
      h2: ed.isActive("heading", { level: 2 }),
      h3: ed.isActive("heading", { level: 3 }),
      bold: ed.isActive("bold"),
      italic: ed.isActive("italic"),
      underline: ed.isActive("underline"),
      strike: ed.isActive("strike"),
      code: ed.isActive("code"),
      link: ed.isActive("link"),
      bulletList: ed.isActive("bulletList"),
      orderedList: ed.isActive("orderedList"),
      blockquote: ed.isActive("blockquote"),
      codeBlock: ed.isActive("codeBlock"),
      table: ed.isActive("table"),
      codeAttrs: ed.getAttributes("codeBlock"),
      callout: ed.isActive("callout") ? (ed.getAttributes("callout").kind as string) : null,
      align: ((ed.isActive("heading") ? ed.getAttributes("heading").align : ed.getAttributes("paragraph").align) ?? null) as Alignment | null,
      canUndo: ed.can().undo(),
      canRedo: ed.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();

  function setLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt(e.linkPrompt, previous ?? "https://");
    if (url === null) return;
    if (url.trim() === "" ) c().extendMarkRange("link").unsetLink().run();
    else c().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  return (
    <div className="sticky top-0 z-10 border-b border-line bg-white">
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
        <Tool label={e.h2} active={state.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>H2</Tool>
        <Tool label={e.h3} active={state.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>H3</Tool>
        <Sep />
        <Tool label={e.bold} active={state.bold} onClick={() => c().toggleBold().run()}><b>B</b></Tool>
        <Tool label={e.italic} active={state.italic} onClick={() => c().toggleItalic().run()}><i>I</i></Tool>
        <Tool label={e.underline} active={state.underline} onClick={() => c().toggleUnderline().run()}><u>U</u></Tool>
        <Tool label={e.strike} active={state.strike} onClick={() => c().toggleStrike().run()}><s>S</s></Tool>
        <Tool label={e.code} active={state.code} onClick={() => c().toggleCode().run()}><code>{"<>"}</code></Tool>
        <Tool label={e.link} active={state.link} onClick={setLink}>🔗</Tool>
        <Sep />
        {ALIGN_TOOLS.map(([align, label]) => (
          <Tool key={align} label={label} active={state.align === align}
            onClick={() => c().updateAttributes(editor.isActive("heading") ? "heading" : "paragraph", { align }).run()}>
            <AlignIcon align={align} />
          </Tool>
        ))}
        <Sep />
        <Tool label={e.bulletList} active={state.bulletList} onClick={() => c().toggleBulletList().run()}>• —</Tool>
        <Tool label={e.orderedList} active={state.orderedList} onClick={() => c().toggleOrderedList().run()}>1.</Tool>
        <Tool label={e.quote} active={state.blockquote} onClick={() => c().toggleBlockquote().run()}>❝</Tool>
        <Tool label={e.codeBlock} active={state.codeBlock} onClick={() => c().toggleCodeBlock().run()}>{"{ }"}</Tool>
        <Tool label={e.hr} onClick={() => c().setHorizontalRule().run()}>―</Tool>
        <Tool label={e.image} onClick={onImage}>🖼</Tool>
        <Tool label={e.table} active={state.table} onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>▦</Tool>
        <Sep />
        {CALLOUT_KINDS.map((kind) => (
          <Tool key={kind} label={e.callouts[kind]} active={state.callout === kind}
            onClick={() => (state.callout === kind ? c().lift("callout").run() : c().wrapIn("callout", { kind }).run())}>
            {e.callouts[kind]}
          </Tool>
        ))}
        <Tool label={e.details} onClick={() => c().insertContent({
          type: "details",
          content: [{ type: "detailsSummary", content: [{ type: "text", text: e.detailsSummary }] }, { type: "paragraph" }],
        }).run()}>▸ {e.details}</Tool>
        <Sep />
        <Tool label={e.undo} disabled={!state.canUndo} onClick={() => c().undo().run()}>↶</Tool>
        <Tool label={e.redo} disabled={!state.canRedo} onClick={() => c().redo().run()}>↷</Tool>
      </div>
      {state.codeBlock && <CodeBlockControls editor={editor} attrs={state.codeAttrs} />}
      {state.table && <TableControls editor={editor} />}
    </div>
  );
}

/** Jadval: qator/ustun qo'shish va o'chirish, sarlavha qatori, kataklarni birlashtirish/bo'lish. */
function TableControls({ editor }: { editor: Editor }) {
  const can = useEditorState({
    editor,
    selector: ({ editor: ed }) => ({
      deleteRow: ed.can().deleteRow(),
      deleteColumn: ed.can().deleteColumn(),
      merge: ed.can().mergeCells(),
      split: ed.can().splitCell(),
    }),
  });
  const c = () => editor.chain().focus();
  const button = "h-8 rounded-md border border-line bg-white px-2.5 text-[0.8125rem] hover:border-accent disabled:opacity-40";
  const danger = `${button} text-[#8a3a33] hover:border-[#c98a83]`;

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-line bg-surface px-3 py-2">
      <span className="text-[0.8125rem] font-semibold text-muted">{e.tableRows}</span>
      <button type="button" className={button} onClick={() => c().addRowBefore().run()} aria-label={e.rowBefore} title={e.rowBefore}>↑ +</button>
      <button type="button" className={button} onClick={() => c().addRowAfter().run()} aria-label={e.rowAfter} title={e.rowAfter}>↓ +</button>
      <button type="button" className={danger} disabled={!can.deleteRow} onClick={() => c().deleteRow().run()} aria-label={e.deleteRow} title={e.deleteRow}>✕</button>
      <span className="mx-2 h-5 w-px bg-line" aria-hidden="true" />
      <span className="text-[0.8125rem] font-semibold text-muted">{e.tableColumns}</span>
      <button type="button" className={button} onClick={() => c().addColumnBefore().run()} aria-label={e.columnBefore} title={e.columnBefore}>← +</button>
      <button type="button" className={button} onClick={() => c().addColumnAfter().run()} aria-label={e.columnAfter} title={e.columnAfter}>→ +</button>
      <button type="button" className={danger} disabled={!can.deleteColumn} onClick={() => c().deleteColumn().run()} aria-label={e.deleteColumn} title={e.deleteColumn}>✕</button>
      <span className="mx-2 h-5 w-px bg-line" aria-hidden="true" />
      <button type="button" className={button} onClick={() => c().toggleHeaderRow().run()}>{e.headerRow}</button>
      <button type="button" className={button} disabled={!can.merge} onClick={() => c().mergeCells().run()}>{e.mergeCells}</button>
      <button type="button" className={button} disabled={!can.split} onClick={() => c().splitCell().run()}>{e.splitCell}</button>
      <span className="flex-1" />
      <button type="button" className={danger} onClick={() => c().deleteTable().run()}>{e.tableDelete}</button>
    </div>
  );
}

/** Kod bloki sozlamalari: til, "ishga tushiriladigan", JS uchun tarmoq, SQL uchun dataset. */
function CodeBlockControls({ editor, attrs }: { editor: Editor; attrs: Record<string, unknown> }) {
  const datasets = useStructure("sql-datasets");
  const update = (next: Record<string, unknown>) => editor.chain().focus().updateAttributes("codeBlock", next).run();
  const language = (attrs.language as string | null) ?? "";

  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-line bg-surface px-3 py-2 text-[0.8125rem]">
      <label className="flex items-center gap-2">
        {e.language}
        <select value={language} onChange={(ev) => update({ language: ev.target.value || null })} className="h-8 rounded-md border border-line bg-white px-2">
          <option value="">—</option>
          {CODE_LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-1.5">
        <input type="checkbox" checked={Boolean(attrs.runnable)} onChange={(ev) => update({ runnable: ev.target.checked })} />
        {e.runnable}
      </label>
      {Boolean(attrs.runnable) && language === "javascript" && (
        <label className="flex items-center gap-1.5">
          <input type="checkbox" checked={Boolean(attrs.network)} onChange={(ev) => update({ network: ev.target.checked })} />
          {e.network}
        </label>
      )}
      {Boolean(attrs.runnable) && language === "sql" && (
        <label className="flex items-center gap-2">
          {e.dataset}
          <select value={(attrs.dataset as string | null) ?? ""} onChange={(ev) => update({ dataset: ev.target.value || null })} className="h-8 rounded-md border border-line bg-white px-2">
            <option value="">—</option>
            {datasets.data?.map((d) => <option key={d.id} value={d.slug}>{d.slug}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
