// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminClient } from "@/lib/admin/client";
import type { EditSuggestion } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { AdminProviders } from "../AdminProviders";
import { SuggestForm } from "./SuggestForm";
import { SuggestionReview } from "./SuggestionReview";
import { SuggestionsList } from "./SuggestionsList";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
afterEach(cleanup);

const s = t.admin.suggestions;
const me = (role: string) => ({ data: { id: 1, name: "Redaktor", email: "r@q.uz", role, is_active: true, must_change_password: false, has_password: true, providers: [], author: null, created_at: null } });

const suggestion: EditSuggestion = {
  id: 7, type: "articles", target: { id: 12, title: "fetch() tiykarları", path: "/news/fetch" }, fields: ["title", "body_html"],
  note: "Qáte dúzetildi", status: "pending", review_note: null, user: { id: 3, name: "Gúlnar" }, reviewer: null,
  created_at: "2026-12-09T10:00:00+05:00", reviewed_at: null,
  proposed: { title: "fetch() hám async", body_html: "<p>Jańa tekst.</p>" },
  base: { title: "fetch() tiykarları", body_html: "<p>Eski tekst.</p>" },
  current: { title: "fetch() tiykarları", body_html: "<p>Eski tekst.</p>" },
  stale: false,
};

function fakeClient(role: string, routes: Record<string, unknown>): AdminClient {
  return {
    baseUrl: "http://api.test",
    get: vi.fn().mockImplementation(async (path: string) => (path.startsWith("/me") ? me(role) : routes[path])),
    post: vi.fn().mockResolvedValue({ data: { ...suggestion, status: "accepted", review_note: "Raxmet" } }),
    put: vi.fn(), del: vi.fn().mockResolvedValue(undefined), upload: vi.fn(),
  } as unknown as AdminClient;
}

const renderWith = (client: AdminClient, node: React.ReactNode) => render(<AdminProviders apiUrl="http://api.test" client={client}>{node}</AdminProviders>);

describe("SuggestForm", () => {
  it("sends only the fields the user changed, with a note", async () => {
    const client = fakeClient("volunteer", {
      "/suggestions/target/articles/12": { data: { type: "articles", id: 12, title: "fetch() tiykarları", editable: ["title", "excerpt", "body_html"], fields: { title: "fetch() tiykarları", excerpt: "Qısqasha", body_html: "<p>Eski tekst.</p>" } } },
    });
    (client.post as ReturnType<typeof vi.fn>).mockResolvedValue({ data: suggestion });
    renderWith(client, <SuggestForm type="articles" id={12} />);

    fireEvent.change(await screen.findByLabelText(t.admin.fields.title), { target: { value: "fetch() hám async" } });
    fireEvent.change(screen.getByLabelText(t.admin.suggest.note), { target: { value: "Atı anıqlandı" } });
    fireEvent.click(screen.getByRole("button", { name: t.admin.suggest.submit }));

    await waitFor(() => expect(client.post).toHaveBeenCalledWith("/suggestions", {
      type: "articles", id: 12, fields: { title: "fetch() hám async" }, note: "Atı anıqlandı",
    }));
    expect(await screen.findByText(t.admin.suggest.sent)).toBeTruthy();
  });
});

describe("SuggestionReview", () => {
  it("shows a word diff and lets a reviewer accept with a note", async () => {
    const client = fakeClient("editor", { "/suggestions/7": { data: suggestion } });
    const { container } = renderWith(client, <SuggestionReview id={7} />);

    await screen.findByText("Qáte dúzetildi");
    expect([...container.querySelectorAll("del")].map((d) => d.textContent?.trim())).toEqual(expect.arrayContaining(["tiykarları", "Eski"]));
    expect([...container.querySelectorAll("ins")].map((d) => d.textContent?.trim())).toEqual(expect.arrayContaining(["hám async", "Jańa"]));
    expect(screen.queryByText(s.stale)).toBeNull();

    fireEvent.change(screen.getByLabelText(s.reviewNote), { target: { value: "Raxmet" } });
    fireEvent.click(screen.getByRole("button", { name: s.accept }));
    await waitFor(() => expect(client.post).toHaveBeenCalledWith("/suggestions/7/accept", { review_note: "Raxmet" }));
  });

  it("warns when the material changed after the proposal, and hides decisions from volunteers", async () => {
    const client = fakeClient("volunteer", { "/suggestions/7": { data: { ...suggestion, stale: true } } });
    renderWith(client, <SuggestionReview id={7} />);

    expect(await screen.findByText(s.stale)).toBeTruthy();
    expect(screen.queryByRole("button", { name: s.accept })).toBeNull();
  });
});

describe("SuggestionsList", () => {
  it("lists pending proposals with links to review them", async () => {
    const client = fakeClient("editor", { "/suggestions?status=pending": { data: [suggestion], meta: { current_page: 1, last_page: 1, per_page: 20, total: 1 } } });
    renderWith(client, <SuggestionsList />);

    const link = await screen.findByRole("link", { name: "fetch() tiykarları" });
    expect(link.getAttribute("href")).toBe("/dashboard/suggestions/7");
    const row = link.closest("tr")!;
    expect(within(row).getByText("Gúlnar")).toBeTruthy();
  });
});
