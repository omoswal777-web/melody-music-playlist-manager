import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import type { Song } from '../types/music';

interface UseSongsResult {
  songs: Song[];
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useSongs(): UseSongsResult {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<number>(0);

  const fetchSongs = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get<Song[]>('/songs.json', {
        timeout: 10000,
      });

      if (!Array.isArray(response.data)) {
        throw new Error('Song catalog returned an unexpected format.');
      }

      const validSongs = response.data.filter(
        (item): item is Song =>
          typeof item?.id === 'string' &&
          typeof item?.title === 'string' &&
          typeof item?.artist === 'string' &&
          typeof item?.genre === 'string' &&
          typeof item?.duration === 'number',
      );

      setSongs(validSongs);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response
          ? `Unable to load song library (HTTP ${err.response.status}).`
          : 'Network error while fetching the song catalog.'
        : 'Unable to load the song library. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSongs();
  }, [fetchSongs, attempt]);

  const retry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  return { songs, loading, error, retry };
}
