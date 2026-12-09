// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminApiError, type AdminClient } from "@/lib/admin/client";
import { t } from "@/lib/i18n/kaa";
import { LoginForm } from "./LoginForm";
import { OAuthButtons } from "./OAuthButtons";

afterEach(cleanup);

function fakeClient(post: AdminClient["post"]): AdminClient {
  return { baseUrl: "http://api.test", get: vi.fn(), post, put: vi.fn(), del: vi.fn(), upload: vi.fn() } as unknown as AdminClient;
}

describe("LoginForm", () => {
  it("posts the credentials and reports success", async () => {
    const post = vi.fn().mockResolvedValue({ data: { id: 1 } });
    const onSuccess = vi.fn();
    render(<LoginForm client={fakeClient(post)} onSuccess={onSuccess} />);

    fireEvent.change(screen.getByLabelText(t.auth.email), { target: { value: "a@qollan.uz" } });
    fireEvent.change(screen.getByLabelText(t.auth.password), { target: { value: "parol-12345" } });
    fireEvent.click(screen.getByRole("button", { name: t.auth.loginButton }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(post).toHaveBeenCalledWith("/login", { email: "a@qollan.uz", password: "parol-12345" });
  });

  it("shows the server message when the login fails", async () => {
    const post = vi.fn().mockRejectedValue(new AdminApiError(422, "Email yamasa parol qáte.", { email: ["Email yamasa parol qáte."] }));
    render(<LoginForm client={fakeClient(post)} onSuccess={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(t.auth.email), { target: { value: "a@qollan.uz" } });
    fireEvent.change(screen.getByLabelText(t.auth.password), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: t.auth.loginButton }));

    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "Email yamasa parol qáte.");
  });
});

describe("OAuthButtons", () => {
  it("shows the service logo next to its name when the site has the file", () => {
    const { container } = render(<OAuthButtons apiUrl="https://api.qollan.uz" providers={["google", "github"]} icons={{ google: "/auth/google.svg" }} />);
    const google = screen.getByRole("link", { name: t.auth.withGoogle });
    expect(google.querySelector("img")?.getAttribute("src")).toBe("/auth/google.svg");
    expect(google.querySelector("img")?.getAttribute("alt")).toBe("");
    expect(screen.getByRole("link", { name: t.auth.withGithub }).querySelector("img")).toBeNull();
    expect(container.querySelectorAll("img")).toHaveLength(1);
  });

  it("passes the admin page to return to after signing in", () => {
    render(<OAuthButtons apiUrl="https://api.qollan.uz" providers={["google"]} next="/dashboard/suggest/articles/12" />);
    expect(screen.getByRole("link", { name: t.auth.withGoogle }).getAttribute("href"))
      .toBe("https://api.qollan.uz/auth/google/redirect?next=%2Fdashboard%2Fsuggest%2Farticles%2F12");
  });

  it("links only the enabled providers to the API redirect", () => {
    render(<OAuthButtons apiUrl="https://api.qollan.uz" providers={["yandex"]} />);

    const link = screen.getByRole("link", { name: t.auth.withYandex });
    expect(link.getAttribute("href")).toBe("https://api.qollan.uz/auth/yandex/redirect");
    expect(screen.queryByRole("link", { name: t.auth.withGoogle })).toBeNull();
  });

  it("offers GitHub too", () => {
    render(<OAuthButtons apiUrl="https://api.qollan.uz" providers={["github"]} />);
    expect(screen.getByRole("link", { name: t.auth.withGithub }).getAttribute("href")).toBe("https://api.qollan.uz/auth/github/redirect");
  });

  it("renders nothing without providers", () => {
    const { container } = render(<OAuthButtons apiUrl="https://api.qollan.uz" providers={[]} />);
    expect(container.innerHTML).toBe("");
  });
});

describe("login error messages", () => {
  it("has a message for every backend error code", () => {
    for (const code of ["banned", "oauth", "registration_closed", "email_taken", "email_missing"]) {
      expect(t.auth.errors[code as keyof typeof t.auth.errors], code).toBeTruthy();
    }
  });
});
