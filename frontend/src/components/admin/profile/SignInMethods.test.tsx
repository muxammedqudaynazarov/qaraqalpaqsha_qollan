// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminClient } from "@/lib/admin/client";
import { t } from "@/lib/i18n/kaa";
import { AdminProviders } from "../AdminProviders";
import { SignInMethods } from "./SignInMethods";

afterEach(cleanup);
const p = t.admin.profile;

function setup(me: { has_password: boolean; providers: string[] }) {
  const client = {
    baseUrl: "https://api.qollan.uz",
    get: vi.fn(async (path: string) => path === "/me"
      ? { data: { id: 1, name: "Gúlnar", email: "g@qollan.uz", role: "volunteer", is_active: true, must_change_password: false, author: null, created_at: null, ...me } }
      : { data: { registration_open: true, providers: ["google", "yandex", "github"], turnstile_site_key: null } }),
    post: vi.fn(), put: vi.fn(), del: vi.fn().mockResolvedValue(undefined), upload: vi.fn(),
  } as unknown as AdminClient;
  vi.spyOn(window, "confirm").mockReturnValue(true);
  return client;
}

const renderWith = (client: AdminClient, params: Record<string, string> = {}) =>
  render(<AdminProviders apiUrl="https://api.qollan.uz" client={client}><SignInMethods icons={{ google: "/auth/google.png" }} params={params} /></AdminProviders>);

describe("SignInMethods", () => {
  it("offers to link the services that are not linked yet", async () => {
    renderWith(setup({ has_password: true, providers: ["google"] }));

    const yandex = (await screen.findByText("Yandex")).closest("li")!;
    expect(within(yandex).getByRole("link", { name: p.link }).getAttribute("href")).toBe("https://api.qollan.uz/auth/yandex/redirect?link=1");
    const google = screen.getByText("Google").closest("li")!;
    expect(within(google).getByText(p.linked)).toBeTruthy();
    expect(within(google).getByRole("button", { name: p.unlink })).toBeTruthy();
  });

  it("unlinks a service after confirmation", async () => {
    const client = setup({ has_password: true, providers: ["github"] });
    renderWith(client);

    fireEvent.click(within((await screen.findByText("GitHub")).closest("li")!).getByRole("button", { name: p.unlink }));
    await waitFor(() => expect(client.del).toHaveBeenCalledWith("/me/accounts/github"));
  });

  it("suggests setting a password when the account has none", async () => {
    renderWith(setup({ has_password: false, providers: ["google"] }));
    expect((await screen.findByRole("link", { name: p.setPassword })).getAttribute("href")).toBe("/dashboard/password");
    expect(screen.getByText(p.passwordMissing)).toBeTruthy();
  });

  it("reports the result of linking", async () => {
    renderWith(setup({ has_password: true, providers: ["github"] }), { linked: "github" });
    expect(await screen.findByText(p.linkedOk("GitHub"))).toBeTruthy();
    cleanup();
    renderWith(setup({ has_password: true, providers: [] }), { link_error: "taken" });
    expect(await screen.findByText(p.linkTaken)).toBeTruthy();
  });
});
