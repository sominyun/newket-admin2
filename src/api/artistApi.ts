import { apiGet, apiPost, apiPut } from "./client.ts";
import type {
  ArtistCrawlResult,
  ArtistSuggestion,
  ArtistSuggestionRequest,
  ArtistTableDto,
} from "./types.ts";

export function getAllArtists() {
  return apiGet<ArtistTableDto[]>(`/artist`);
}

export function saveArtists(artists: ArtistTableDto[]) {
  return apiPut<void>(`/artist`, artists);
}

export function createArtist(artist: ArtistTableDto) {
  return apiPost<ArtistTableDto>(`/artist`, artist);
}

export function suggestArtist(request: ArtistSuggestionRequest) {
  return apiPost<ArtistSuggestion>(`/artist/suggest`, request);
}

export function crawlArtist(query: string) {
  return apiPost<ArtistCrawlResult>(
    `/artist/crawl?query=${encodeURIComponent(query)}`,
    {},
  );
}
