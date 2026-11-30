-- MOBIUS · taxonomy reference rows
-- Owner: Track 1. Segment codes follow CMVR / AIS-053 usage and must be verified
-- against the regulatory texts before publication (docs/taxonomy.md).
-- The valid-pair list below is a provisional starting point for Phase 3 review.

BEGIN;
SET search_path = mobius, public;

INSERT INTO segment (code, name, regulatory_codes, tier, sort_order) VALUES
    ('2W',   'Two-wheelers',                 ARRAY['L1','L2'], 'B', 1),
    ('3W',   'Three-wheelers',               ARRAY['L5'],      'C', 2),
    ('CAR',  'Passenger cars',               ARRAY['M1'],      'A', 3),
    ('BUS',  'Buses',                        ARRAY['M2','M3'], 'C', 4),
    ('LGV',  'Light goods vehicles',         ARRAY['N1'],      'C', 5),
    ('MHGV', 'Medium and heavy goods',       ARRAY['N2','N3'], 'C', 6)
ON CONFLICT (code) DO NOTHING;

INSERT INTO powertrain (code, name, sort_order) VALUES
    ('ICE_PETROL', 'ICE petrol',                1),
    ('ICE_DIESEL', 'ICE diesel',                2),
    ('CNG',        'CNG',                       3),
    ('LPG',        'LPG',                       4),
    ('FFV',        'Ethanol flex-fuel',         5),
    ('HEV',        'Hybrid (mild or full)',     6),
    ('PHEV',       'Plug-in hybrid',            7),
    ('BEV',        'Battery electric',          8),
    ('FCEV',       'Fuel cell (hydrogen)',      9)
ON CONFLICT (code) DO NOTHING;

INSERT INTO subcategory (code, segment_code, name, functional_unit) VALUES
    ('2W_MOPED',        '2W',   'Moped',                         'vehicle_km'),
    ('2W_SCOOTER',      '2W',   'Scooter',                       'vehicle_km'),
    ('2W_MOTORCYCLE',   '2W',   'Motorcycle',                    'vehicle_km'),
    ('2W_LOWSPEED_E',   '2W',   'Low-speed e-2W',                'vehicle_km'),
    ('3W_PASSENGER',    '3W',   'Passenger auto (L5M)',          'passenger_km'),
    ('3W_GOODS',        '3W',   'Goods carrier (L5N)',           'tonne_km'),
    ('3W_ERICKSHAW',    '3W',   'E-rickshaw',                    'passenger_km'),
    ('3W_ECART',        '3W',   'E-cart',                        'tonne_km'),
    ('CAR_HATCHBACK',   'CAR',  'Hatchback',                     'vehicle_km'),
    ('CAR_SEDAN',       'CAR',  'Sedan',                         'vehicle_km'),
    ('CAR_COMPACT_SUV', 'CAR',  'Compact SUV',                   'vehicle_km'),
    ('CAR_SUV',         'CAR',  'SUV',                           'vehicle_km'),
    ('CAR_MUV',         'CAR',  'MUV',                           'vehicle_km'),
    ('BUS_MINI',        'BUS',  'Minibus',                       'passenger_km'),
    ('BUS_SCHOOL',      'BUS',  'School bus',                    'passenger_km'),
    ('BUS_CITY',        'BUS',  'City bus',                      'passenger_km'),
    ('BUS_COACH',       'BUS',  'Intercity coach',               'passenger_km'),
    ('LGV_PICKUP',      'LGV',  'Pickup',                        'tonne_km'),
    ('LGV_VAN',         'LGV',  'Small goods van',               'tonne_km'),
    ('LGV_ECARGO',      'LGV',  'Last-mile e-cargo',             'tonne_km'),
    ('MHGV_RIGID',      'MHGV', 'Rigid truck',                   'tonne_km'),
    ('MHGV_TIPPER',     'MHGV', 'Tipper',                        'tonne_km'),
    ('MHGV_TRACTOR',    'MHGV', 'Tractor-trailer',               'tonne_km')
ON CONFLICT (code) DO NOTHING;

-- Valid pairs. Tier A = planned MVP, B = stretch, C = framework ready, data pending.
INSERT INTO category_powertrain (subcategory_code, powertrain_code, tier, status_note) VALUES
    ('CAR_COMPACT_SUV', 'ICE_PETROL', 'A', 'Nexon petrol (planned MVP)'),
    ('CAR_COMPACT_SUV', 'BEV',        'A', 'Nexon.ev 45 kWh LFP (planned MVP)'),
    ('2W_SCOOTER',      'ICE_PETROL', 'B', 'Stretch goal'),
    ('2W_SCOOTER',      'BEV',        'B', 'Stretch goal')
ON CONFLICT DO NOTHING;

INSERT INTO category_powertrain (subcategory_code, powertrain_code, tier, status_note)
SELECT s.code, p.code, 'C', 'Framework ready, data pending'
FROM subcategory s
JOIN powertrain p ON (
       (s.segment_code = '2W'   AND p.code IN ('ICE_PETROL','FFV','BEV'))
    OR (s.segment_code = '3W'   AND p.code IN ('ICE_PETROL','ICE_DIESEL','CNG','LPG','BEV'))
    OR (s.segment_code = 'CAR'  AND p.code IN ('ICE_PETROL','ICE_DIESEL','CNG','FFV','HEV','PHEV','BEV','FCEV'))
    OR (s.segment_code = 'BUS'  AND p.code IN ('ICE_DIESEL','CNG','BEV','FCEV'))
    OR (s.segment_code = 'LGV'  AND p.code IN ('ICE_PETROL','ICE_DIESEL','CNG','BEV'))
    OR (s.segment_code = 'MHGV' AND p.code IN ('ICE_DIESEL','CNG','BEV','FCEV'))
)
-- e-rickshaws, e-carts, low-speed e-2W and e-cargo are electric by definition
WHERE NOT (s.code IN ('3W_ERICKSHAW','3W_ECART','2W_LOWSPEED_E','LGV_ECARGO') AND p.code <> 'BEV')
ON CONFLICT DO NOTHING;

COMMIT;
