# Demo runbook

Owner: Track 5 (Siddharth). Used for the two offline dress rehearsals (gate: 15 Dec) and the Grand Finale.

## Before the day

- [ ] `make demo` on the demo laptop with Wi-Fi **off** boots postgres, api, openlca and web with no errors.
- [ ] Docker images are pre-pulled and saved (`make images-save` → `dist/images.tar`).
- [ ] CACHED store (`data/cache/`) contains verified snapshots for every scripted scenario.
- [ ] Backup video (3 min) is on the laptop and on a USB stick.
- [ ] V1–V18 report (`make validate`) from the frozen commit is printed.

## Script

1. **Scenario Setup:** pick M1 compact SUV → petrol and battery electric. Show source badges and the coverage check.
2. **Comparison:** 7-stage stacked bar (EoL credits below zero), quality banner, breakeven, tornado.
3. **Source Inspector:** click the grid factor → CEA V22.0, Appendix C Table B, page locator, licence permissions, document hash.
4. **Live source correction:** change one value's source version; show the original source, old dataset version, corrected value, affected runs and the reproduced original run.
5. **Limitations and disclosures.**

## If something fails

| Failure | Action |
|---|---|
| openLCA container won't start | Results are labelled with their engine; switch to NumPy fallback (`MOBIUS_ENGINE=numpy`) only if it has passed V1–V18 |
| API or DB down | Switch dashboard to CACHED; the banner shows it |
| Laptop fails | Play the backup video |
