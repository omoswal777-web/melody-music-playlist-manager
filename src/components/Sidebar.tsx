import { useEffect } from 'react';
import {
  Disc3,
  Home,
  Library,
  ListMusic,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import type { ActiveView, Playlist } from '../types/music';
import { Button } from './Button';

export interface SidebarProps {
  activeView: ActiveView;
  selectedPlaylistId: string | null;
  playlists: Playlist[];
  mobileDrawerOpen: boolean;
  onToggleMobileDrawer: (open: boolean) => void;
  onNavigate: (view: ActiveView) => void;
  onSelectPlaylist: (playlistId: string) => void;
  onOpenCreatePlaylist: () => void;
}

const NAV_ITEMS: { id: Exclude<ActiveView, 'playlist-detail'>; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'library', label: 'My Library', icon: Library },
  { id: 'playlists', label: 'My Playlists', icon: ListMusic },
];

export function Sidebar({
  activeView,
  selectedPlaylistId,
  playlists,
  mobileDrawerOpen,
  onToggleMobileDrawer,
  onNavigate,
  onSelectPlaylist,
  onOpenCreatePlaylist,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onToggleMobileDrawer(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileDrawerOpen, onToggleMobileDrawer]);

  const handleNavClick = (view: ActiveView) => {
    onNavigate(view);
    onToggleMobileDrawer(false);
  };

  const handlePlaylistClick = (playlistId: string) => {
    onSelectPlaylist(playlistId);
    onToggleMobileDrawer(false);
  };

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        aria-label="Primary sidebar navigation"
        className="hidden md:flex md:flex-col w-60 lg:w-64 shrink-0 bg-[#050507] border-r border-white/[0.06] h-full overflow-hidden"
      >
        {/* Brand */}
        <div className="px-6 pt-6 pb-5 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 text-zinc-950 flex items-center justify-center shrink-0">
            <Disc3 className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-[var(--font-display)] text-xl font-bold tracking-tight text-zinc-50 whitespace-nowrap">
            Melody
          </span>
        </div>

        {/* Main Navigation */}
        <nav className="px-3 space-y-1" aria-label="Main views">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isActive
                    ? 'bg-white/[0.08] text-zinc-50'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-emerald-400' : 'text-zinc-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Create Playlist CTA */}
        <div className="px-4 pt-5 pb-4">
          <Button
            variant="primary"
            size="md"
            onClick={onOpenCreatePlaylist}
            className="w-full justify-center"
          >
            <Plus className="w-4 h-4" />
            <span>Create Playlist</span>
          </Button>
        </div>

        {/* Dynamic Playlists List */}
        <div className="flex-1 min-h-0 flex flex-col border-t border-white/[0.06] pt-4 px-3">
          <div className="px-3 mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Your Playlists
            </span>
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              {playlists.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-0.5 pb-6 pr-1">
            {playlists.length === 0 ? (
              <p className="px-3 py-4 text-xs text-zinc-500 leading-relaxed">
                No playlists yet. Create one to start organizing tracks.
              </p>
            ) : (
              playlists.map((playlist) => {
                const isSelected =
                  activeView === 'playlist-detail' &&
                  selectedPlaylistId === playlist.id;
                return (
                  <button
                    key={playlist.id}
                    type="button"
                    onClick={() => handlePlaylistClick(playlist.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      isSelected
                        ? 'bg-emerald-500/12 text-emerald-300 font-medium'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="truncate text-left">{playlist.name}</span>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums shrink-0">
                      {playlist.songIds.length}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (In-flow, non-sticky to keep viewport clean on 375px) */}
      <header className="md:hidden flex items-center justify-between gap-4 px-4 py-3.5 border-b border-white/[0.06] bg-[#050507]">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-500 text-zinc-950 flex items-center justify-center shrink-0">
            <Disc3 className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="font-[var(--font-display)] text-lg font-bold tracking-tight text-zinc-50 whitespace-nowrap">
            Melody
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleMobileDrawer(true)}
          aria-label="Open playlists drawer"
          className="h-10 px-3 rounded-lg bg-[#121216] border border-white/10 text-zinc-200 inline-flex items-center gap-2 text-xs font-medium cursor-pointer"
        >
          <Menu className="w-4 h-4 text-emerald-400" />
          <span>Playlists</span>
        </button>
      </header>

      {/* Mobile Slide-Over Playlists Drawer */}
      {mobileDrawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Playlists navigation drawer"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onToggleMobileDrawer(false);
            }
          }}
        >
          <div className="w-72 max-w-[85vw] h-full bg-[#09090D] border-l border-white/10 flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListMusic className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-sm text-zinc-100">
                  Your Playlists
                </span>
              </div>
              <button
                type="button"
                onClick={() => onToggleMobileDrawer(false)}
                aria-label="Close playlists drawer"
                className="h-9 w-9 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-white/[0.06]">
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  onToggleMobileDrawer(false);
                  onOpenCreatePlaylist();
                }}
                className="w-full justify-center"
              >
                <Plus className="w-4 h-4" />
                <span>Create Playlist</span>
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {playlists.length === 0 ? (
                <p className="px-3 py-6 text-xs text-zinc-500 text-center">
                  No playlists yet. Tap Create Playlist above to begin.
                </p>
              ) : (
                playlists.map((playlist) => {
                  const isSelected =
                    activeView === 'playlist-detail' &&
                    selectedPlaylistId === playlist.id;
                  return (
                    <button
                      key={playlist.id}
                      type="button"
                      onClick={() => handlePlaylistClick(playlist.id)}
                      className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500/15 text-emerald-300 font-medium'
                          : 'text-zinc-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="truncate text-left">{playlist.name}</span>
                      <span className="font-mono text-xs text-zinc-500 tabular-nums shrink-0">
                        {playlist.songIds.length}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-[#050507]/95 backdrop-blur-md border-t border-white/[0.08] grid grid-cols-4 px-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="whitespace-nowrap">
                {item.id === 'library'
                  ? 'Library'
                  : item.id === 'playlists'
                    ? 'Playlists'
                    : 'Home'}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenCreatePlaylist}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="whitespace-nowrap">New</span>
        </button>
      </nav>
    </>
  );
}
