export interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  duration: number; // in seconds
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  coverIndex: number;
  createdAt: number;
}

export type ActiveView = 'home' | 'library' | 'playlists' | 'playlist-detail';

export interface ToastNotice {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'error';
}
