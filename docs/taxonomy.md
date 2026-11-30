# Vehicle taxonomy and coverage

Every vehicle is classified on two independent axes, **segment** and **powertrain**, so any vehicle on Indian roads has a defined place, functional unit and parameter set before its emission data exists. Only valid combinations are stored, in `category_powertrain`; a `vehicle_variant` can be created only for a valid pair on a leaf category. Adding a segment is a data task, not a redesign.

Seed rows: [`db/seeds/0001_taxonomy.sql`](../db/seeds/0001_taxonomy.sql).

## Classification levels

| Level | Example: Nexon.ev |
|---|---|
| 1 Segment (regulatory category) | M1 passenger car |
| 2 Subcategory (body or use) | Compact SUV |
| 3 Powertrain | Battery electric |
| 3a Sub-type (chemistry, blend, hybrid degree) | LFP |
| 4 Model and variant | Nexon.ev, 45 kWh |
| Use profile (separate axis) | Private, mixed duty |

Use profile is separate because the same car driven as a taxi has a very different lifetime distance.

## Segments

Codes follow CMVR / AIS-053 usage and are verified against the regulatory texts before publication.

| Segment (codes) | Subcategories | Functional unit | Tier |
|---|---|---|---|
| Two-wheelers (L1, L2) | Moped, scooter; motorcycle by engine class; e-scooter, e-motorcycle; low-speed e-2W | vehicle-km | B |
| Three-wheelers (L5) | Passenger auto (L5M); goods carrier (L5N); e-rickshaw, e-cart | vehicle-km; passenger-km or tonne-km by use | C |
| Passenger cars (M1) | Hatchback, sedan; compact SUV, SUV, MUV | vehicle-km; passenger-km | A |
| Buses (M2, M3) | Minibus, school bus; city bus; intercity coach | passenger-km | C |
| Light goods (N1) | Pickup; small goods van; last-mile e-cargo | tonne-km | C |
| Medium & heavy goods (N2, N3) | Rigid truck by GVW; tipper; tractor-trailer | tonne-km | C |

## Powertrains

ICE petrol · ICE diesel · CNG · LPG · Ethanol flex-fuel · Hybrid (mild/full) · Plug-in hybrid · Battery electric · Fuel cell (hydrogen)

## Category profiles

| Segment | Required use-phase parameters | Segment-specific concerns |
|---|---|---|
| Two-wheelers | Lifetime km, real-world economy, charging efficiency | Small packs → replacement likely; swappable-battery fleets |
| Three-wheelers | High daily distance, occupancy or payload | Lead-acid and lithium packs; CNG share in autos |
| Passenger cars | Lifetime by use profile, real-world adjustment | Taxi vs private lifetime; hybrid degree |
| Buses | Load factor, route duty cycle, depot charging losses | Battery sizing per route |
| Light goods | Payload, utilisation, empty running | Last-mile duty cycles |
| Medium & heavy goods | GVW class, payload, empty running, highway share | Diesel dominance; CNG, LNG, battery alternatives |

Comparisons are allowed only within one functional unit (V13). A cross-segment question such as bus vs car is answered only when both are in passenger-km with a declared occupancy.

## Tiers and status

| Comparison | Tier | Status |
|---|---|---|
| Nexon petrol vs Nexon.ev (M1 compact SUV) | A | Planned MVP |
| Petrol vs battery-electric scooter | B | Stretch goal; go/no-go at Phase 3 gate (9 Dec) |
| All other valid pairs | C | Framework ready, data pending |

The dashboard shows Tier C pairs as **"framework ready, data pending"** with their missing inputs.
