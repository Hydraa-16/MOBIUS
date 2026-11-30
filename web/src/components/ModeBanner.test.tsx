import { render, screen } from "@testing-library/react";
import { ModeBanner } from "./ModeBanner";

describe("ModeBanner", () => {
  it("shows LIVE in live mode", () => {
    render(<ModeBanner mode="live" />);
    expect(screen.getByRole("status")).toHaveTextContent("LIVE");
  });

  it("shows CACHED and says no calculation is running", () => {
    render(<ModeBanner mode="cached" />);
    const s = screen.getByRole("status");
    expect(s).toHaveTextContent("CACHED");
    expect(s).toHaveTextContent("No new calculation is running");
  });
});
