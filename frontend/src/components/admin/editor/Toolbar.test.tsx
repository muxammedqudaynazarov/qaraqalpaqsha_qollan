// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Editor } from "@tiptap/react";
import { afterEach, describe, expect, it } from "vitest";
import { buildExtensions } from "@/lib/admin/editor/extensions";
import { t } from "@/lib/i18n/kaa";
import { Toolbar } from "./Toolbar";

const e = t.admin.editor;
let editor: Editor;

afterEach(() => {
  cleanup();
  editor?.destroy();
});

/** 3×3 jadval, kursor ikkinchi qatorning ikkinchi katagida. */
function tableEditor() {
  editor = new Editor({
    extensions: buildExtensions(),
    content: "<table><tbody><tr><th>A</th><th>B</th><th>C</th></tr><tr><td>1</td><td>2</td><td>3</td></tr><tr><td>4</td><td>5</td><td>6</td></tr></tbody></table>",
  });
  let target = 0;
  editor.state.doc.descendants((node, pos) => {
    if (node.isText && node.text === "2") target = pos;
  });
  editor.commands.setTextSelection(target + 1);
  render(<Toolbar editor={editor} onImage={() => {}} />);
}

const count = (tag: string) => (editor.getHTML().match(new RegExp(`<${tag}[ >]`, "g")) ?? []).length;
const click = (label: string) => fireEvent.click(screen.getByRole("button", { name: label }));

describe("table controls", () => {
  it("deletes the current row and column", () => {
    tableEditor();

    click(e.deleteRow);
    expect(count("tr")).toBe(2);
    expect(editor.getHTML()).not.toContain(">2<");

    click(e.deleteColumn);
    expect(count("th")).toBe(2);
  });

  it("adds rows and columns before and after the cursor", () => {
    tableEditor();

    click(e.rowBefore);
    click(e.rowAfter);
    expect(count("tr")).toBe(5);

    click(e.columnBefore);
    click(e.columnAfter);
    expect(count("th")).toBe(5);
  });

  it("toggles the header row and deletes the whole table", () => {
    tableEditor();

    click(e.headerRow);
    expect(count("th")).toBe(0);

    click(e.tableDelete);
    expect(editor.getHTML()).not.toContain("<table");
  });
});

describe("text alignment", () => {
  it("aligns the current paragraph and can return it to the default", () => {
    editor = new Editor({ extensions: buildExtensions(), content: "<p>Mátin</p>" });
    editor.commands.setTextSelection(2);
    render(<Toolbar editor={editor} onImage={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: e.alignCenter }));
    expect(editor.getHTML()).toBe('<p data-align="center">Mátin</p>');
    fireEvent.click(screen.getByRole("button", { name: e.alignJustify }));
    expect(editor.getHTML()).toBe('<p data-align="justify">Mátin</p>');
    fireEvent.click(screen.getByRole("button", { name: e.alignLeft }));
    expect(editor.getHTML()).toBe('<p data-align="left">Mátin</p>');
  });
});
