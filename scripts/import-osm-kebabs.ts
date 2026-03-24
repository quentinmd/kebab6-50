import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type OverpassElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

type OverpassResponse = {
  elements: OverpassElement[];
};

const overpassQuery = `
[out:json][timeout:250];
area["ISO3166-1"="FR"][admin_level=2]->.searchArea;
(
  node["cuisine"~"kebab",i](area.searchArea);
  way["cuisine"~"kebab",i](area.searchArea);
  relation["cuisine"~"kebab",i](area.searchArea);
);
out center tags;
`;

function getCoordinates(element: OverpassElement) {
  if (
    element.type === "node" &&
    element.lat !== undefined &&
    element.lon !== undefined
  ) {
    return { latitude: element.lat, longitude: element.lon };
  }

  if (element.center) {
    return { latitude: element.center.lat, longitude: element.center.lon };
  }

  return null;
}

function buildAddress(tags: Record<string, string>) {
  const street = [tags["addr:housenumber"], tags["addr:street"]]
    .filter(Boolean)
    .join(" ");
  const postcode = tags["addr:postcode"] ?? "";
  const city =
    tags["addr:city"] ??
    tags["addr:town"] ??
    tags["addr:village"] ??
    "Inconnue";

  const locality = [postcode, city].filter(Boolean).join(" ");
  const full = [street, locality].filter(Boolean).join(", ");

  return {
    address: full || tags["addr:full"] || "Adresse OSM a completer",
    city,
    region: tags["addr:state"] ?? null,
  };
}

async function fetchOverpassData() {
  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=UTF-8",
      "User-Agent": "kebab650-importer/1.0",
    },
    body: overpassQuery,
  });

  if (!response.ok) {
    throw new Error(`Overpass error ${response.status}`);
  }

  return (await response.json()) as OverpassResponse;
}

async function main() {
  console.log("Import OSM: requete en cours...");
  const data = await fetchOverpassData();

  const rows = data.elements
    .map((element) => {
      const tags = element.tags ?? {};
      const coordinates = getCoordinates(element);

      if (!coordinates) {
        return null;
      }

      const { address, city, region } = buildAddress(tags);
      const name = tags.name?.trim() || `Kebab ${city}`;
      const osmRef = `${element.type}/${element.id}`;

      return {
        osmRef,
        source: "OSM",
        name,
        address,
        city,
        region,
        price: 25,
        priceVerified: false,
        imageUrl: null,
        description: "Import OpenStreetMap. Prix a verifier par la communaute.",
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        avgRating: 0,
        reviewCount: 0,
        isValidated: false,
        isFlagged: false,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (!rows.length) {
    console.log("Import OSM: aucun resultat.");
    return;
  }

  const created = await prisma.kebab.createMany({
    data: rows,
    skipDuplicates: true,
  });

  console.log(
    `Import OSM: ${rows.length} lignes traitees, ${created.count} nouvelles lignes inserees.`,
  );
}

main()
  .catch((error) => {
    console.error("Import OSM impossible:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
