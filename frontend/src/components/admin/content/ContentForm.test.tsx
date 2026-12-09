// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminClient } from "@/lib/admin/client";
import { AdminProviders } from "../AdminProviders";
import { t } from "@/lib/i18n/kaa";
import { ContentForm } from "./ContentForm";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
afterEach(cleanup);

const me = { id: 1, name: "Admin", email: "a@b.c", role: "admin", is_active: true, must_change_password: false, has_password: true, providers: [], author: null, created_at: null };

function renderForm() {
  const client = {
    baseUrl: "x",
    get: vi.fn(async (path: string) => (path === "/me" ? { data: me } : { data: [] })),
    post: vi.fn(), put: vi.fn(), del: vi.fn(), upload: vi.fn(),
  } as unknown as AdminClient;
  render(<AdminProviders apiUrl="x" client={client}><ContentForm type="recipes" item={null} /></AdminProviders>);
}

describe("ContentForm slug", () => {
  it("fills the slug from the title while it is not edited by hand", async () => {
    renderForm();
    const title = await screen.findByLabelText(/Atı/);
    const slug = screen.getByLabelText(/Mánzil/) as HTMLInputElement;

    fireEvent.change(title, { target: { value: "Súwretti ortaǵa qoyıw: CSS!" } });
    expect(slug.value).toBe("suwretti-ortaga-qoyiw-css");

    fireEvent.change(slug, { target: { value: "suwret-ortada" } });
    fireEvent.change(title, { target: { value: "Basqa at" } });
    await waitFor(() => expect(slug.value).toBe("suwret-ortada"));
  });
});

const item = (over: Record<string, unknown> = {}) => ({
  id: 9, title: "Retsept", slug: "retsept", status: "draft", author: { id: 1, name: "Men" }, authors: [{ id: 3, name: "Men" }],
  fields: { language_id: null, body_html: "<p>x</p>" }, review_note: null, updated_at: null, published_at: null, ...over,
});

function renderAs(role: string, current: ReturnType<typeof item> | null) {
  const client = {
    baseUrl: "x",
    get: vi.fn(async (path: string) => (path === "/me" ? { data: { ...me, role, can_approve: role === "admin" } } : { data: [] })),
    post: vi.fn().mockResolvedValue({ data: { ...item(), id: 10 } }), put: vi.fn().mockResolvedValue({ data: item() }), del: vi.fn(), upload: vi.fn(),
  } as unknown as AdminClient;
  render(<AdminProviders apiUrl="x" client={client}><ContentForm type="recipes" item={current as never} /></AdminProviders>);
  return client;
}

describe("ContentForm roles", () => {
  it("hides the authors field from volunteers and never sends authors for them", async () => {
    const client = renderAs("volunteer", null);
    fireEvent.change(await screen.findByLabelText(/Atı/), { target: { value: "Meniń retseptim" } });
    expect(screen.queryByText(t.admin.fields.authors)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: t.admin.save }));
    await waitFor(() => expect(client.post).toHaveBeenCalled());
    expect((client.post as ReturnType<typeof vi.fn>).mock.calls[0][1]).not.toHaveProperty("authors");
  });

  it("lets the admin publish straight away", async () => {
    renderAs("admin", item());
    expect(await screen.findByRole("button", { name: t.admin.content.publishNow })).toBeTruthy();
    expect(screen.queryByRole("button", { name: t.admin.content.submit })).toBeNull();
  });

  it("does not give editors approval buttons or direct edits of published material", async () => {
    renderAs("editor", item({ status: "in_review", author: { id: 5, name: "Basqa" } }));
    await screen.findByLabelText(/Atı/);
    expect(screen.queryByRole("button", { name: t.admin.content.approve })).toBeNull();
    cleanup();

    renderAs("editor", item({ status: "published", author: { id: 5, name: "Basqa" } }));
    expect(await screen.findByText(t.admin.content.publishedAdminOnly)).toBeTruthy();
    expect((screen.getByLabelText(/Atı/) as HTMLInputElement).disabled).toBe(true);
  });
});
