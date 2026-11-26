import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, ListMusic, Play, Plus } from 'lucide-react';
import { Button } from './components/Button';
import { CoverArt } from './components/CoverArt';
import { PlayerBar } from './components/PlayerBar';
import { PlaylistCard } from './components/PlaylistCard';
import { PlaylistDetails } from './components/PlaylistDetails';
import {
  AddToPlaylistModal,
  DeletePlaylistModal,
  PlaylistNameModal,
} from './components/PlaylistModals';
import { Sidebar } from './components/Sidebar';
import { SongLibrarySection } from './components/SongLibrarySection';
import { ToastStack } from './components/Toast';
import { usePlayer } from './hooks/usePlayer';
import { usePlaylists } from './hooks/usePlaylists';
import { useSongs } from './hooks/useSongs';
import type { ActiveView, Playlist, Song, ToastNotice } from './types/music';
import { COVER_ART_ASSETS, formatPlaylistMinutes } from './utils/formatters';

export default function App() {
  const { songs, loading, error, retry } = useSongs();
  const {
    playlists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    moveSong,
  } = usePlaylists();
  const {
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
  } = usePlayer();

  // Navigation & filter state
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');

  // Modal state
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const [playlistToRename, setPlaylistToRename] = useState<Playlist | null>(null);
  const [playlistToDelete, setPlaylistToDelete] = useState<Playlist | null>(null);
  const [songToAdd, setSongToAdd] = useState<Song | null>(null);
  const [pendingSongAfterCreate, setPendingSongAfterCreate] = useState<Song | null>(null);

  // Toast feedback state
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const pushToast = useCallback(
    (message: string, variant: ToastNotice['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Initialize player queue when catalog loads
  useEffect(() => {
    if (songs.length > 0) {
      syncInitialCatalog(songs);
    }
  }, [songs, syncInitialCatalog]);

  // Derived catalog helpers
  const songMap = useMemo(() => {
    const map = new Map<string, Song>();
    songs.forEach((song) => map.set(song.id, song));
    return map;
  }, [songs]);

  const genres = useMemo(() => {
    const unique = Array.from(new Set(songs.map((song) => song.genre)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return songs.filter((song) => {
      const matchesGenre =
        selectedGenre === 'all' || song.genre === selectedGenre;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        song.title.toLowerCase().includes(normalizedQuery) ||
        song.artist.toLowerCase().includes(normalizedQuery);
      return matchesGenre && matchesQuery;
    });
  }, [songs, searchQuery, selectedGenre]);

  const selectedPlaylist = useMemo(
    () => playlists.find((playlist) => playlist.id === selectedPlaylistId) ?? null,
    [playlists, selectedPlaylistId],
  );

  const selectedPlaylistSongs = useMemo(() => {
    if (!selectedPlaylist) return [];
    return selectedPlaylist.songIds
      .map((id) => songMap.get(id))
      .filter((song): song is Song => Boolean(song));
  }, [selectedPlaylist, songMap]);

  const totalCatalogDuration = useMemo(
    () => songs.reduce((sum, song) => sum + song.duration, 0),
    [songs],
  );

  // Handlers
  const handleNavigate = useCallback((view: ActiveView) => {
    setActiveView(view);
    if (view !== 'playlist-detail') {
      setSelectedPlaylistId(null);
    }
  }, []);

  const handleOpenPlaylist = useCallback((playlistId: string) => {
    setSelectedPlaylistId(playlistId);
    setActiveView('playlist-detail');
  }, []);

  const handlePlayPlaylistById = useCallback(
    (playlistId: string) => {
      const target = playlists.find((playlist) => playlist.id === playlistId);
      if (!target) return;
      const playlistTracks = target.songIds
        .map((id) => songMap.get(id))
        .filter((song): song is Song => Boolean(song));
      if (playlistTracks.length === 0) {
        pushToast('Add songs to this playlist before playing.', 'info');
        return;
      }

      const isAlreadyPlayingFromHere =
        isPlaying &&
        currentSong !== null &&
        playlistTracks.some((song) => song.id === currentSong.id);

      if (isAlreadyPlayingFromHere) {
        togglePlayPause();
      } else {
        playSong(playlistTracks[0], playlistTracks);
      }
    },
    [playlists, songMap, isPlaying, currentSong, togglePlayPause, playSong, pushToast],
  );

  const handleCreatePlaylistSubmit = useCallback(
    (name: string) => {
      const result = createPlaylist(name);
      if (!result.ok || !result.playlist) {
        return result;
      }

      if (pendingSongAfterCreate) {
        addSongToPlaylist(result.playlist.id, pendingSongAfterCreate.id);
        pushToast(
          `Created "${result.playlist.name}" and added "${pendingSongAfterCreate.title}".`,
        );
        setPendingSongAfterCreate(null);
      } else {
        pushToast(`Created playlist "${result.playlist.name}".`);
        setSelectedPlaylistId(result.playlist.id);
        setActiveView('playlist-detail');
      }

      return result;
    },
    [createPlaylist, pendingSongAfterCreate, addSongToPlaylist, pushToast],
  );

  const handleRenamePlaylistSubmit = useCallback(
    (newName: string) => {
      if (!playlistToRename) return { ok: false, error: 'Playlist not found.' };
      const result = renamePlaylist(playlistToRename.id, newName);
      if (result.ok) {
        pushToast(`Renamed playlist to "${newName.trim()}".`);
      }
      return result;
    },
    [playlistToRename, renamePlaylist, pushToast],
  );

  const handleDeletePlaylistConfirm = useCallback(
    (playlistId: string) => {
      const target = playlists.find((playlist) => playlist.id === playlistId);
      deletePlaylist(playlistId);
      if (selectedPlaylistId === playlistId) {
        setSelectedPlaylistId(null);
        setActiveView('playlists');
      }
      if (target) {
        pushToast(`Deleted playlist "${target.name}".`, 'info');
      }
    },
    [playlists, deletePlaylist, selectedPlaylistId, pushToast],
  );

  const handleAddSongToPlaylist = useCallback(
    (playlistId: string, song: Song) => {
      const target = playlists.find((playlist) => playlist.id === playlistId);
      const result = addSongToPlaylist(playlistId, song.id);
      if (result.ok && target) {
        pushToast(`Added "${song.title}" to "${target.name}".`);
      } else if (result.reason === 'duplicate' && target) {
        pushToast(`"${song.title}" is already in "${target.name}".`, 'info');
      }
    },
    [playlists, addSongToPlaylist, pushToast],
  );

  const handleRemoveSongFromPlaylist = useCallback(
    (playlistId: string, songId: string) => {
      const song = songMap.get(songId);
      removeSongFromPlaylist(playlistId, songId);
      if (song) {
        pushToast(`Removed "${song.title}" from playlist.`, 'info');
      }
    },
    [songMap, removeSongFromPlaylist, pushToast],
  );

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedGenre('all');
  }, []);

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col md:flex-row bg-[#09090B] text-zinc-100">
      {/* Navigation Sidebar (Desktop/Tablet) + Bottom Nav & Drawer (Mobile) */}
      <Sidebar
        activeView={activeView}
        selectedPlaylistId={selectedPlaylistId}
        playlists={playlists}
        mobileDrawerOpen={mobileDrawerOpen}
        onToggleMobileDrawer={setMobileDrawerOpen}
        onNavigate={handleNavigate}
        onSelectPlaylist={handleOpenPlaylist}
        onOpenCreatePlaylist={() => {
          setPendingSongAfterCreate(null);
          setCreateModalOpen(true);
        }}
      />

      {/* Main Scrollable Content Area */}
      <main className="flex-1 min-w-0 h-full overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-36 md:pb-28 space-y-10">
          {/* HOME VIEW */}
          {activeView === 'home' && (
            <>
              {/* Hero Welcome Section */}
              <section className="relative overflow-hidden rounded-2xl bg-[#121216] border border-white/[0.08] p-6 sm:p-8 lg:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-8 items-center">
                  <div className="space-y-4 min-w-0">
                    <p className="text-xs font-medium text-emerald-400 tracking-wide">
                      Melody Studio Dashboard
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-zinc-50 tracking-tight leading-[1.1] [text-wrap:balance]">
                      Your Music, Your Way
                    </h1>
                    <p className="text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                      Discover curated tracks, organize custom playlists saved directly in your
                      browser, and sequence every session with effortless control.
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 pt-1">
                      <span className="font-mono tabular-nums text-zinc-200">
                        {songs.length} tracks
                      </span>
                      <span className="text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-zinc-200">
                        {playlists.length}{' '}
                        {playlists.length === 1 ? 'playlist' : 'playlists'}
                      </span>
                      <span className="text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatPlaylistMinutes(totalCatalogDuration)} total catalog
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <Button
                        variant="primary"
                        size="md"
                        disabled={songs.length === 0}
                        onClick={() => {
                          if (songs.length > 0) {
                            playSong(songs[0], songs);
                          }
                        }}
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>Play Library</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={() => {
                          setPendingSongAfterCreate(null);
                          setCreateModalOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create Playlist</span>
                      </Button>
                    </div>
                  </div>

                  {/* Editorial Featured Cover */}
                  <div className="hidden lg:block">
                    <div className="aspect-square w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/60">
                      <CoverArt
                        src={COVER_ART_ASSETS[4]}
                        alt="Featured studio vinyl turntable artwork"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Featured Playlists Row */}
              <section aria-label="Your Playlists" className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="text-xl font-semibold text-zinc-100 tracking-tight">
                      Your Playlists
                    </h2>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      {playlists.length}
                    </span>
                  </div>
                  {playlists.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleNavigate('playlists')}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View all</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {playlists.length === 0 ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#121216] border border-white/[0.06]">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400 shrink-0">
                        <ListMusic className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-100">
                          No playlists created yet
                        </h3>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Create your first playlist to group and sequence your favorite songs.
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setPendingSongAfterCreate(null);
                        setCreateModalOpen(true);
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Playlist</span>
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {playlists.slice(0, 4).map((playlist) => (
                      <PlaylistCard
                        key={playlist.id}
                        playlist={playlist}
                        onOpen={handleOpenPlaylist}
                        onPlay={handlePlayPlaylistById}
                        onRename={setPlaylistToRename}
                        onDelete={setPlaylistToDelete}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Song Library Section */}
              <SongLibrarySection
                title="Song Library"
                songs={songs}
                filteredSongs={filteredSongs}
                genres={genres}
                loading={loading}
                error={error}
                searchQuery={searchQuery}
                selectedGenre={selectedGenre}
                currentSongId={currentSong?.id ?? null}
                isPlaying={isPlaying}
                onSearchChange={setSearchQuery}
                onGenreChange={setSelectedGenre}
                onResetFilters={handleResetFilters}
                onRetry={retry}
                onPlaySong={playSong}
                onAddToPlaylist={setSongToAdd}
              />
            </>
          )}

          {/* MY LIBRARY VIEW */}
          {activeView === 'library' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-white/[0.08]">
                <p className="text-xs font-medium text-emerald-400 tracking-wide">
                  Catalog
                </p>
                <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-zinc-50 tracking-tight">
                  My Library
                </h1>
                <p className="mt-2 text-sm text-zinc-400">
                  Browse the full track collection, filter by genre, and add songs to any playlist.
                </p>
              </div>

              <SongLibrarySection
                title="All Songs"
                songs={songs}
                filteredSongs={filteredSongs}
                genres={genres}
                loading={loading}
                error={error}
                searchQuery={searchQuery}
                selectedGenre={selectedGenre}
                currentSongId={currentSong?.id ?? null}
                isPlaying={isPlaying}
                onSearchChange={setSearchQuery}
                onGenreChange={setSelectedGenre}
                onResetFilters={handleResetFilters}
                onRetry={retry}
                onPlaySong={playSong}
                onAddToPlaylist={setSongToAdd}
              />
            </div>
          )}

          {/* MY PLAYLISTS VIEW */}
          {activeView === 'playlists' && (
            <section aria-label="All Playlists" className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
                <div>
                  <p className="text-xs font-medium text-emerald-400 tracking-wide">
                    Collections
                  </p>
                  <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-zinc-50 tracking-tight">
                    My Playlists
                  </h1>
                  <p className="mt-2 text-sm text-zinc-400">
                    Manage, rename, and open your custom playlists stored in browser storage.
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setPendingSongAfterCreate(null);
                    setCreateModalOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Playlist</span>
                </Button>
              </div>

              {playlists.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-20 px-6 rounded-2xl bg-[#121216] border border-white/[0.06]">
                  <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400 mb-4">
                    <ListMusic className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg font-semibold text-zinc-100">
                    You don’t have any playlists yet
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-400 max-w-md">
                    Create a playlist to collect tracks from the library, sequence their order, and
                    listen anytime.
                  </p>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      setPendingSongAfterCreate(null);
                      setCreateModalOpen(true);
                    }}
                    className="mt-6"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Your First Playlist</span>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {playlists.map((playlist) => (
                    <PlaylistCard
                      key={playlist.id}
                      playlist={playlist}
                      onOpen={handleOpenPlaylist}
                      onPlay={handlePlayPlaylistById}
                      onRename={setPlaylistToRename}
                      onDelete={setPlaylistToDelete}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* PLAYLIST DETAILS VIEW */}
          {activeView === 'playlist-detail' && selectedPlaylist && (
            <PlaylistDetails
              playlist={selectedPlaylist}
              songs={selectedPlaylistSongs}
              currentSongId={currentSong?.id ?? null}
              isPlaying={isPlaying}
              onBack={() => handleNavigate('playlists')}
              onPlaySong={playSong}
              onPlayAll={() => handlePlayPlaylistById(selectedPlaylist.id)}
              onRename={setPlaylistToRename}
              onDelete={setPlaylistToDelete}
              onMoveSong={(index, direction) =>
                moveSong(selectedPlaylist.id, index, direction)
              }
              onRemoveSong={(songId) =>
                handleRemoveSongFromPlaylist(selectedPlaylist.id, songId)
              }
              onBrowseLibrary={() => handleNavigate('library')}
            />
          )}
        </div>
      </main>

      {/* Fixed Bottom Now Playing Player Bar */}
      <PlayerBar
        currentSong={currentSong}
        isPlaying={isPlaying}
        currentTime={currentTime}
        hasQueue={queue.length > 0}
        onTogglePlayPause={togglePlayPause}
        onNext={playNext}
        onPrevious={playPrevious}
        onSeek={seekTo}
      />

      {/* Modals */}
      <PlaylistNameModal
        isOpen={createModalOpen}
        mode="create"
        onClose={() => {
          setCreateModalOpen(false);
          setPendingSongAfterCreate(null);
        }}
        onSubmit={handleCreatePlaylistSubmit}
      />

      <PlaylistNameModal
        isOpen={Boolean(playlistToRename)}
        mode="rename"
        initialName={playlistToRename?.name ?? ''}
        onClose={() => setPlaylistToRename(null)}
        onSubmit={handleRenamePlaylistSubmit}
      />

      <DeletePlaylistModal
        playlist={playlistToDelete}
        onClose={() => setPlaylistToDelete(null)}
        onConfirm={handleDeletePlaylistConfirm}
      />

      <AddToPlaylistModal
        song={songToAdd}
        playlists={playlists}
        onClose={() => setSongToAdd(null)}
        onAddSong={handleAddSongToPlaylist}
        onCreateNewPlaylist={() => {
          setPendingSongAfterCreate(songToAdd);
          setSongToAdd(null);
          setCreateModalOpen(true);
        }}
      />

      {/* Toast Feedback */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
