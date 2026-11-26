import { useCallback, useEffect, useState } from 'react';
import type { Song } from '../types/music';

interface UsePlayerResult {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  currentTime: number;
  playSong: (song: Song, contextQueue?: Song[]) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seekTo: (seconds: number) => void;
  syncInitialCatalog: (songs: Song[]) => void;
}

export function usePlayer(): UsePlayerResult {
  const [queue, setQueue] = useState<Song[]>([]);
  const [currentSongId, setCurrentSongId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);

  const currentIndex = currentSongId
    ? queue.findIndex((song) => song.id === currentSongId)
    : -1;
  const currentSong = currentIndex >= 0 ? queue[currentIndex] : null;

  const syncInitialCatalog = useCallback((songs: Song[]) => {
    setQueue((prevQueue) => {
      if (prevQueue.length > 0 || songs.length === 0) {
        return prevQueue;
      }
      return songs;
    });
    setCurrentSongId((prevId) => {
      if (prevId !== null || songs.length === 0) {
        return prevId;
      }
      return songs[0].id;
    });
  }, []);

  const playSong = useCallback(
    (song: Song, contextQueue?: Song[]) => {
      if (contextQueue && contextQueue.length > 0) {
        setQueue(contextQueue);
      } else if (!queue.some((item) => item.id === song.id)) {
        setQueue((prev) => [...prev, song]);
      }

      if (currentSongId === song.id) {
        setIsPlaying((prev) => !prev);
      } else {
        setCurrentSongId(song.id);
        setCurrentTime(0);
        setIsPlaying(true);
      }
    },
    [currentSongId, queue],
  );

  const togglePlayPause = useCallback(() => {
    if (!currentSong && queue.length > 0) {
      setCurrentSongId(queue[0].id);
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }
    if (!currentSong) return;
    setIsPlaying((prev) => !prev);
  }, [currentSong, queue]);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % queue.length : 0;
    setCurrentSongId(queue[nextIndex].id);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [currentIndex, queue]);

  const playPrevious = useCallback(() => {
    if (queue.length === 0) return;
    if (currentTime > 3) {
      setCurrentTime(0);
      return;
    }
    const prevIndex =
      currentIndex >= 0
        ? (currentIndex - 1 + queue.length) % queue.length
        : queue.length - 1;
    setCurrentSongId(queue[prevIndex].id);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [currentIndex, currentTime, queue]);

  const seekTo = useCallback(
    (seconds: number) => {
      if (!currentSong) return;
      const clamped = Math.max(0, Math.min(currentSong.duration, Math.floor(seconds)));
      setCurrentTime(clamped);
    },
    [currentSong],
  );

  useEffect(() => {
    if (!isPlaying || !currentSong) {
      return;
    }

    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= currentSong.duration) {
          if (queue.length > 1) {
            const nextIndex = (currentIndex + 1) % queue.length;
            setCurrentSongId(queue[nextIndex].id);
          } else {
            setIsPlaying(false);
          }
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying, currentSong, currentIndex, queue]);

  return {
    currentSong,
    queue,
    isPlaying,
    currentTime,
    playSong,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    syncInitialCatalog,
  };
}
