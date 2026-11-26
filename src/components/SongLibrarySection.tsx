import { AlertTriangle, RefreshCw, Search, SearchX } from 'lucide-react';
import type { Song } from '../types/music';
import { Button } from './Button';
import { GenreFilter } from './GenreFilter';
import { Input } from './Input';
import { SongRow } from './SongRow';

interface SongLibrarySectionProps {
  title?: string;
  songs: Song[];
  filteredSongs: Song[];
  genres: string[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  selectedGenre: string;
  currentSongId: string | null;
  isPlaying: boolean;
  onSearchChange: (value: string) => void;
  onGenreChange: (genre: string) => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onPlaySong: (song: Song, queue: Song[]) => void;
  onAddToPlaylist: (song: Song) => void;
}

export function SongLibrarySection({
  title = 'Song Library',
  songs,
  filteredSongs,
  genres,
  loading,
  error,
  searchQuery,
  selectedGenre,
  currentSongId,
  isPlaying,
  onSearchChange,
  onGenreChange,
  onResetFilters,
  onRetry,
  onPlaySong,
  onAddToPlaylist,
}: SongLibrarySectionProps) {
  const hasActiveFilters = searchQuery.trim().length > 0 || selectedGenre !== 'all';

  return (
    <section aria-label={title} className="space-y-5">
      {/* Section Header & Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="text-xl font-semibold text-zinc-100 tracking-tight">
            {title}
          </h2>
          {!loading && !error && (
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              {filteredSongs.length}
              {hasActiveFilters ? ` of ${songs.length}` : ''} tracks
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          <Input
            id="song-search-input"
            type="search"
            aria-label="Search songs by title or artist"
            placeholder="Search songs or artists..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            onClear={() => onSearchChange('')}
            leadingIcon={<Search className="w-4 h-4" />}
            containerClassName="sm:w-64 lg:w-72"
          />
          <GenreFilter
            genres={genres}
            selectedGenre={selectedGenre}
            onChange={onGenreChange}
            className="sm:w-44 shrink-0"
          />
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div
          role="status"
          aria-label="Loading song library"
          className="space-y-2"
        >
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 px-4 py-2.5 rounded-xl bg-[#121216] border border-white/[0.04]"
            >
              <div className="w-9 h-9 rounded-lg bg-white/[0.06] animate-pulse shrink-0" />
              <div className="w-10 h-10 rounded-lg bg-white/[0.06] animate-pulse shrink-0" />
              <div className="flex-1 space-y-2 min-w-0">
                <div className="h-3.5 w-40 max-w-[60%] rounded bg-white/[0.07] animate-pulse" />
                <div className="h-3 w-28 max-w-[40%] rounded bg-white/[0.05] animate-pulse" />
              </div>
              <div className="hidden md:block h-3 w-16 rounded bg-white/[0.05] animate-pulse" />
              <div className="h-3 w-10 rounded bg-white/[0.05] animate-pulse" />
              <div className="h-9 w-16 rounded-lg bg-white/[0.05] animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl bg-[#121216] border border-red-500/25"
        >
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-zinc-100">
            Could not load song library
          </h3>
          <p className="mt-1.5 text-sm text-zinc-400 max-w-md">{error}</p>
          <Button variant="secondary" size="md" onClick={onRetry} className="mt-5">
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </Button>
        </div>
      )}

      {/* Empty Search Results State */}
      {!loading && !error && filteredSongs.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl bg-[#121216] border border-white/[0.06]">
          <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400 mb-4">
            <SearchX className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-zinc-100">
            No matching songs found
          </h3>
          <p className="mt-1.5 text-sm text-zinc-400 max-w-md">
            {hasActiveFilters
              ? 'Try adjusting your search keywords or selecting a different genre.'
              : 'The song catalog is currently empty.'}
          </p>
          {hasActiveFilters && (
            <Button
              variant="secondary"
              size="md"
              onClick={onResetFilters}
              className="mt-5"
            >
              Clear Search & Filter
            </Button>
          )}
        </div>
      )}

      {/* Populated Track List */}
      {!loading && !error && filteredSongs.length > 0 && (
        <div>
          <div className="hidden sm:flex items-center gap-4 px-4 pb-2.5 mb-1.5 border-b border-white/[0.06] text-xs font-medium text-zinc-500">
            <div className="w-9 shrink-0 text-center">Play</div>
            <div className="flex-1 min-w-0">Title & Artist</div>
            <div className="hidden md:block w-28 shrink-0">Genre</div>
            <div className="w-14 shrink-0 text-right">Duration</div>
            <div className="w-[74px] shrink-0 text-right">Playlist</div>
          </div>

          <div className="space-y-1">
            {filteredSongs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index}
                isCurrent={currentSongId === song.id}
                isPlaying={isPlaying}
                onPlay={(clickedSong) => onPlaySong(clickedSong, filteredSongs)}
                onAddToPlaylist={onAddToPlaylist}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
