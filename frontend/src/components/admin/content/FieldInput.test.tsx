// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n/kaa";
import { FieldInput } from "./FieldInput";

afterEach(cleanup);

describe("browser support field", () => {
  it("adds the plus to the lowest version when the field is left", () => {
    const onChange = vi.fn();
    render(<FieldInput spec={{ name: "browser_support", label: "Brauzerler", kind: "browsers" }} value={{ opera: "10.50" }} onChange={onChange} />);

    fireEvent.blur(screen.getByLabelText(`Opera: ${t.admin.fields.version}`));
    expect(onChange).toHaveBeenLastCalledWith({ opera: "10.50+" });
  });

  it("does not touch a version that already has the plus", () => {
    const onChange = vi.fn();
    render(<FieldInput spec={{ name: "browser_support", label: "Brauzerler", kind: "browsers" }} value={{ opera: "9.5+" }} onChange={onChange} />);

    fireEvent.blur(screen.getByLabelText(`Opera: ${t.admin.fields.version}`));
    expect(onChange).not.toHaveBeenCalled();
  });
});
