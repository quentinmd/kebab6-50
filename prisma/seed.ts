import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.review.deleteMany();
  await prisma.report.deleteMany();
  await prisma.kebab.deleteMany();

  const kebabs = [
    {
      name: "Le Bosphore Gourmand",
      address: "12 Rue des Martyrs",
      city: "Paris",
      region: "Ile-de-France",
      price: 6.2,
      imageUrl:
        "https://images.unsplash.com/photo-1529563021893-cc83c992d75d?auto=format&fit=crop&w=900&q=80",
      description: "Pain maison, viande bien grillee et sauce blanche maison.",
      latitude: 48.8796,
      longitude: 2.3376,
      avgRating: 4.4,
      reviewCount: 2,
      isValidated: true,
      reviews: {
        create: [
          {
            userName: "Samir",
            rating: 5,
            comment: "Super rapport qualite/prix.",
          },
          {
            userName: "Lea",
            rating: 4,
            comment: "Service rapide, portions genereuses.",
          },
        ],
      },
    },
    {
      name: "Anatolie Express",
      address: "8 Place de la Victoire",
      city: "Bordeaux",
      region: "Nouvelle-Aquitaine",
      price: 6.5,
      imageUrl:
        "https://images.unsplash.com/photo-1576506295286-5cda18df43e7?auto=format&fit=crop&w=900&q=80",
      description: "Broche maison et frites croustillantes.",
      latitude: 44.8333,
      longitude: -0.5667,
      avgRating: 4.2,
      reviewCount: 1,
      isValidated: true,
      reviews: {
        create: [
          { userName: "Nora", rating: 4, comment: "Excellent pour 6,50." },
        ],
      },
    },
    {
      name: "Istanbul Street",
      address: "23 Rue de la Republique",
      city: "Lyon",
      region: "Auvergne-Rhone-Alpes",
      price: 5.9,
      imageUrl:
        "https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=900&q=80",
      description: "Menu etudiant imbattable et viande bien assaisonnee.",
      latitude: 45.764,
      longitude: 4.8357,
      avgRating: 4.7,
      reviewCount: 1,
      isValidated: true,
      reviews: {
        create: [
          { userName: "Kamel", rating: 5, comment: "Le meilleur du quartier." },
        ],
      },
    },
  ];

  for (const kebab of kebabs) {
    await prisma.kebab.create({ data: kebab });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
