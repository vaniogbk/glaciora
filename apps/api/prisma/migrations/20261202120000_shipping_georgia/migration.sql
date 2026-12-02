-- Livraison en Géorgie, demande de la boutique du 2026-12-02 : zone « Géorgie », pays GE ouvert, tarif Poczta Polska
-- au prix du marché de data/shipping-rates.json (grille Colissimo International 2026, 5 kg, même zone tarifaire que la Norvège).
-- Paiement : carte seulement (aucun compte ne reçoit de virement depuis la Géorgie, la page de commande le signale).
-- Idempotent : ne touche ni aux autres zones ni à un tarif « Géorgie » déjà saisi dans l'admin.
INSERT INTO "ShippingZone" ("id", "name", "isActive", "updatedAt")
VALUES ('zone_georgie', 'Géorgie', true, CURRENT_TIMESTAMP)
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "ShippingCountry" ("code", "name", "isEnabled", "zoneId")
SELECT 'GE', 'Géorgie', true, "id" FROM "ShippingZone" WHERE "name" = 'Géorgie'
ON CONFLICT ("code") DO UPDATE SET "isEnabled" = true, "zoneId" = EXCLUDED."zoneId";

INSERT INTO "ShippingRate" ("id", "zoneId", "name", "priceCents", "freeAboveCents", "isActive", "updatedAt")
SELECT 'rate_georgie_poczta_polska', z."id", 'Poczta Polska', 3989, NULL, true, CURRENT_TIMESTAMP
FROM "ShippingZone" z
WHERE z."name" = 'Géorgie' AND NOT EXISTS (SELECT 1 FROM "ShippingRate" r WHERE r."zoneId" = z."id");
