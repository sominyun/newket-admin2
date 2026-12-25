import type { ArtistTableDto } from "../../src/api/types";
import { ArtistThumbnail } from "./ArtistThumbnail";

export function ArtistProfilePicker({
  profiles,
  selectedIndex,
  onSelect,
}: {
  profiles: Pick<ArtistTableDto, "name" | "nickname" | "imageUrl">[];
  selectedIndex?: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="flex max-h-56 flex-wrap gap-1 overflow-y-auto">
      {profiles.map((profile, index) => (
        <button
          key={index}
          type="button"
          aria-pressed={index === selectedIndex}
          className={`flex w-24 flex-col items-center gap-1 rounded-lg border p-2 text-center text-xs ${
            index === selectedIndex
              ? "border-primary-600 bg-primary-50"
              : "border-transparent hover:bg-gray-100"
          }`}
          onClick={() => onSelect(index)}
        >
          <ArtistThumbnail
            src={profile.imageUrl}
            alt={profile.name}
            className="h-14 w-14"
          />
          <strong className="text-gray-900">{profile.name}</strong>
          <span className="text-gray-500">{profile.nickname}</span>
        </button>
      ))}
    </div>
  );
}
