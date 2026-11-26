import {
  ArrowDown,
  ArrowUp,
  ListPlus,
  Pause,
  Play,
  Trash2,
} from 'lucide-react';
import type { Song } from '../types/music';
import { formatDuration, getCoverByGenre } from '../utils/formatters';
import { CoverArt } from './CoverArt';

export interface SongRowProps {
  song: Song;
  index: number;
  isCurrent: boolean;
  isPlaying: boolean;
  onPlay: (song: Song) => void;
  onAddToPlaylist?: (song: Song) => void;
  // Optional playlist-detail controls
  showReorderControls?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemoveFromPlaylist?: () => void;
}

export function SongRow({
  song,
  index,
  isCurrent,
  isPlaying,
  onPlay,
  onAddToPlaylist,
  showReorderControls = false,
  canMoveUp = false,
  canMoveDown = false,
  onMoveUp,
  onMoveDown,
  onRemoveFromPlaylist,
}: SongRowProps) {
  const isActivelyPlaying = isCurrent && isPlaying;
  const coverSrc = getCoverByGenre(song.genre);

  return (
    <div
      className={`group flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2.5 rounded-xl border transition-colors duration-150 ${
        isCurrent
          ? 'bg-emerald-500/[0.08] border-emerald-500/25'
          : 'bg-transparent border-transparent hover:bg-[#141419] hover:border-white/[0.06]'
      }`}
    >
      {/* Index / Play toggle */}
      <div className="w-9 h-9 shrink-0 flex items-center justify-center">
        <button
          type="button"
          onClick={() => onPlay(song)}
          aria-label={
            isActivelyPlaying ? `Pause ${song.title}` : `Play ${song.title}`
          }
          className={`w-9 h-9 rounded-lg inline-flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
            isCurrent
              ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
              : 'bg-white/[0.04] text-zinc-300 group-hover:bg-emerald-500 group-hover:text-zinc-950'
          }`}
        >
          {isActivelyPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current translate-x-[1px]" />
          )}
        </button>
      </div>

      {/* Cover & Title / Artist */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/[0.08]">
          <CoverArt
            src={coverSrc}
            alt={`${song.title} cover artwork`}
            iconClassName="w-4 h-4"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden xl:inline font-mono text-xs text-zinc-500 tabular-nums shrink-0 w-5">
              {String(index + 1).padStart(2, '0')}
            </span>
            <p
              className={`text-sm font-medium truncate ${
                isCurrent ? 'text-emerald-400' : 'text-zinc-100'
              }`}
            >
              {song.title}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 truncate mt-0.5">
            <span className="truncate">{song.artist}</span>
            <span className="md:hidden text-zinc-600" aria-hidden="true">
              ·
            </span>
            <span className="md:hidden text-zinc-500 shrink-0">{song.genre}</span>
          </div>
        </div>
      </div>

      {/* Genre (unboxed clean metadata on md+) */}
      <div className="hidden md:block w-28 shrink-0 text-sm text-zinc-400 truncate">
        {song.genre}
      </div>

      {/* Duration in tabular mm:ss */}
      <div className="w-12 sm:w-14 shrink-0 text-right font-mono text-xs sm:text-sm text-zinc-400 tabular-nums">
        {formatDuration(song.duration)}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1 shrink-0">
        {showReorderControls && (
          <>
            <button
              type="button"
              onClick={onMoveUp}
              disabled={!canMoveUp}
              aria-label={`Move ${song.title} up`}
              title="Move up"
              className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onMoveDown}
              disabled={!canMoveDown}
              aria-label={`Move ${song.title} down`}
              title="Move down"
              className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </>
        )}

        {onAddToPlaylist && (
          <button
            type="button"
            onClick={() => onAddToPlaylist(song)}
            aria-label={`Add ${song.title} to a playlist`}
            title="Add to playlist"
            className="h-9 px-2.5 sm:px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 bg-white/[0.04] border border-white/[0.08] hover:border-emerald-500/40 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <ListPlus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Add</span>
          </button>
        )}

        {onRemoveFromPlaylist && (
          <button
            type="button"
            onClick={onRemoveFromPlaylist}
            aria-label={`Remove ${song.title} from playlist`}
            title="Remove from playlist"
            className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
