import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { Pair, Powertrain, Segment } from "../api/types";
import { TierBadge } from "../components/TierBadge";

// Owner: Track 4. Phase 3 adds parameter badges, toggles (E20, full chain, occupancy)
// and the coverage-gap run blocker (SOURCE_REQUIRED).
export function ScenarioSetup() {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [powertrains, setPowertrains] = useState<Powertrain[]>([]);
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.segments(), api.powertrains(), api.pairs()])
      .then(([s, p, pr]) => {
        setSegments(s);
        setPowertrains(p);
        setPairs(pr);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const pairStatus = (sub: string, pt: string) =>
    pairs.find((p) => p.subcategory_code === sub && p.powertrain_code === pt)?.status;

  if (error) return <p role="alert">Could not load taxonomy: {error}</p>;

  return (
    <section>
      <h1>Scenario setup</h1>
      <p>Pick a segment and powertrain. Only valid combinations can be selected.</p>
      <table className="picker">
        <thead>
          <tr>
            <th scope="col">Segment / subcategory</th>
            {powertrains.map((p) => (
              <th scope="col" key={p.code}>
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {segments.map((s) =>
            (s.subcategories.length ? s.subcategories : [{ code: s.code, name: "—" }]).map((sub) => (
              <tr key={sub.code}>
                <th scope="row">
                  {s.name} ({s.regulatory_codes.join(", ")}) · {sub.name}
                </th>
                {powertrains.map((p) => {
                  const st = pairStatus(sub.code, p.code);
                  return <td key={p.code}>{st ? <TierBadge status={st} /> : null}</td>;
                })}
              </tr>
            )),
          )}
        </tbody>
      </table>
    </section>
  );
}
