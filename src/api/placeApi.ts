import { apiGet, apiPost, apiPut } from "./client.ts";
import type { PlaceSuggestion, PlaceTableDto } from "./types.ts";

export function getAllPlaces() {
  return apiGet<PlaceTableDto[]>(`/place`);
}

export function savePlaces(places: PlaceTableDto[]) {
  return apiPut<void>(`/place`, places);
}

export function createPlace(place: PlaceTableDto) {
  return apiPost<PlaceTableDto>(`/place`, place);
}

export function suggestPlace(text: string) {
  return apiPost<PlaceSuggestion>(`/place/suggest`, { text });
}
