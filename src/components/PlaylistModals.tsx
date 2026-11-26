import { useEffect, useState, type FormEvent } from 'react';
import { Check, ListMusic, Plus } from 'lucide-react';
import type { Playlist, Song } from '../types/music';
import { Button } from './Button';
import { Input } from './Input';
import { Modal } from './Modal';

/* -------------------------------------------------------------------------- */
/* Create / Rename Playlist Modal                                             */
/* -------------------------------------------------------------------------- */

interface PlaylistNameModalProps {
  isOpen: boolean;
  mode: 'create' | 'rename';
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string) => { ok: boolean; error?: string };
}

export function PlaylistNameModal({
  isOpen,
  mode,
  initialName = '',
  onClose,
  onSubmit,
}: PlaylistNameModalProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setError(null);
    }
  }, [isOpen, initialName]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = onSubmit(name);
    if (!result.ok) {
      setError(result.error ?? 'Please enter a valid playlist name.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Create Playlist' : 'Rename Playlist'}
      description={
        mode === 'create'
          ? 'Give your new playlist a unique name.'
          : 'Choose a new unique name for this playlist.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Input
          id="playlist-name-input"
          label="Playlist name"
          placeholder="e.g., Sunday Morning Chill"
          value={name}
          error={error}
          autoFocus
          maxLength={60}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError(null);
          }}
        />
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {mode === 'create' ? 'Create Playlist' : 'Save Name'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Delete Confirmation Modal                                                  */
/* -------------------------------------------------------------------------- */

interface DeletePlaylistModalProps {
  playlist: Playlist | null;
  onClose: () => void;
  onConfirm: (playlistId: string) => void;
}

export function DeletePlaylistModal({
  playlist,
  onClose,
  onConfirm,
}: DeletePlaylistModalProps) {
  return (
    <Modal
      isOpen={Boolean(playlist)}
      onClose={onClose}
      title="Delete Playlist"
      description="This action permanently removes the playlist from your library."
    >
      {playlist && (
        <div className="space-y-5">
          <p className="text-sm text-zinc-300 leading-relaxed">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-zinc-50">
              “{playlist.name}”
            </span>
            ?{' '}
            {playlist.songIds.length > 0
              ? `Its ${playlist.songIds.length} ${
                  playlist.songIds.length === 1 ? 'track' : 'tracks'
                } will remain in your song library.`
              : 'This playlist is currently empty.'}
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                onConfirm(playlist.id);
                onClose();
              }}
            >
              Delete Playlist
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* Add Song to Playlist Picker Modal                                          */
/* -------------------------------------------------------------------------- */

interface AddToPlaylistModalProps {
  song: Song | null;
  playlists: Playlist[];
  onClose: () => void;
  onAddSong: (playlistId: string, song: Song) => void;
  onCreateNewPlaylist: () => void;
}

export function AddToPlaylistModal({
  song,
  playlists,
  onClose,
  onAddSong,
  onCreateNewPlaylist,
}: AddToPlaylistModalProps) {
  return (
    <Modal
      isOpen={Boolean(song)}
      onClose={onClose}
      title="Add to Playlist"
      description={song ? `${song.title} · ${song.artist}` : undefined}
    >
      {song && (
        <div className="space-y-4">
          {playlists.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400 mx-auto">
                <ListMusic className="w-5 h-5" />
              </div>
              <p className="text-sm text-zinc-300">
                You have no playlists yet. Create one first to save this song.
              </p>
              <Button variant="primary" size="sm" onClick={onCreateNewPlaylist}>
                <Plus className="w-4 h-4" />
                <span>Create Playlist</span>
              </Button>
            </div>
          ) : (
            <>
              <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                {playlists.map((playlist) => {
                  const alreadyAdded = playlist.songIds.includes(song.id);
                  return (
                    <button
                      key={playlist.id}
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => {
                        onAddSong(playlist.id, song);
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border text-left transition-colors ${
                        alreadyAdded
                          ? 'bg-emerald-500/[0.06] border-emerald-500/20 text-zinc-400 cursor-default'
                          : 'bg-[#17171D] border-white/[0.06] text-zinc-100 hover:border-emerald-500/40 hover:bg-[#1D1D25] cursor-pointer'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {playlist.name}
                        </p>
                        <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                          {playlist.songIds.length}{' '}
                          {playlist.songIds.length === 1 ? 'song' : 'songs'}
                        </p>
                      </div>

                      {alreadyAdded ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 shrink-0">
                          <Check className="w-4 h-4" />
                          <span>Added</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 shrink-0">
                          <Plus className="w-4 h-4 text-emerald-400" />
                          <span>Add</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onCreateNewPlaylist}
                >
                  <Plus className="w-4 h-4" />
                  <span>New Playlist</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={onClose}>
                  Done
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
