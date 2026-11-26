import { Disc3, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import type { Song } from '../types/music';
import { formatDuration, getCoverByGenre } from '../utils/formatters';
import { CoverArt } from './CoverArt';

export interface PlayerBarProps {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  hasQueue: boolean;
  onTogglePlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (seconds: number) => void;
}

export function PlayerBar({
  currentSong,
  isPlaying,
  currentTime,
  hasQueue,
  onTogglePlayPause,
  onNext,
  onPrevious,
  onSeek,
}: PlayerBarProps) {
  const duration = currentSong?.duration ?? 0;
  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <footer
      aria-label="Now Playing music player"
      className="fixed left-0 right-0 bottom-14 md:bottom-0 z-30 bg-[#0B0B0F]/95 backdrop-blur-md border-t border-white/[0.08]"
    >
      {/* Mobile hairline progress strip along top edge */}
      <div className="md:hidden h-0.5 w-full bg-white/[0.08] overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Mobile Compact Mini-Player */}
      <div className="md:hidden h-14 px-3 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-[#141419] flex items-center justify-center">
            {currentSong ? (
              <CoverArt
                src={getCoverByGenre(currentSong.genre)}
                alt={`${currentSong.title} cover`}
                iconClassName="w-4 h-4"
              />
            ) : (
              <Disc3 className="w-4 h-4 text-zinc-500" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-zinc-100 truncate">
              {currentSong ? currentSong.title : 'Select a song'}
            </p>
            <p className="text-[11px] text-zinc-400 truncate">
              {currentSong ? currentSong.artist : 'Ready to play'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="font-mono text-[11px] text-zinc-400 tabular-nums mr-1">
            {formatDuration(currentTime)}/{formatDuration(duration)}
          </span>
          <button
            type="button"
            onClick={onPrevious}
            disabled={!hasQueue}
            aria-label="Previous song"
            className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-zinc-300 hover:text-zinc-50 disabled:opacity-35 cursor-pointer"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>
          <button
            type="button"
            onClick={onTogglePlayPause}
            disabled={!hasQueue}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="h-9 w-9 rounded-full bg-emerald-500 text-zinc-950 inline-flex items-center justify-center hover:bg-emerald-400 disabled:opacity-35 cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current translate-x-[1px]" />
            )}
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!hasQueue}
            aria-label="Next song"
            className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-zinc-300 hover:text-zinc-50 disabled:opacity-35 cursor-pointer"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>
        </div>
      </div>

      {/* Desktop & Tablet Full Player Bar */}
      <div className="hidden md:grid md:grid-cols-[minmax(200px,1fr)_minmax(300px,2fr)_minmax(140px,1fr)] items-center gap-6 h-20 px-6 max-w-[1600px] mx-auto">
        {/* Left: Current Track Info */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 shrink-0 bg-[#141419] flex items-center justify-center">
            {currentSong ? (
              <CoverArt
                src={getCoverByGenre(currentSong.genre)}
                alt={`${currentSong.title} cover artwork`}
                iconClassName="w-5 h-5"
              />
            ) : (
              <Disc3 className="w-5 h-5 text-zinc-500" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-100 truncate">
              {currentSong ? currentSong.title : 'No song selected'}
            </p>
            <p className="text-xs text-zinc-400 truncate mt-0.5">
              {currentSong ? currentSong.artist : 'Choose a track to start listening'}
            </p>
          </div>
        </div>

        {/* Center: Transport Controls & Visual Progress Bar */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onPrevious}
              disabled={!hasQueue}
              aria-label="Previous song"
              title="Previous"
              className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-zinc-300 hover:text-zinc-50 hover:bg-white/[0.06] disabled:opacity-35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlayPause}
              disabled={!hasQueue}
              aria-label={isPlaying ? 'Pause song' : 'Play song'}
              title={isPlaying ? 'Pause' : 'Play'}
              className="h-10 w-10 rounded-full bg-emerald-500 text-zinc-950 inline-flex items-center justify-center hover:bg-emerald-400 active:scale-95 disabled:opacity-35 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current translate-x-[1px]" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={!hasQueue}
              aria-label="Next song"
              title="Next"
              className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-zinc-300 hover:text-zinc-50 hover:bg-white/[0.06] disabled:opacity-35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
          </div>

          <div className="w-full max-w-lg flex items-center gap-3">
            <span className="font-mono text-[11px] text-zinc-400 tabular-nums w-9 text-right shrink-0">
              {formatDuration(currentTime)}
            </span>
            <div className="relative flex-1 h-4 flex items-center group">
              <div className="w-full h-1.5 rounded-full bg-white/[0.1] overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-150"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 1}
                value={currentTime}
                disabled={!currentSong}
                onChange={(event) => onSeek(Number(event.target.value))}
                aria-label="Playback progress"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default"
              />
            </div>
            <span className="font-mono text-[11px] text-zinc-400 tabular-nums w-9 shrink-0">
              {formatDuration(duration)}
            </span>
          </div>
        </div>

        {/* Right: Quiet Track Metadata */}
        <div className="flex items-center justify-end gap-2 text-xs text-zinc-400 min-w-0">
          {currentSong ? (
            <>
              <span className="truncate">{currentSong.genre}</span>
              <span className="text-zinc-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-zinc-300 shrink-0">
                {isPlaying ? 'Playing' : 'Paused'}
              </span>
            </>
          ) : (
            <span className="text-zinc-500">Idle</span>
          )}
        </div>
      </div>
    </footer>
  );
}
