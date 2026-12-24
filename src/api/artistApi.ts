import { apiGet, apiPost, apiPut } from "./client.ts";
import type {
  ArtistCrawlDto,
  ArtistSuggestion,
  ArtistSuggestionRequest,
  ArtistTableDto,
  ArtistVerification,
  ArtistVerificationRequest,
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

export function verifyArtists(request: ArtistVerificationRequest) {
  return apiPost<(ArtistVerification | null)[]>(`/artist/verify`, request);
}

export function crawlArtist(query: string) {
  return apiPost<ArtistCrawlDto>(
    `/artist/crawl?query=${encodeURIComponent(query)}`,
    {},
  );
}
