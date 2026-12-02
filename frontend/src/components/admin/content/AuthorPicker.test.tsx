// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminClient } from "@/lib/admin/client";
import type { AuthorChip } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { AdminProviders } from "../AdminProviders";
import { AuthorPicker, toAuthorPayload } from "./AuthorPicker";

afterEach(cleanup);

const known = { id: 7, slug: "ibrayim-yusupov", name: "Ibrayım Yusupov", bio: null, avatar_url: null, avatar_media_id: null, links: {}, user_id: null };

function setup(initial: AuthorChip[] = []) {
  const client = {
    baseUrl: "x",
    get: vi.fn().mockResolvedValue({ data: [known], meta: { current_page: 1, last_page: 1, per_page: 10, total: 1 } }),
  } as unknown as AdminClient;
  const changes: AuthorChip[][] = [];
  function Harness() {
    const [value, setValue] = useState<AuthorChip[]>(initial);
    return <AuthorPicker value={value} onChange={(next) => { changes.push(next); setValue(next); }} />;
  }
  render(<AdminProviders apiUrl="x" client={client}><Harness /></AdminProviders>);
  return changes;
}

const input = () => screen.getByLabelText(t.admin.authorPicker.search);

describe("AuthorPicker", () => {
  it("adds a hand-typed name with Enter, without choosing from the list", () => {
    const changes = setup();
    fireEvent.change(input(), { target: { value: "  Tóreniyaz Qudaybergenov " } });
    fireEvent.keyDown(input(), { key: "Enter" });

    expect(changes.at(-1)).toEqual([{ name: "Tóreniyaz Qudaybergenov" }]);
    expect(screen.getByText("Tóreniyaz Qudaybergenov")).toBeTruthy();
    expect((input() as HTMLInputElement).value).toBe("");
  });

  it("adds a typed name with the add button too, and still offers existing authors", async () => {
    const changes = setup();
    fireEvent.change(input(), { target: { value: "Ibr" } });
    fireEvent.click(await screen.findByRole("button", { name: /Ibrayım Yusupov/ }));
    expect(changes.at(-1)).toEqual([{ id: 7, slug: "ibrayim-yusupov", name: "Ibrayım Yusupov", avatar_url: null }]);

    fireEvent.change(input(), { target: { value: "Jańa Avtor" } });
    fireEvent.click(screen.getByRole("button", { name: t.admin.authorPicker.add }));
    await waitFor(() => expect(changes.at(-1)?.map((a) => a.name)).toEqual(["Ibrayım Yusupov", "Jańa Avtor"]));
  });

  it("ignores blank and duplicate names", () => {
    const changes = setup([{ name: "Ali" }]);
    fireEvent.change(input(), { target: { value: "ali" } });
    fireEvent.keyDown(input(), { key: "Enter" });
    fireEvent.change(input(), { target: { value: "   " } });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(changes).toEqual([]);
  });

  it("sends ids for known authors and names for new ones", () => {
    expect(toAuthorPayload([{ id: 7, name: "Ibrayım" }, { name: "Jańa" }])).toEqual([{ id: 7 }, { name: "Jańa" }]);
  });
});
