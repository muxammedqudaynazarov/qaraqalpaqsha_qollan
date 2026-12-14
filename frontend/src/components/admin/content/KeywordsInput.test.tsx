// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KeywordsInput } from "./KeywordsInput";

afterEach(cleanup);

describe("KeywordsInput", () => {
  it("adds a keyword on Enter and on comma, and removes it again", () => {
    const onChange = vi.fn();
    const { rerender } = render(<KeywordsInput id="kw" label="Gilt sózler" value={["HTML qollanba"]} onChange={onChange} />);
    const input = screen.getByLabelText("Gilt sózler");

    fireEvent.change(input, { target: { value: "Sayt jaratıw" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["HTML qollanba", "Sayt jaratıw"]);

    fireEvent.change(input, { target: { value: "Qaraqalpaq web," } });
    expect(onChange).toHaveBeenLastCalledWith(["HTML qollanba", "Qaraqalpaq web"]);

    rerender(<KeywordsInput id="kw" label="Gilt sózler" value={["HTML qollanba", "Sayt jaratıw"]} onChange={onChange} />);
    fireEvent.click(screen.getAllByTestId("CancelIcon")[0]);
    expect(onChange).toHaveBeenLastCalledWith(["Sayt jaratıw"]);
  });
});

describe("KeywordsInput pasting", () => {
  it("adds every comma-separated keyword pasted at once", () => {
    const onChange = vi.fn();
    render(<KeywordsInput id="kw2" label="Sózler" value={[]} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Sózler"), { target: { value: "HTML qaraqalpaqsha, Qaraqalpaq web, Sayt jaratıw," } });
    expect(onChange).toHaveBeenLastCalledWith(["HTML qaraqalpaqsha", "Qaraqalpaq web", "Sayt jaratıw"]);
  });
});

describe("KeywordsInput id", () => {
  it("gives the text box the requested id", () => {
    const { container } = render(<KeywordsInput id="set-seo-keywords" label="X" value={[]} onChange={() => {}} />);
    expect(container.querySelector("input#set-seo-keywords")).not.toBeNull();
  });
});
