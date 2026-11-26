import {
  ArrowLeft,
  ListMusic,
  Pause,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react';
import type { Playlist, Song } from '../types/music';
import { formatPlaylistMinutes, getCoverByIndex } from '../utils/formatters';
import { Button } from './Button';
import { CoverArt } from './CoverArt';
import { SongRow } from './SongRow';

export interface PlaylistDetailsProps {
  playlist: Playlist;
  songs: Song[];
  currentSongId: string | null;
  isPlaying: boolean;
  onBack: () => void;
  onPlaySong: (song: Song, queue: Song[]) => void;
  onPlayAll: () => void;
  onRename: (playlist: Playlist) => void;
  onDelete: (playlist: Playlist) => void;
  onMoveSong: (index: number, direction: 'up' | 'down') => void;
  onRemoveSong: (songId: string) => void;
  onBrowseLibrary: () => void;
}

export function PlaylistDetails({
  playlist,
  songs,
  currentSongId,
  isPlaying,
  onBack,
  onPlaySong,
  onPlayAll,
  onRename,
  onDelete,
  onMoveSong,
  onRemoveSong,
  onBrowseLibrary,
}: PlaylistDetailsProps) {
  const totalSeconds = songs.reduce((sum, song) => sum + song.duration, 0);
  const totalMinutesText = formatPlaylistMinutes(totalSeconds);
  const coverSrc = getCoverByIndex(playlist.coverIndex);
  const isPlaylistCurrentlyPlaying =
    isPlaying && songs.some((song) => song.id === currentSongId);

  return (
    <section aria-label={`Playlist details for ${playlist.name}`} className="space-y-8">
      {/* Top Breadcrumb Back Action */}
      <div>
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 text-zinc-400">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Playlists</span>
        </Button>
      </div>

      {/* Playlist Header */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-6 pb-8 border-b border-white/[0.08]">
        <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden border border-white/10 shrink-0 shadow-2xl shadow-black/60">
          <CoverArt
            src={coverSrc}
            alt={`${playlist.name} playlist cover`}
            iconClassName="w-12 h-12"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <p className="text-xs font-medium text-emerald-400 tracking-wide">
              Playlist
            </p>
            <h1 className="mt-1.5 text-3xl sm:text-4xl lg:text-5xl font-bold text-zinc-50 tracking-tight [text-wrap:balance] break-words">
              {playlist.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
              <span className="font-mono tabular-nums text-zinc-200">
                {songs.length} {songs.length === 1 ? 'song' : 'songs'}
              </span>
              <span className="text-zinc-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">{totalMinutesText}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button
              variant="primary"
              size="md"
              onClick={onPlayAll}
              disabled={songs.length === 0}
            >
              {isPlaylistCurrentlyPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play Playlist</span>
                </>
              )}
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={() => onRename(playlist)}
            >
              <Pencil className="w-4 h-4" />
              <span>Rename</span>
            </Button>

            <Button
              variant="danger"
              size="md"
              onClick={() => onDelete(playlist)}
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Tracklist or Empty State */}
      {songs.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-2xl bg-[#121216] border border-white/[0.06]">
          <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400 mb-4">
            <ListMusic className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-zinc-100">
            This playlist has no songs yet
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400 max-w-md">
            Explore the song library and add tracks here. You can reorder them
            anytime using the move controls.
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={onBrowseLibrary}
            className="mt-6"
          >
            Browse Song Library
          </Button>
        </div>
      ) : (
        <div>
          {/* Column Header */}
          <div className="hidden sm:flex items-center gap-4 px-4 pb-2.5 mb-2 border-b border-white/[0.06] text-xs font-medium text-zinc-500">
            <div className="w-9 shrink-0 text-center">#</div>
            <div className="flex-1 min-w-0">Title & Artist</div>
            <div className="hidden md:block w-28 shrink-0">Genre</div>
            <div className="w-14 shrink-0 text-right">Duration</div>
            <div className="w-[116px] shrink-0 text-right">Order & Remove</div>
          </div>

          <div className="space-y-1">
            {songs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index}
                isCurrent={currentSongId === song.id}
                isPlaying={isPlaying}
                onPlay={(clickedSong) => onPlaySong(clickedSong, songs)}
                showReorderControls
                canMoveUp={index > 0}
                canMoveDown={index < songs.length - 1}
                onMoveUp={() => onMoveSong(index, 'up')}
                onMoveDown={() => onMoveSong(index, 'down')}
                onRemoveFromPlaylist={() => onRemoveSong(song.id)}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
