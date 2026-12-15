// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminClient } from "@/lib/admin/client";
import type { AuthorItem } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { AccountLink } from "./AccountLink";
import { AdminProviders } from "./AdminProviders";

afterEach(cleanup);
const a = t.admin.authorsPage;

const base: AuthorItem = {
  id: 9, slug: "kuanish", name: "Barlıqbaev Kuanish", bio: null, avatar_url: null, avatar_media_id: null, cover_url: null, cover_media_id: null, user_id: null,
  headline: null, status: null, city: null, region: null, country: null, education: [], experience: [], skills: [], email: null, phone: null, links: {},
};

function setup() {
  const client = {
    baseUrl: "https://api.qollan.uz",
    get: vi.fn(async (path: string) => path.startsWith("/users")
      ? { data: [{ id: 3, name: "Kuanish", email: "k@qollan.uz", role: "volunteer" }], meta: { current_page: 1, last_page: 1, per_page: 10, total: 1 } }
      : { data: { registration_open: true, providers: [], turnstile_site_key: null } }),
    put: vi.fn(async (_path: string, body: { user_id: number | null }) => ({ data: { ...base, user_id: body.user_id } })),
    post: vi.fn(), del: vi.fn(), upload: vi.fn(),
  } as unknown as AdminClient;
  vi.spyOn(window, "confirm").mockReturnValue(true);
  return client;
}

describe("AccountLink (admin)", () => {
  it("links an external author to the chosen user", async () => {
    const client = setup();
    const onChanged = vi.fn();
    render(<AdminProviders apiUrl="https://api.qollan.uz" client={client}><AccountLink author={base} onChanged={onChanged} /></AdminProviders>);

    expect(screen.getByText(a.accountNone)).toBeTruthy();
    const input = screen.getByLabelText(a.accountPick);
    fireEvent.change(input, { target: { value: "Kua" } });
    fireEvent.click(await screen.findByText("Kuanish (k@qollan.uz)"));
    fireEvent.click(screen.getByRole("button", { name: a.link }));

    await waitFor(() => expect(client.put).toHaveBeenCalledWith("/authors/9/user", { user_id: 3 }));
    await waitFor(() => expect(onChanged).toHaveBeenCalledWith(expect.objectContaining({ user_id: 3 })));
  });

  it("unlinks after confirmation", async () => {
    const client = setup();
    render(<AdminProviders apiUrl="https://api.qollan.uz" client={client}>
      <AccountLink author={{ ...base, user_id: 3, user: { id: 3, name: "Kuanish", email: "k@qollan.uz" } }} onChanged={vi.fn()} />
    </AdminProviders>);

    expect(screen.getByText("k@qollan.uz")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: a.unlink }));
    await waitFor(() => expect(client.put).toHaveBeenCalledWith("/authors/9/user", { user_id: null }));
  });
});
