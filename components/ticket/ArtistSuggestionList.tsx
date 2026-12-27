import { Alert, Button, Label, Spinner, TextInput } from "flowbite-react";
import { useEffect, useRef, useState } from "react";
import { ArtistProfilePicker } from "../common/ArtistProfilePicker";
import { ArtistThumbnail } from "../common/ArtistThumbnail";
import { HelpTip } from "../common/HelpTip";
import { createArtist, suggestArtist } from "../../src/api/artistApi";
import type {
  ArtistSuggestion,
  ArtistTableDto,
  Genre,
  UnmatchedArtist,
} from "../../src/api/types";

export interface PendingArtist extends UnmatchedArtist {
  key: string;
  query?: string;
  suggestion?: ArtistSuggestion;
  error?: string;
}

function ArtistSuggestionForm({
  artist,
  suggestion,
  onResolve,
  onSearch,
  onRemove,
}: {
  artist: PendingArtist;
  suggestion: ArtistSuggestion;
  onResolve: (resolved: ArtistTableDto) => void;
  onSearch: (query: string) => void;
  onRemove: () => void;
}) {
  const { candidates, crawled } = suggestion;
  const profile = crawled[0];
  const [pickedIndex, setPickedIndex] = useState(0);
  const registered = candidates.length > 0;
  const [adding, setAdding] = useState(!registered || Boolean(artist.query));
  const [name, setName] = useState(profile?.name ?? artist.name);
  const [subName, setSubName] = useState(profile?.subName ?? "");
  const [nickname, setNickname] = useState(profile?.nickname ?? "");
  const [imageUrl, setImageUrl] = useState(profile?.imageUrl ?? "");
  const [query, setQuery] = useState(artist.query ?? artist.name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const pickProfile = (index: number) => {
    setPickedIndex(index);
    setName(crawled[index].name);
    setSubName(crawled[index].subName);
    setNickname(crawled[index].nickname);
    setImageUrl(crawled[index].imageUrl);
  };

  const handleCreate = async () => {
    setSaving(true);
    setError(null);

    try {
      const created = await createArtist({
        artistId: 0,
        name: name.trim(),
        subName: subName.trim() || null,
        nickname: nickname.trim() || null,
        imageUrl: imageUrl.trim() || null,
      });
      if (mountedRef.current) onResolve(created);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "아티스트 추가에 실패했습니다.",
      );
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <p className="flex-1 text-sm text-gray-900">
          <strong>{artist.name}</strong> {artist.role}
        </p>
        <Button type="button" size="xs" color="light" onClick={onRemove}>
          제외
        </Button>
      </div>

      {registered && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-900">
            이미 등록된 아티스트인지 확인해주세요.
          </p>
          {candidates.map((candidate) => (
            <div key={candidate.artistId} className="flex items-center gap-3">
              <ArtistThumbnail
                src={candidate.imageUrl}
                alt={candidate.name}
                className="h-14 w-14"
              />
              <p className="flex-1 text-sm text-gray-900">
                <strong>{candidate.name}</strong> {candidate.subName}{" "}
                {candidate.nickname}
              </p>
              <Button
                type="button"
                size="xs"
                outline
                onClick={() => onResolve(candidate)}
              >
                이 아티스트로 연결
              </Button>
            </div>
          ))}
        </div>
      )}

      {!adding && (
        <Button
          type="button"
          size="xs"
          color="light"
          onClick={() => setAdding(true)}
        >
          새 아티스트 정보 입력
        </Button>
      )}

      {adding && (
        <div
          className={`space-y-4 ${registered ? "border-t border-gray-200 pt-4" : ""}`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <TextInput
              className="min-w-[160px] flex-1"
              sizing="sm"
              aria-label="프로필 검색어"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  if (query.trim()) onSearch(query.trim());
                }
              }}
            />
            <Button
              type="button"
              size="xs"
              color="light"
              disabled={!query.trim()}
              onClick={() => onSearch(query.trim())}
            >
              다시 검색
            </Button>
            <a
              className="text-primary-600 text-sm hover:underline"
              href={`https://search.naver.com/search.naver?query=${encodeURIComponent(query)}`}
              target="_blank"
              rel="noreferrer"
            >
              네이버에서 확인
            </a>
          </div>

          {crawled.length > 1 && (
            <div className="space-y-1">
              <p className="text-xs text-gray-500">
                같은 이름 {crawled.length}명 중 출연자를 선택하세요.
              </p>
              <ArtistProfilePicker
                profiles={crawled}
                selectedIndex={pickedIndex}
                onSelect={pickProfile}
              />
            </div>
          )}

          {crawled.length === 0 && (
            <Alert color="warning">
              검색된 프로필이 없습니다. 검색어를 바꾸거나 직접 입력해주세요.
            </Alert>
          )}

          <div className="flex items-start gap-3">
            <ArtistThumbnail src={imageUrl} alt={name} className="h-14 w-14" />
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
              <div>
                <Label htmlFor={`${artist.key}-name`}>아티스트명</Label>
                <TextInput
                  id={`${artist.key}-name`}
                  sizing="sm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor={`${artist.key}-subName`}>서브네임</Label>
                <TextInput
                  id={`${artist.key}-subName`}
                  sizing="sm"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor={`${artist.key}-nickname`}>닉네임</Label>
                <TextInput
                  id={`${artist.key}-nickname`}
                  sizing="sm"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor={`${artist.key}-imageUrl`}>이미지 URL</Label>
                <TextInput
                  id={`${artist.key}-imageUrl`}
                  sizing="sm"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>
            </div>
          </div>

          <Button
            type="button"
            size="xs"
            outline
            disabled={saving || !name.trim()}
            onClick={handleCreate}
          >
            {saving ? "추가 중..." : "새 아티스트로 추가"}
          </Button>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function ArtistSuggestionList({
  artists,
  genre,
  onChange,
  onResolve,
}: {
  artists: PendingArtist[];
  genre: Genre;
  onChange: (update: (prev: PendingArtist[]) => PendingArtist[]) => void;
  onResolve: (resolved: ArtistTableDto, artist: UnmatchedArtist) => void;
}) {
  const next = artists.find((artist) => !artist.suggestion && !artist.error);
  const nextKey = next?.key;

  const updateArtist = (key: string, changes: Partial<PendingArtist>) =>
    onChange((prev) =>
      prev.map((artist) =>
        artist.key === key ? { ...artist, ...changes } : artist,
      ),
    );

  const removeArtist = (key: string) =>
    onChange((prev) => prev.filter((artist) => artist.key !== key));

  useEffect(() => {
    if (!next) return;

    let cancelled = false;

    suggestArtist({ genre, name: next.name, query: next.query })
      .then((suggestion) => {
        if (!cancelled) updateArtist(next.key, { suggestion });
      })
      .catch((err) => {
        if (!cancelled) {
          updateArtist(next.key, {
            error:
              err instanceof Error
                ? err.message
                : "아티스트 정보를 찾지 못했습니다.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextKey]);

  if (artists.length === 0) return null;

  return (
    <div className="divide-y divide-gray-200 border-t border-gray-200 pt-4">
      <div className="flex items-center justify-between pb-4">
        <div className="flex items-center gap-1">
          <p className="text-sm font-semibold text-gray-900">
            확인이 필요한 아티스트 {artists.length}명
          </p>
          <HelpTip
            guide="artist-check"
            text="DB에 없거나 이름이 같은 사람이 여럿이라 자동으로 넣지 않았습니다. 등록된 아티스트가 보이면 연결하고, 없으면 새로 추가하세요. 남은 사람이 없어야 저장됩니다."
          />
        </div>
        <Button
          type="button"
          size="xs"
          color="light"
          onClick={() => onChange(() => [])}
        >
          모두 제외
        </Button>
      </div>

      {artists.map((artist) => (
        <div key={artist.key} className="py-4 last:pb-0">
          {artist.suggestion ? (
            <ArtistSuggestionForm
              artist={artist}
              suggestion={artist.suggestion}
              onResolve={(resolved) => {
                onResolve(resolved, artist);
                removeArtist(artist.key);
              }}
              onSearch={(query) =>
                updateArtist(artist.key, {
                  query,
                  suggestion: undefined,
                })
              }
              onRemove={() => removeArtist(artist.key)}
            />
          ) : (
            <div className="flex items-center gap-2 text-sm">
              <p className="flex-1 text-gray-900">
                <strong>{artist.name}</strong> {artist.role}
              </p>
              {artist.error ? (
                <>
                  <p className="text-red-600">{artist.error}</p>
                  <Button
                    type="button"
                    size="xs"
                    color="light"
                    onClick={() =>
                      updateArtist(artist.key, { error: undefined })
                    }
                  >
                    다시 시도
                  </Button>
                </>
              ) : (
                <span className="flex items-center gap-2 text-gray-500">
                  {artist.key === nextKey && <Spinner size="sm" />}
                  {artist.key === nextKey ? "프로필을 찾는 중..." : "대기 중"}
                </span>
              )}
              <Button
                type="button"
                size="xs"
                color="light"
                onClick={() => removeArtist(artist.key)}
              >
                제외
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
