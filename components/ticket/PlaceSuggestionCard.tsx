import { Alert, Button, Label, Spinner, TextInput } from "flowbite-react";
import { useCallback, useEffect, useState } from "react";
import { createPlace, suggestPlace } from "../../src/api/placeApi";
import type { PlaceSuggestion, PlaceTableDto } from "../../src/api/types";

export function PlaceSuggestionCard({
  name,
  onResolve,
  onDismiss,
}: {
  name: string;
  onResolve: (place: PlaceTableDto) => void;
  onDismiss: () => void;
}) {
  const [query, setQuery] = useState(name);
  const [placeName, setPlaceName] = useState(name);
  const [url, setUrl] = useState("");
  const [suggestion, setSuggestion] = useState<PlaceSuggestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (text: string) => {
    setLoading(true);
    setError(null);

    try {
      const found = await suggestPlace(text);
      setSuggestion(found);
      setUrl(found.crawled[0]?.url ?? "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "장소 정보를 찾지 못했습니다.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void search(name);
  }, [name, search]);

  const handleCreate = async () => {
    setSaving(true);
    setError(null);

    try {
      onResolve(
        await createPlace({
          id: 0,
          placeName: placeName.trim(),
          url: url.trim(),
        }),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "장소 추가에 실패했습니다.",
      );
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-amber-300 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-gray-900">
          <strong>{name}</strong>은(는) 등록되지 않은 장소입니다.
        </p>
        <Button type="button" size="xs" color="light" onClick={onDismiss}>
          닫기
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Spinner size="sm" />
          네이버 지도에서 찾는 중...
        </div>
      ) : (
        <>
          {suggestion && suggestion.candidates.length > 0 && (
            <div className="space-y-2 rounded-lg bg-blue-50 p-3">
              <p className="text-sm font-medium text-blue-900">
                이미 등록된 장소인지 확인해주세요.
              </p>
              {suggestion.candidates.map((candidate) => (
                <div key={candidate.id} className="flex items-center gap-2">
                  <a
                    className="flex-1 text-sm text-gray-900 hover:underline"
                    href={candidate.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {candidate.placeName}
                  </a>
                  <Button
                    type="button"
                    size="xs"
                    color="blue"
                    onClick={() => onResolve(candidate)}
                  >
                    이 장소로 연결
                  </Button>
                </div>
              ))}
            </div>
          )}

          {suggestion && suggestion.crawled.length === 0 && (
            <Alert color="warning">
              네이버 지도에서 찾지 못했습니다. 검색어를 바꾸거나 지도 링크를
              직접 입력해주세요.
            </Alert>
          )}

          {suggestion?.crawled.map((place) => (
            <div key={place.url} className="flex items-start gap-2 text-sm">
              <input
                type="radio"
                id={place.url}
                name="crawledPlace"
                className="mt-1"
                checked={url === place.url}
                onChange={() => setUrl(place.url)}
              />
              <label htmlFor={place.url} className="flex-1 text-gray-900">
                <strong>{place.name}</strong>{" "}
                <span className="text-gray-500">{place.category}</span>
                <br />
                {place.address}
              </label>
              <a
                className="text-blue-600 hover:underline"
                href={place.url}
                target="_blank"
                rel="noreferrer"
              >
                지도 확인
              </a>
            </div>
          ))}

          <div className="flex items-center gap-2">
            <TextInput
              className="flex-1"
              sizing="sm"
              aria-label="장소 검색어"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  if (query.trim()) void search(query.trim());
                }
              }}
            />
            <Button
              type="button"
              size="xs"
              color="light"
              disabled={!query.trim()}
              onClick={() => void search(query.trim())}
            >
              다시 검색
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="newPlaceName">저장할 장소명</Label>
              <TextInput
                id="newPlaceName"
                sizing="sm"
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="newPlaceUrl">네이버 지도 URL</Label>
              <TextInput
                id="newPlaceUrl"
                sizing="sm"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>

          <Button
            type="button"
            size="xs"
            color="blue"
            disabled={saving || !placeName.trim() || !url.trim()}
            onClick={handleCreate}
          >
            {saving ? "추가 중..." : "새 장소로 추가"}
          </Button>
        </>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
