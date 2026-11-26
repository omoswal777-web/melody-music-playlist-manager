# Melody — Music Playlist Manager

A responsive, dark-themed Music Playlist Manager web application built with React, Vite, Tailwind CSS, and Axios. Melody lets users explore a curated song library, search and filter tracks by genre, create and organize persistent custom playlists in browser `localStorage`, reorder songs, and control simulated playback from a fixed bottom Now Playing player bar.

## Project Overview

Melody is designed with a dark studio aesthetic inspired by modern streaming apps and SaaS dashboards—pairing an obsidian charcoal canvas with an emerald green accent, editorial dark cover artwork, tabular numeric typography, and clear interactive states across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) viewports.

## Technologies Used

- **React 19** — Functional components and custom hooks
- **TypeScript** — Strict domain models and reusable component prop types
- **Vite** — Fast development server and production bundler
- **Tailwind CSS v4** — Utility-first styling and responsive layout system
- **Axios** — Asynchronous HTTP fetching of the local catalog (`public/songs.json`)
- **Lucide React** — Crisp UI iconography
- **Browser `localStorage`** — Client-side playlist persistence across refreshes

## Installation Instructions

1. Ensure **Node.js** (v18 or higher) and **npm** are installed on your machine.
2. Clone or download the project repository.
3. Install project dependencies from the root directory:

```bash
npm install
```

## How to Run Locally

Start the local development server on port `3000`:

```bash
npm run dev
```

Then open your browser to `http://localhost:3000`.

To type-check and build the production bundle:

```bash
npm run lint
npm run build
```

## Features

- **Song Catalog via Axios (`public/songs.json`)**: Asynchronously loads 18 sample songs across 6 genres (`Electronic`, `Indie`, `Lo-Fi`, `Jazz`, `R&B`, `Ambient`), complete with skeleton loading states and error recovery with a retry button.
- **Live Search & Genre Filtering**: Filter the song library in real time by song title, artist name, and genre dropdown, with a dedicated empty search results state and one-click filter reset.
- **Full Playlist Management (`localStorage`)**:
  - Initializes with 3 curated starter playlists on a fresh session while respecting user deletions across refreshes.
  - Create new playlists via modal with mandatory name validation and case-insensitive uniqueness enforcement.
  - Rename existing playlists with identical validation rules.
  - Delete playlists safely using a confirmation modal.
  - Add songs to playlists with built-in duplicate prevention (songs already in a playlist are marked as added and cannot be duplicated).
  - Reorder songs inside any playlist using Move Up and Move Down controls, and remove individual tracks.
- **Playlist Details View**: Displays playlist cover art, title, total song count, total duration formatted in minutes, ordered tracklist, and an empty-playlist state with a quick link to browse the library.
- **Simulated Now Playing Player Bar**: Fixed bottom music player featuring current track info, Previous, Play/Pause, and Next controls, an interactive visual progress bar with timer progression, and `mm:ss` duration readouts.
- **Responsive Layout**: Adapts cleanly across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) with zero horizontal scrolling—converting the sidebar into a mobile bottom navigation bar and slide-over playlists drawer.
- **Modular Reusable Components**: Dedicated `Button`, `Input`, `Modal`, `SongRow`, `PlaylistCard`, `PlayerBar`, `Sidebar`, `GenreFilter`, and `PlaylistDetails` components.

## Assumptions

- **Simulated Playback**: Per assignment specifications, no real audio files or streaming endpoints are used; playback progress, play/pause toggling, scrubbing, and auto-advancing queue navigation are simulated client-side.
- **Client-Only Persistence**: All playlists are persisted locally in the user's browser via `localStorage` under the `melody_playlists_v1` key. Clearing browser site data resets playlists to the 3 starter collections.
- **Static Catalog**: `public/songs.json` serves as the read-only mock song database fetched via Axios at runtime.

## Future Improvements

- Drag-and-drop track reordering alongside the accessible Move Up / Move Down buttons.
- Playlist cover image customization and optional playlist descriptions.
- Shuffle and repeat modes in the Now Playing player bar, plus keyboard shortcuts (`Space` to play/pause, arrow keys for track navigation).
- Exporting and importing playlists as JSON files for cross-device backup.
- Optional Web Audio API tone preview or integration with licensed audio streams.
