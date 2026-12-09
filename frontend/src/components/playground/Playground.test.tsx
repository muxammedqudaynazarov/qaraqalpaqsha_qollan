import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n/kaa";
import { Playground } from "./Playground";

describe("Playground", () => {
  it("does not show an empty console for a plain HTML example", () => {
    const out = renderToStaticMarkup(<Playground language="html" initialCode="<p>Sálem</p>" network={false} />);

    expect(out).not.toContain("Konsol bos.");
    expect(out).not.toContain(`>${t.playground.console}<`);
    expect(out).not.toContain(t.playground.networkOff);
  });

  it("explains that the network is off only where scripts run", () => {
    expect(renderToStaticMarkup(<Playground language="javascript" initialCode="console.log(1)" network={false} />)).toContain(t.playground.networkOff);
    expect(renderToStaticMarkup(<Playground language="html" initialCode="<script>fetch('/')</script>" network={false} />)).toContain(t.playground.networkOff);
  });
});
