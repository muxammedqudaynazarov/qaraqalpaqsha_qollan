// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n/kaa";
import { MediaField } from "./FieldInput";

afterEach(cleanup);

describe("MediaField", () => {
  it("previews an image that is already chosen and can remove it", () => {
    const onChange = vi.fn();
    const { container } = render(<MediaField label="Muqova" value={7} previewUrl="https://qollan.uz/storage/media/k.webp" onChange={onChange} />);

    expect(container.querySelector("img")?.getAttribute("src")).toBe("https://qollan.uz/storage/media/k.webp");
    fireEvent.click(screen.getByRole("button", { name: t.admin.media.remove }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(container.querySelector("img")).toBeNull();
  });
});
