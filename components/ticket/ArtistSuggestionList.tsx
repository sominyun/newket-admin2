import {
  Alert,
  Badge,
  Button,
  Label,
  Spinner,
  TextInput,
} from "flowbite-react";
import { useEffect, useState } from "react";
import { ArtistProfilePicker } from "../common/ArtistProfilePicker";
import { ArtistThumbnail } from "../common/ArtistThumbnail";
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

function SuggestionBadge({ suggestion }: { suggestion: ArtistSuggestion }) {
  if (suggestion.candidates.length > 0) {
    return <Badge color="info">등록된 이름 있음</Badge>;
  }
  if (suggestion.crawled.length === 0) {
    return <Badge color="failure">프로필 없음</Badge>;
  }
  return null;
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
      onResolve(created);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "아티스트 추가에 실패했습니다.",
      );
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {!registered && (
          <ArtistThumbnail src={imageUrl} alt={name} className="h-14 w-14" />
        )}
        <div className="min-w-[120px] flex-1 space-y-1 text-sm text-gray-900">
          <p>
            <strong>{artist.name}</strong>
            {!registered && ` ${subName} ${nickname}`}
            {artist.role && ` · ${artist.role}`}
          </p>
          <div className="flex">
            <SuggestionBadge suggestion={suggestion} />
          </div>
        </div>
        <Button type="button" size="xs" color="light" onClick={onRemove}>
          제외
        </Button>
      </div>

      {registered && (
        <div className="space-y-2 rounded-lg bg-blue-50 p-3">
          <p className="text-sm font-medium text-blue-900">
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
                color="blue"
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
          목록에 없음 · 새로 추가하기
        </Button>
      )}

      {adding && (
        <>
          {registered && (
            <div className="flex items-center gap-3 border-t border-gray-200 pt-3">
              <ArtistThumbnail
                src={imageUrl}
                alt={name}
                className="h-14 w-14"
              />
              <p className="text-sm text-gray-900">
                <strong>{name}</strong> {subName} {nickname}
              </p>
            </div>
          )}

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

          <div className="grid grid-cols-2 gap-2">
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
              className="text-sm text-blue-600 hover:underline"
              href={`https://search.naver.com/search.naver?query=${encodeURIComponent(query)}`}
              target="_blank"
              rel="noreferrer"
            >
              네이버에서 확인
            </a>
            <Button
              type="button"
              size="xs"
              color="blue"
              disabled={saving || !name.trim()}
              onClick={handleCreate}
            >
              {saving ? "추가 중..." : "새 아티스트로 추가"}
            </Button>
          </div>
        </>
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
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-900">
          확인이 필요한 아티스트 {artists.length}명
        </p>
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
        <div
          key={artist.key}
          className="rounded-lg border border-gray-200 px-4 py-3"
        >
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
                <strong>{artist.name}</strong>
                {artist.role && ` · ${artist.role}`}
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
