# Movie Explorer Pro (v2)

A cinematic Next.js 16 + React 19 + TypeScript + Tailwind CSS v4 movie, cast, and crew encyclopedia.

## Setup & Free API Keys

Create a `.env.local` file in the `movie-explorer` root folder:

```env
# 1. Required (FREE) - https://www.themoviedb.org/settings/api
TMDB_API_KEY=your_tmdb_api_key_here

# 2. Optional (FREE - 1,000 req/day) - https://www.omdbapi.com/apikey.aspx
# Adds IMDb Rating, Rotten Tomatoes, Metacritic & Awards
OMDB_API_KEY=your_omdb_api_key_here
```

> **Wikidata & Wikipedia APIs** (used automatically for Actor & Crew personal life, parents, siblings, spouse/partner, children, education, height, awards & Wikipedia links) are **100% free and require NO API key**.

## Run Locally

```bash
npm install
npm run dev
```
