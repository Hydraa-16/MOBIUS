import { carImageProvider, carImageSources, providerModel } from "../lib/carImages";

const nexonEv = { make: "Tata", model: "Nexon.ev", year: 2024, powertrain: "BEV" };

describe("car image sources", () => {
  it("falls back to the bundled photo when no provider is configured", () => {
    const s = carImageSources(nexonEv, {});
    expect(s).toEqual(["/vehicles/tata-nexon-ev-2020.png"]);
    expect(carImageProvider(s[0])).toBe("local");
  });

  it("tries CarImages API first, then the carimage.dev proxy, then the local photo", () => {
    const s = carImageSources({ ...nexonEv, tile: true }, { VITE_CARIMAGES_API_KEY: "ci_test", VITE_CARIMAGE_DEV_PROXY: "/carimage-dev" });
    expect(s).toHaveLength(3);
    expect(s[0]).toBe("https://carimagesapi.com/image?make=Tata&model=Nexon+EV&view=front34&key=ci_test&year=2024");
    expect(s[1]).toBe("/carimage-dev?make=tata&model=nexon+ev&view=front-3-4&year=2024");
    expect(s[2]).toBe("/vehicles/nexon-ev-tile.webp");
    expect(s.map(carImageProvider)).toEqual(["carimagesapi", "carimage.dev", "local"]);
  });

  it("normalises model names for the providers", () => {
    expect(providerModel("Nexon.ev")).toBe("Nexon EV");
    expect(providerModel("Nexon")).toBe("Nexon");
  });
});
