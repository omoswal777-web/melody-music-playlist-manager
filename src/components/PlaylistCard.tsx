import { Pencil, Play, Trash2 } from 'lucide-react';
import type { Playlist } from '../types/music';
import { getCoverByIndex } from '../utils/formatters';
import { CoverArt } from './CoverArt';

export interface PlaylistCardProps {
  playlist: Playlist;
  onOpen: (playlistId: string) => void;
  onPlay?: (playlistId: string) => void;
  onRename: (playlist: Playlist) => void;
  onDelete: (playlist: Playlist) => void;
}

export function PlaylistCard({
  playlist,
  onOpen,
  onPlay,
  onRename,
  onDelete,
}: PlaylistCardProps) {
  const songCount = playlist.songIds.length;
  const coverSrc = getCoverByIndex(playlist.coverIndex);

  return (
    <article className="group relative flex flex-col bg-[#121216] border border-white/[0.08] rounded-2xl p-4 transition-all duration-150 hover:bg-[#17171D] hover:border-white/[0.14]">
      {/* Clickable Cover & Title Area */}
      <button
        type="button"
        onClick={() => onOpen(playlist.id)}
        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-xl cursor-pointer"
      >
        <div className="relative aspect-square w-full rounded-xl overflow-hidden border border-white/[0.06] bg-[#0D0D11]">
          <CoverArt
            src={coverSrc}
            alt={`${playlist.name} playlist cover`}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
            iconClassName="w-10 h-10"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-150" />
        </div>

        <div className="mt-3.5 min-w-0">
          <h3 className="text-base font-semibold text-zinc-100 truncate group-hover:text-emerald-300 transition-colors">
            {playlist.name}
          </h3>
          <p className="mt-1 text-xs text-zinc-400 font-mono tabular-nums">
            {songCount} {songCount === 1 ? 'song' : 'songs'}
          </p>
        </div>
      </button>

      {/* Quick Play Floating Trigger (positioned cleanly over bottom-right of cover) */}
      {onPlay && songCount > 0 && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onPlay(playlist.id);
          }}
          aria-label={`Play ${playlist.name}`}
          title={`Play ${playlist.name}`}
          className="absolute right-6 top-[calc(100%-6.25rem)] sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 focus-visible:opacity-100 h-11 w-11 rounded-full bg-emerald-500 text-zinc-950 shadow-lg shadow-black/50 inline-flex items-center justify-center hover:bg-emerald-400 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <Play className="w-5 h-5 fill-current translate-x-[1px]" />
        </button>
      )}

      {/* Action Footer */}
      <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpen(playlist.id)}
          className="text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
        >
          Open playlist
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onRename(playlist);
            }}
            aria-label={`Rename ${playlist.name}`}
            title="Rename playlist"
            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(playlist);
            }}
            aria-label={`Delete ${playlist.name}`}
            title="Delete playlist"
            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
