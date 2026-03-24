# Kebab 6,50

Plateforme collaborative pour referencer les kebabs en France a moins de 6,50 EUR.

## Stack

- Frontend: Next.js 16 (App Router), React, Tailwind CSS
- Backend: API Routes Next.js
- Base de donnees: PostgreSQL via Prisma
- Carte: Leaflet + React Leaflet

## Fonctionnalites

- Carte interactive France + geolocalisation utilisateur
- Recherche autour d'une adresse saisie (ex: 180 rue d'Alesia 75014 Paris)
- Ajout de kebab avec anti-spam (honeypot + rate limit)
- Filtres: prix, ville, note, recherche, rayon geographique
- Avis 1-5 etoiles + commentaires
- Signalement de contenus et marquage moderation
- Dashboard admin sans compte (cle partagee) pour approuver/rejeter
- Sections bonus: villes les moins cheres, top regions, tendances

## Architecture

```text
src/
	app/
		api/
			kebabs/
			reports/
			stats/
		page.tsx
	components/
		AddKebabForm.tsx
		FilterBar.tsx
		FranceMap.tsx
		KebabCard.tsx
		StatsPanel.tsx
	lib/
		geo.ts
		prisma.ts
		rate-limit.ts
		serializers.ts
		validation.ts
	types/
		kebab.ts
prisma/
	schema.prisma
	seed.ts
```

## Demarrage local

1. Installer les dependances:

```bash
npm install
```

2. Creer le fichier env:

```bash
cp .env.example .env
```

3. Definir `ADMIN_DASHBOARD_TOKEN` dans `.env` pour proteger `/admin`.

4. Initialiser la base:

```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
```

5. Lancer l'application:

```bash
npm run dev
```

## Routes API principales

- `GET /api/kebabs`: liste + filtres
- `POST /api/kebabs`: ajout d'un kebab
- `GET /api/kebabs/:id`: detail d'un kebab
- `POST /api/kebabs/:id/reviews`: ajout d'avis
- `POST /api/reports`: signalement
- `GET /api/stats`: stats classements/tendances
- `GET /api/geocode?q=...`: geocodage d'adresse pour recherche proximite
- `GET /api/admin/kebabs`: liste moderation admin
- `PATCH /api/admin/kebabs`: approuver/rejeter/retirer signalement

## Qualite et build

```bash
npm run lint
npm run build
```

## Deploiement conseille

- Frontend/API: Vercel
- Base de donnees: Supabase Postgres, Neon ou Railway Postgres

Pense a definir `DATABASE_URL` dans les variables d'environnement de production.

### Checklist rapide si ca ne deploie pas

1. Sur Vercel, `Root Directory` doit etre `kebab650`.
2. Variables d'environnement obligatoires:
   - `DATABASE_URL`
   - `ADMIN_DASHBOARD_TOKEN`
3. Build command: `npm run build`.
4. Si tu testes en local, lance les commandes depuis le dossier `kebab650` (pas le dossier parent):

```bash
cd kebab650
npm run dev
```

## Import OpenStreetMap (cold start)

Pour pre-remplir la carte avec les kebabs OSM France:

```bash
cd kebab650
npm run prisma:generate
npm run db:push
npm run import:osm
```

Details:

- `import:osm` interroge Overpass API (France) et insere les resultats dans la table `Kebab`.
- Les lignes importees sont marquees:
  - `source = OSM`
  - `price = 25`
  - `priceVerified = false`
  - `isValidated = false`

Sur la carte:

- marqueur gris = fiche importee/non validee (prix a verifier)
- marqueur standard = fiche validee
