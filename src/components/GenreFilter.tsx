import { ChevronDown, SlidersHorizontal } from 'lucide-react';

export interface GenreFilterProps {
  genres: string[];
  selectedGenre: string;
  onChange: (genre: string) => void;
  className?: string;
}

export function GenreFilter({
  genres,
  selectedGenre,
  onChange,
  className = '',
}: GenreFilterProps) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <SlidersHorizontal
        className="pointer-events-none absolute left-3.5 w-4 h-4 text-zinc-400"
        aria-hidden="true"
      />
      <select
        aria-label="Filter songs by genre"
        value={selectedGenre}
        onChange={(event) => onChange(event.target.value)}
        className="w-full h-10 appearance-none bg-[#121216] border border-white/10 hover:border-white/15 rounded-lg pl-10 pr-9 text-sm text-zinc-100 transition-colors duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
      >
        <option value="all" className="bg-[#121216] text-zinc-100">
          All Genres
        </option>
        {genres.map((genre) => (
          <option key={genre} value={genre} className="bg-[#121216] text-zinc-100">
            {genre}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 w-4 h-4 text-zinc-400"
        aria-hidden="true"
      />
    </div>
  );
}
