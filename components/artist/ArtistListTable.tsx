import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { Alert, Button, TextInput } from "flowbite-react";

import { GroupCrawlPanel } from "./GroupCrawlPanel.tsx";
import { ArtistProfilePicker } from "../common/ArtistProfilePicker.tsx";
import { ArtistThumbnail } from "../common/ArtistThumbnail.tsx";
import { HelpTip } from "../common/HelpTip.tsx";
import { Panel } from "../common/Panel.tsx";
import {
  createPlaceholderRenderer,
  EditableGridTable,
} from "../common/EditableGridTable.tsx";
import {
  crawlArtist,
  getAllArtists,
  saveArtists,
} from "../../src/api/artistApi.ts";
import type {
  ArtistCrawlDto,
  ArtistTableDto,
  CrawledGroup,
  EditableArtistRow,
} from "../../src/api/types.ts";

function toArtistTableDto(row: EditableArtistRow): ArtistTableDto {
  return {
    artistId: row.artistId ?? 0,
    name: row.name,
    subName: row.subName || null,
    nickname: row.nickname || null,
    imageUrl: row.imageUrl || null,
  };
}

function toEditableArtistRow(row: ArtistTableDto): EditableArtistRow {
  return {
    artistId: row.artistId,
    name: row.name,
    subName: row.subName ?? "",
    nickname: row.nickname ?? "",
    imageUrl: row.imageUrl ?? "",
  };
}

export function ArtistListTable() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [crawling, setCrawling] = useState(false);
  const [crawlQuery, setCrawlQuery] = useState("");
  const [profiles, setProfiles] = useState<ArtistCrawlDto[]>([]);
  const [group, setGroup] = useState<CrawledGroup | null>(null);
  const [groupMessage, setGroupMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [artists, setArtists] = useState<EditableArtistRow[]>([]);

  const columns = useMemo<ColDef<EditableArtistRow>[]>(
    () => [
      {
        field: "artistId",
        headerName: "ID",
        width: 100,
        flex: 0,
        cellRenderer: createPlaceholderRenderer("id"),
      },
      {
        colId: "thumbnail",
        field: "imageUrl",
        headerName: "이미지",
        editable: false,
        width: 70,
        minWidth: 70,
        flex: 0,
        cellStyle: { display: "flex", alignItems: "center" },
        cellRenderer: ({ value, data }: ICellRendererParams<EditableArtistRow>) => (
          <ArtistThumbnail src={value} alt={data?.name ?? ""} />
        ),
      },
      {
        field: "name",
        headerName: "아티스트명",
        cellRenderer: createPlaceholderRenderer("아티스트명"),
      },
      {
        field: "subName",
        headerName: "서브네임",
        cellRenderer: createPlaceholderRenderer("서브네임"),
      },
      {
        field: "nickname",
        headerName: "닉네임",
        cellRenderer: createPlaceholderRenderer("닉네임"),
      },
      {
        field: "imageUrl",
        headerName: "이미지 URL",
        minWidth: 520,
        flex: 0,
        cellRenderer: createPlaceholderRenderer("이미지 URL"),
      },
    ],
    [],
  );

  const loadArtists = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getAllArtists();
      setArtists(response.map(toEditableArtistRow));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "아티스트 목록 조회 실패",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArtists();
  }, [loadArtists]);

  const addProfile = ({ name, subName, nickname, imageUrl }: ArtistCrawlDto) => {
    setArtists((prev) => [
      { artistId: null, name, subName, nickname, imageUrl },
      ...prev,
    ]);
    setProfiles([]);
    setGroup(null);
    setCrawlQuery("");
  };

  const handleGroupSaved = (saved: ArtistTableDto[], message: string) => {
    setArtists((prev) => {
      const ids = new Set(prev.map((row) => row.artistId));

      return [
        ...saved
          .filter((artist) => !ids.has(artist.artistId))
          .map(toEditableArtistRow),
        ...prev,
      ];
    });
    setGroup(null);
    setProfiles([]);
    setCrawlQuery("");
    setGroupMessage(message);
  };

  const handleCrawl = async () => {
    const query = crawlQuery.trim();

    if (!query) {
      setError("크롤링할 아티스트명을 입력하세요.");
      return;
    }

    setCrawling(true);
    setError(null);
    setProfiles([]);
    setGroup(null);
    setGroupMessage(null);

    try {
      const { profiles: crawled, group: crawledGroup } =
        await crawlArtist(query);

      setGroup(crawledGroup);

      if (crawled.length === 0) {
        setError(`"${query}" 로 검색된 아티스트가 없습니다.`);
      } else if (crawled.length === 1 && !crawledGroup) {
        addProfile(crawled[0]);
      } else {
        setProfiles(crawled);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "아티스트 크롤링에 실패했습니다.",
      );
    } finally {
      setCrawling(false);
    }
  };

  const handleSave = async (rows: EditableArtistRow[]) => {
    setSaving(true);
    setError(null);

    try {
      await saveArtists(rows.map(toArtistTableDto));
      await loadArtists();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "아티스트 저장에 실패했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {groupMessage && (
        <Alert color="success" onDismiss={() => setGroupMessage(null)}>
          {groupMessage}
        </Alert>
      )}
      <EditableGridTable
        addButtonLabel="아티스트 추가"
        rowData={artists}
        onRowDataChange={setArtists}
        columns={columns}
        createEmptyRow={() => ({
          artistId: null,
          name: "",
          subName: "",
          nickname: "",
          imageUrl: "",
        })}
        onSave={handleSave}
        loading={loading}
        saving={saving}
        error={error}
        onDismissError={() => setError(null)}
        toolbarExtra={
          <>
            <form
              className="flex items-center gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                void handleCrawl();
              }}
            >
              <TextInput
                className="flex-1"
                aria-label="크롤링할 아티스트명"
                placeholder="추가할 아티스트명을 입력하세요"
                value={crawlQuery}
                onChange={(e) => setCrawlQuery(e.currentTarget.value)}
                disabled={crawling || saving}
              />
              <Button
                type="submit"
                color="light"
                disabled={crawling || saving}
              >
                {crawling ? "크롤링 중..." : "크롤링으로 가져오기"}
              </Button>
              <HelpTip
                guide="db-artist-crawl"
                text="네이버 인물 정보에서 이름, 서브네임, 직업, 사진을 가져옵니다. 저장을 눌러야 DB에 들어갑니다. 그룹 이름을 넣으면 멤버까지 한 번에 추가할 수 있습니다."
              />
            </form>
            {group && (
              <GroupCrawlPanel
                group={group}
                hasOtherProfiles={profiles.length > 1}
                saving={saving}
                setSaving={setSaving}
                onSaved={handleGroupSaved}
                onSkipMembers={() =>
                  profiles.length === 1
                    ? addProfile(profiles[0])
                    : setGroup(null)
                }
                onClose={() => {
                  setGroup(null);
                  setProfiles([]);
                }}
              />
            )}
            {!group && profiles.length > 0 && (
              <Panel
                title={`같은 이름으로 ${profiles.length}명이 검색됐습니다. 추가할 아티스트를 선택하세요.`}
                onClose={() => setProfiles([])}
              >
                <ArtistProfilePicker
                  profiles={profiles}
                  onSelect={(index) => addProfile(profiles[index])}
                />
              </Panel>
            )}
          </>
        }
      />
    </>
  );
}
