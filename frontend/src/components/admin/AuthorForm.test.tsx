// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AuthorItem } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { AuthorForm } from "./AuthorForm";

afterEach(cleanup);
const a = t.admin.authorsPage;

const author: AuthorItem = {
  id: 5, slug: "kuanish", name: "Kuanish", bio: null, avatar_url: null, avatar_media_id: null, cover_url: null, cover_media_id: null, user_id: 3,
  headline: null, status: null, city: null, region: null, country: null, education: [], experience: [], skills: [], email: null, phone: null,
  links: { telegram: "https://t.me/kuanish" },
  public_stats: { published_count: 7, topics: ["HTML"], sample: ["<table>"] },
};

describe("AuthorForm — profile editor", () => {
  it("sends the education rows, status and network links it was given", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<AuthorForm author={author} withSlug={false} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(a.status), { target: { value: "student" } });
    fireEvent.click(screen.getByRole("button", { name: a.addEducation }));
    const row = screen.getByRole("group", { name: `${a.education} 1` });
    fireEvent.change(within(row).getByLabelText(a.school, { exact: false }), { target: { value: "QMU" } });
    fireEvent.change(within(row).getByLabelText(a.start), { target: { value: "2023" } });
    fireEvent.change(screen.getByLabelText("Instagram"), { target: { value: "@kuanish" } });
    fireEvent.click(screen.getByRole("button", { name: t.admin.save }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      status: "student",
      education: [{ school: "QMU", field: null, start: 2023, end: null }],
      links: { telegram: "https://t.me/kuanish", instagram: "@kuanish" },
    });
  });

  it("shows the tidied values the server saved", async () => {
    const onSubmit = vi.fn().mockResolvedValue({ ...author, links: { ...author.links, instagram: "https://www.instagram.com/kuanish" } });
    render(<AuthorForm author={author} withSlug={false} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText("Instagram"), { target: { value: "@kuanish" } });
    fireEvent.click(screen.getByRole("button", { name: t.admin.save }));
    await waitFor(() => expect((screen.getByLabelText("Instagram") as HTMLInputElement).value).toBe("https://www.instagram.com/kuanish"));
  });

  it("removes an education row", () => {
    render(<AuthorForm author={{ ...author, education: [{ school: "QMU", field: null, start: 2023, end: null }] }} withSlug={false} onSubmit={vi.fn()} />);
    const row = screen.getByRole("group", { name: `${a.education} 1` });
    fireEvent.click(within(row).getByRole("button", { name: a.removeEntry }));
    expect(screen.queryByRole("group", { name: `${a.education} 1` })).toBeNull();
  });

  it("shows the ready-made text for search engines, updated as you type", () => {
    render(<AuthorForm author={author} withSlug={false} onSubmit={vi.fn()} />);
    const preview = screen.getByRole("region", { name: a.summaryTitle });
    expect(within(preview).getByText(/^Kuanish — QollanUZ saytında HTML boyınsha 7 material jazǵan avtor, olardıń arasında: <table>\./)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(a.headline), { target: { value: "Frontend programmist" } });
    expect(within(preview).getByText(/^Kuanish — Frontend programmist\./)).toBeTruthy();
  });
});
