import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("GET /sandbox", () => {
  it("serves the bootstrap page with its own strict CSP", async () => {
    const response = await GET(new Request("http://localhost/sandbox"));

    expect(response.headers.get("Content-Type")).toContain("text/html");
    expect(response.headers.get("Content-Security-Policy")).toContain("connect-src 'none'");
    expect(await response.text()).toContain("document.write");
  });

  it("opens https requests only for network blocks", async () => {
    const response = await GET(new Request("http://localhost/sandbox?net=1"));

    expect(response.headers.get("Content-Security-Policy")).toContain("connect-src https:");
  });
});
