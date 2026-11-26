import { useCallback, useEffect, useState } from 'react';
import type { Playlist } from '../types/music';
import { COVER_ART_ASSETS, validatePlaylistName } from '../utils/formatters';

const STORAGE_KEY = 'melody_playlists_v1';
const INIT_FLAG_KEY = 'melody_playlists_initialized_v1';

const STARTER_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-late-night-synth',
    name: 'Late Night Synth',
    songIds: ['song-01', 'song-07', 'song-13', 'song-06'],
    coverIndex: 0,
    createdAt: 1700000001000,
  },
  {
    id: 'pl-acoustic-focus',
    name: 'Acoustic Focus',
    songIds: ['song-02', 'song-08', 'song-14', 'song-03', 'song-15'],
    coverIndex: 1,
    createdAt: 1700000002000,
  },
  {
    id: 'pl-velvet-lounge',
    name: 'Velvet Lounge',
    songIds: ['song-04', 'song-10', 'song-05', 'song-17'],
    coverIndex: 2,
    createdAt: 1700000003000,
  },
];

function loadInitialPlaylists(): Playlist[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const initialized = window.localStorage.getItem(INIT_FLAG_KEY);

    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is Playlist =>
            typeof item?.id === 'string' &&
            typeof item?.name === 'string' &&
            Array.isArray(item?.songIds),
        );
      }
    }

    if (!initialized) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(STARTER_PLAYLISTS));
      window.localStorage.setItem(INIT_FLAG_KEY, 'true');
      return STARTER_PLAYLISTS;
    }

    return [];
  } catch {
    return STARTER_PLAYLISTS;
  }
}

export interface PlaylistMutationResult {
  ok: boolean;
  error?: string;
  playlist?: Playlist;
}

export function usePlaylists() {
  const [playlists, setPlaylists] = useState<Playlist[]>(loadInitialPlaylists);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(playlists));
      window.localStorage.setItem(INIT_FLAG_KEY, 'true');
    } catch {
      // Ignore storage quota exceptions gracefully
    }
  }, [playlists]);

  const createPlaylist = useCallback(
    (name: string): PlaylistMutationResult => {
      const validationError = validatePlaylistName(name, playlists);
      if (validationError) {
        return { ok: false, error: validationError };
      }

      const newPlaylist: Playlist = {
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: name.trim(),
        songIds: [],
        coverIndex: playlists.length % COVER_ART_ASSETS.length,
        createdAt: Date.now(),
      };

      setPlaylists((prev) => [...prev, newPlaylist]);
      return { ok: true, playlist: newPlaylist };
    },
    [playlists],
  );

  const renamePlaylist = useCallback(
    (playlistId: string, newName: string): PlaylistMutationResult => {
      const validationError = validatePlaylistName(newName, playlists, playlistId);
      if (validationError) {
        return { ok: false, error: validationError };
      }

      let updated: Playlist | undefined;
      setPlaylists((prev) =>
        prev.map((playlist) => {
          if (playlist.id !== playlistId) return playlist;
          updated = { ...playlist, name: newName.trim() };
          return updated;
        }),
      );

      return { ok: true, playlist: updated };
    },
    [playlists],
  );

  const deletePlaylist = useCallback((playlistId: string) => {
    setPlaylists((prev) => prev.filter((playlist) => playlist.id !== playlistId));
  }, []);

  const addSongToPlaylist = useCallback(
    (playlistId: string, songId: string): { ok: boolean; reason?: 'duplicate' | 'not-found' } => {
      const target = playlists.find((playlist) => playlist.id === playlistId);
      if (!target) {
        return { ok: false, reason: 'not-found' };
      }
      if (target.songIds.includes(songId)) {
        return { ok: false, reason: 'duplicate' };
      }

      setPlaylists((prev) =>
        prev.map((playlist) =>
          playlist.id === playlistId
            ? { ...playlist, songIds: [...playlist.songIds, songId] }
            : playlist,
        ),
      );
      return { ok: true };
    },
    [playlists],
  );

  const removeSongFromPlaylist = useCallback((playlistId: string, songId: string) => {
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, songIds: playlist.songIds.filter((id) => id !== songId) }
          : playlist,
      ),
    );
  }, []);

  const moveSong = useCallback(
    (playlistId: string, index: number, direction: 'up' | 'down') => {
      setPlaylists((prev) =>
        prev.map((playlist) => {
          if (playlist.id !== playlistId) return playlist;
          const targetIndex = direction === 'up' ? index - 1 : index + 1;
          if (
            index < 0 ||
            index >= playlist.songIds.length ||
            targetIndex < 0 ||
            targetIndex >= playlist.songIds.length
          ) {
            return playlist;
          }
          const nextOrder = [...playlist.songIds];
          const [moved] = nextOrder.splice(index, 1);
          nextOrder.splice(targetIndex, 0, moved);
          return { ...playlist, songIds: nextOrder };
        }),
      );
    },
    [],
  );

  return {
    playlists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    moveSong,
  };
}
