// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminClient } from "@/lib/admin/client";
import { AdminProviders } from "../AdminProviders";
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
