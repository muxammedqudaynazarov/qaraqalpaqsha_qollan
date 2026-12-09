// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminClient } from "@/lib/admin/client";
import { t } from "@/lib/i18n/kaa";
import { AdminProviders } from "./AdminProviders";
import { UsersTable } from "./UsersTable";

afterEach(cleanup);

const spam = { id: 5, name: "Spam Bot", email: "spam@bot.test", role: "volunteer", is_active: true, must_change_password: false, has_password: true, providers: [], author: null, created_at: null };

function fakeClient(): AdminClient {
  return {
    baseUrl: "http://api.test",
    get: vi.fn().mockImplementation(async (path: string) => {
      if (path.startsWith("/me")) return { data: { ...spam, id: 1, name: "Admin", role: "admin" } };
      return { data: [spam], meta: { current_page: 1, last_page: 1, per_page: 20, total: 1 } };
    }),
    post: vi.fn(),
    put: vi.fn().mockResolvedValue({ data: { ...spam, is_active: false } }),
    del: vi.fn(),
    upload: vi.fn(),
  } as unknown as AdminClient;
}

describe("UsersTable", () => {
  it("bans a user with one click", async () => {
    const client = fakeClient();
    render(<AdminProviders apiUrl="http://api.test" client={client}><UsersTable /></AdminProviders>);

    fireEvent.click(await screen.findByRole("button", { name: t.admin.users.ban }));

    await waitFor(() => expect(client.put).toHaveBeenCalledWith("/users/5", { is_active: false }));
  });

  it("searches users by name or email", async () => {
    const client = fakeClient();
    render(<AdminProviders apiUrl="http://api.test" client={client}><UsersTable /></AdminProviders>);

    fireEvent.change(await screen.findByLabelText(t.admin.search), { target: { value: "bot" } });

    await waitFor(() => expect(client.get).toHaveBeenCalledWith(expect.stringContaining("q=bot")));
  });
});

describe("UsersTable merge", () => {
  it("merges a duplicate account into the chosen one", async () => {
    const gulnar = { ...spam, id: 7, name: "Gúlnar", email: "gulnar@qollan.uz" };
    const client = fakeClient();
    (client.get as ReturnType<typeof vi.fn>).mockImplementation(async (path: string) => {
      if (path.startsWith("/me")) return { data: { ...spam, id: 1, name: "Admin", role: "admin" } };
      return { data: [spam, gulnar], meta: { current_page: 1, last_page: 1, per_page: 20, total: 2 } };
    });
    (client.post as ReturnType<typeof vi.fn>).mockResolvedValue({ data: gulnar });
    render(<AdminProviders apiUrl="http://api.test" client={client}><UsersTable /></AdminProviders>);

    fireEvent.click(await screen.findByRole("button", { name: `${t.admin.merge.action}: Spam Bot` }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(t.admin.merge.targetUser), { target: { value: "gul" } });
    fireEvent.click(await screen.findByRole("option", { name: /gulnar@qollan\.uz/ }));
    expect(screen.queryByRole("option", { name: /spam@bot\.test/ })).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: t.admin.merge.confirm }));

    await waitFor(() => expect(client.post).toHaveBeenCalledWith("/users/5/merge", { into: 7 }));
  });
});
