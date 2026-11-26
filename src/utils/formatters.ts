import type { Playlist } from '../types/music';

export const COVER_ART_ASSETS: readonly string[] = [
  '/src/assets/images/cover_midnight_synth_1795701332148.jpg',
  '/src/assets/images/cover_acoustic_noir_1795701332070.jpg',
  '/src/assets/images/cover_velvet_jazz_1795701331716.jpg',
  '/src/assets/images/cover_urban_ambient_1795701330309.jpg',
  '/src/assets/images/cover_vinyl_sessions_1795701329122.jpg',
];

const GENRE_COVER_INDEX: Record<string, number> = {
  Electronic: 0,
  Indie: 1,
  Jazz: 2,
  Ambient: 3,
  'Lo-Fi': 4,
  'R&B': 2,
};

export function getCoverByGenre(genre: string): string {
  const index = GENRE_COVER_INDEX[genre] ?? 4;
  return COVER_ART_ASSETS[index];
}

export function getCoverByIndex(index: number): string {
  const safeIndex = Math.abs(index) % COVER_ART_ASSETS.length;
  return COVER_ART_ASSETS[safeIndex];
}

/**
 * Formats seconds as mm:ss (e.g., 234 -> "3:54")
 */
export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Formats total playlist duration cleanly in minutes (e.g., 0 -> "0 min", 45 -> "< 1 min", 845 -> "14 min")
 */
export function formatPlaylistMinutes(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  if (safeSeconds === 0) {
    return '0 min';
  }
  const minutes = Math.round(safeSeconds / 60);
  if (minutes < 1) {
    return '< 1 min';
  }
  return `${minutes} min`;
}

/**
 * Validates playlist names for non-empty and case-insensitive uniqueness
 */
export function validatePlaylistName(
  rawName: string,
  playlists: Playlist[],
  excludePlaylistId?: string,
): string | null {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return 'Playlist name is required.';
  }
  if (trimmed.length > 60) {
    return 'Playlist name must be 60 characters or fewer.';
  }
  const normalized = trimmed.toLowerCase();
  const duplicate = playlists.some(
    (playlist) =>
      playlist.id !== excludePlaylistId &&
      playlist.name.trim().toLowerCase() === normalized,
  );
  if (duplicate) {
    return 'A playlist with this name already exists.';
  }
  return null;
}
