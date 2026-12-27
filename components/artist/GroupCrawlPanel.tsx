import { useState } from "react";
import { Badge, Button } from "flowbite-react";

import { ArtistProfilePicker } from "../common/ArtistProfilePicker.tsx";
import { ArtistThumbnail } from "../common/ArtistThumbnail.tsx";
import { HelpTip } from "../common/HelpTip.tsx";
import { Panel } from "../common/Panel.tsx";
import { ToggleButton } from "../common/ToggleButton.tsx";
import { createGroup } from "../../src/api/groupApi.ts";
import type {
  ArtistTableDto,
  CrawledGroup,
  CrawledGroupArtist,
} from "../../src/api/types.ts";

type Choice = ArtistTableDto | "excluded" | null;

function getDefaultChoice({
  crawled,
  matched,
  candidates,
}: CrawledGroupArtist) {
  return matched ?? (candidates.length === 0 ? crawled : null);
}

function ChoiceBadge({ choice }: { choice: Choice }) {
  if (choice === null) return <Badge color="warning">확인 필요</Badge>;
  if (choice === "excluded") return <Badge color="gray">제외</Badge>;
  if (choice.artistId === 0) return <Badge color="info">새로 추가</Badge>;
  return <Badge color="gray">등록됨 (ID {choice.artistId})</Badge>;
}

function GroupArtistCard({
  artist,
  choice,
  onChange,
  isGroup = false,
}: {
  artist: CrawledGroupArtist;
  choice: Choice;
  onChange: (choice: Choice) => void;
  isGroup?: boolean;
}) {
  const { crawled, candidates } = artist;
  const shown = artist.matched ?? crawled;
  const excluded = choice === "excluded";

  return (
    <li className="space-y-2">
      <div
        className={`flex items-center gap-3 ${excluded ? "opacity-50" : ""}`}
      >
        <ArtistThumbnail
          src={shown.imageUrl}
          alt={shown.name}
          className="h-14 w-14"
        />
        <div className="min-w-0 flex-1 space-y-1 text-sm text-gray-900">
          <p className="truncate">
            <strong>{shown.name}</strong> {shown.subName}
          </p>
          <div className="flex gap-1">
            {isGroup && <Badge color="gray">그룹</Badge>}
            <ChoiceBadge choice={choice} />
          </div>
        </div>
        {!isGroup && (
          <Button
            size="xs"
            color="light"
            onClick={() =>
              onChange(excluded ? getDefaultChoice(artist) : "excluded")
            }
          >
            {excluded ? "되돌리기" : "제외"}
          </Button>
        )}
      </div>

      {candidates.length > 0 && !excluded && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500">
            같은 이름이 이미 등록되어 있습니다. 같은 {isGroup ? "그룹" : "사람"}
            이면 사진을 누르고, 아니면 새로 추가하세요.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <ArtistProfilePicker
              profiles={candidates.map((candidate) => ({
                ...candidate,
                nickname: [candidate.subName, candidate.nickname]
                  .filter(Boolean)
                  .join(" "),
              }))}
              selectedIndex={candidates.findIndex(
                (candidate) => candidate === choice,
              )}
              onSelect={(index) => onChange(candidates[index])}
            />
            <ToggleButton
              size="xs"
              selected={choice === crawled}
              onClick={() => onChange(crawled)}
            >
              새 아티스트로 추가
            </ToggleButton>
          </div>
        </div>
      )}
    </li>
  );
}

export function GroupCrawlPanel({
  group,
  hasOtherProfiles,
  saving,
  setSaving,
  onSaved,
  onSkipMembers,
  onClose,
}: {
  group: CrawledGroup;
  hasOtherProfiles: boolean;
  saving: boolean;
  setSaving: (saving: boolean) => void;
  onSaved: (artists: ArtistTableDto[], message: string) => void;
  onSkipMembers: () => void;
  onClose: () => void;
}) {
  const artists = [
    group.artist,
    ...group.members.filter(({ candidates }) => candidates.length > 0),
    ...group.members.filter(({ candidates }) => candidates.length === 0),
  ];
  const [choices, setChoices] = useState<Choice[]>(() =>
    artists.map(getDefaultChoice),
  );
  const [error, setError] = useState<string | null>(null);

  const name = group.artist.crawled.name;
  const uncheckedCount = choices.filter((choice) => choice === null).length;
  const isNewGroup = choices[0] === group.artist.crawled;

  const handleSave = async () => {
    const [groupArtist, ...members] = choices.filter(
      (choice) => choice !== null && choice !== "excluded",
    );
    const createdCount = [groupArtist, ...members].filter(
      ({ artistId }) => artistId === 0,
    ).length;

    setSaving(true);
    setError(null);

    try {
      const { artists: saved, connectedCount } = await createGroup({
        group: groupArtist,
        members,
      });
      onSaved(
        saved,
        createdCount + connectedCount === 0
          ? `${name}: 이미 모두 등록되고 연결되어 있어 바뀐 내용이 없습니다.`
          : `${name}: 아티스트 ${createdCount}건을 새로 추가하고 멤버 ${connectedCount}명을 그룹에 연결했습니다.`,
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "그룹 저장에 실패했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel
      title={`${name} 그룹과 멤버 ${group.members.length}명을 찾았습니다.`}
      help={
        <HelpTip
          guide="db-group-crawl"
          text="저장하면 그룹과 멤버가 아티스트 목록에 추가되고 그룹-멤버 표에도 연결됩니다. 이미 등록된 멤버는 새로 만들지 않고 연결만 합니다."
        />
      }
      onClose={onClose}
    >
      <ul className="grid max-h-[45vh] items-start gap-x-8 gap-y-4 overflow-y-auto md:grid-cols-2 xl:grid-cols-3">
        {artists.map((artist, index) => (
          <GroupArtistCard
            key={index}
            artist={artist}
            choice={choices[index]}
            onChange={(choice) =>
              setChoices((prev) =>
                prev.map((prevChoice, prevIndex) =>
                  prevIndex === index ? choice : prevChoice,
                ),
              )
            }
            isGroup={index === 0}
          />
        ))}
      </ul>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="xs"
          outline
          disabled={saving || uncheckedCount > 0}
          onClick={handleSave}
        >
          {saving ? "저장 중..." : "그룹과 멤버 저장"}
        </Button>
        {(isNewGroup || hasOtherProfiles) && (
          <Button
            size="xs"
            color="light"
            disabled={saving}
            onClick={onSkipMembers}
          >
            멤버 없이 추가
          </Button>
        )}
        {uncheckedCount > 0 && (
          <p className="text-sm text-gray-500">
            확인이 필요한 {uncheckedCount}건을 골라야 저장됩니다.
          </p>
        )}
      </div>
    </Panel>
  );
}
