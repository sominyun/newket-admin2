import {
  Alert,
  Button,
  Label,
  Select,
  Spinner,
  Textarea,
  TextInput,
} from "flowbite-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { HiMinus, HiPlus } from "react-icons/hi";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ArtistThumbnail } from "../components/common/ArtistThumbnail";
import { HelpTip } from "../components/common/HelpTip";
import { AdminNavbar } from "../components/layout/AdminNavbar";
import {
  ArtistSuggestionList,
  type PendingArtist,
} from "../components/ticket/ArtistSuggestionList";
import { EventTimeFiller } from "../components/ticket/EventTimeFiller";
import { MergedChangeAlert } from "../components/ticket/MergedChangeAlert";
import { PlaceSuggestionCard } from "../components/ticket/PlaceSuggestionCard";
import {
  SameTicketCard,
  type SameTicket,
} from "../components/ticket/SameTicketCard";
import { TicketChangeModal } from "../components/ticket/TicketChangeModal";
import {
  createMusicalTicket,
  createTicket,
  fetchTicketFromUrl,
  findSameTickets,
  getMusicalTicket,
  getTicket,
  searchArtists,
  searchPlaces,
  updateMusicalTicket,
  updateTicket,
} from "../src/api/ticketApi";
import {
  Artist,
  ArtistTableDto,
  ChangeNotification,
  CreateMusicalRequest,
  CreateTicketRequest,
  Genre,
  GENRE_LABELS,
  PlaceTableDto,
  Price,
  PROVIDER_LABELS,
  TicketEventSchedule,
  TicketProvider,
  TicketSaleSchedule,
  TicketSaleUrl,
  UnmatchedArtist,
} from "../src/api/types";
import {
  ARTIST_SEND_HOUR,
  findTicketChanges,
  formatSendTime,
  hasTicketChanges,
  mergeCrawledTicket,
  nextSendTime,
  SALE_SEND_HOUR,
} from "../src/utils/ticketChanges";

interface CrawledNotice {
  form: CreateTicketRequest;
  pendingArtists: PendingArtist[];
}

const ADDITIONAL_INFO_SECTIONS = [
  "아티스트",
  "공연 일시",
  "예매 일정",
  "티켓 가격",
  "장소",
];

const additionalInfoPlaceholder = (isMusical: boolean) =>
  `예시)
[아티스트]
${isMusical ? "홍길동 - 로미오" : "홍길동, 김철수"}
[공연 일시]
${isMusical ? "화·목 19:30 / 토·일 14:00, 18:30" : "1월 9일 18시, 1월 10일 17시"}
[예매 일정]
선예매 12/27 14시, 일반예매 12/28 14시
[티켓 가격]
VIP석 165,000원
[장소]
한전아트센터`;

const emptyArtist = (isMusical: boolean): Artist =>
  isMusical ? { artistId: 0, name: "", role: "" } : { artistId: 0, name: "" };

const toPendingArtist = (artist: UnmatchedArtist): PendingArtist => ({
  ...artist,
  key: crypto.randomUUID(),
});

const emptyEventSchedule = (): TicketEventSchedule => ({
  day: "",
  time: "",
});

const emptySaleSchedule = (): TicketSaleSchedule => ({
  day: "",
  time: "",
  type: "",
});

const emptySaleUrl = (): TicketSaleUrl => ({
  ticketProvider: "INTERPARK",
  url: "",
  isDirectUrl: false,
  ticketSaleSchedules: [emptySaleSchedule()],
});

const emptyPrice = (): Price => ({
  type: "",
  price: "",
});

const emptyForm = (genre: Genre, forCreate = false): CreateTicketRequest => ({
  genre,
  artists: forCreate ? [] : [emptyArtist(genre === "MUSICAL")],
  place: "",
  title: "",
  imageUrl: "",
  ticketEventSchedule: [emptyEventSchedule()],
  ticketSaleUrls: [emptySaleUrl()],
  lineupImage: "",
  price: [emptyPrice()],
});

function normalizeTime(time: string): string {
  if (!time) return "";
  return time.length >= 5 ? time.slice(0, 5) : time;
}

function mapFetchedTicket(
  data: CreateTicketRequest | CreateMusicalRequest,
  genre: Genre,
  isMusical: boolean,
): CreateTicketRequest {
  return {
    ...data,
    genre: data.genre ?? genre,
    place: data.place ?? null,
    lineupImage: data.lineupImage ?? "",
    artists: data.artists.map((artist) =>
      isMusical
        ? {
            artistId: artist.artistId,
            name: artist.name,
            imageUrl: artist.imageUrl,
            role: artist.role ?? "",
            order: artist.order,
          }
        : {
            artistId: artist.artistId,
            name: artist.name,
            imageUrl: artist.imageUrl,
            order: artist.order,
          },
    ),
    ticketEventSchedule: data.ticketEventSchedule.map((schedule) => ({
      day: schedule.day,
      time: normalizeTime(schedule.time),
    })),
    ticketSaleUrls: data.ticketSaleUrls.map((saleUrl) => ({
      ...saleUrl,
      ticketSaleSchedules: saleUrl.ticketSaleSchedules.map((schedule) => ({
        ...schedule,
        day: schedule.day,
        time: normalizeTime(schedule.time),
      })),
    })),
  };
}

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

function renderBoldText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    return part;
  });
}

function stripMarkdownBold(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1");
}

function buildSubmitPayload(form: CreateTicketRequest): CreateTicketRequest {
  return {
    ...form,
    place: form.place || null,
    lineupImage: form.lineupImage || null,
    artists: form.artists.map((artist) => ({
      ...artist,
      name: stripMarkdownBold(artist.name),
    })),
  };
}

function buildMusicalSubmitPayload(
  form: CreateTicketRequest,
): CreateMusicalRequest {
  const payload = buildSubmitPayload(form);

  return {
    ...payload,
    artists: payload.artists.map((artist) => ({
      artistId: artist.artistId,
      name: artist.name,
      role: artist.role ?? "",
    })),
  };
}

function RemoveRowButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      size="xs"
      color="light"
      aria-label="삭제"
      className="w-8 px-0"
      onClick={onClick}
    >
      <HiMinus className="h-4 w-4" />
    </Button>
  );
}

function ArrayFieldHeader({
  label,
  help,
  onAdd,
}: {
  label: string;
  help?: ReactNode;
  onAdd: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1">
        <h2 className="text-lg font-semibold text-gray-900">{label}</h2>
        {help}
      </div>
      <Button size="xs" color="light" onClick={onAdd}>
        추가
      </Button>
    </div>
  );
}

function PlaceSearchField({
  value,
  suggestedQuery,
  onSelect,
  onCreate,
}: {
  value: string | null;
  suggestedQuery?: string;
  onSelect: (placeName: string) => void;
  onCreate: (placeName: string) => void;
}) {
  const [query, setQuery] = useState(value ?? "");
  const [results, setResults] = useState<PlaceTableDto[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebouncedValue(query, 300);

  useEffect(() => {
    setQuery(value ?? "");
  }, [value]);

  const runSearch = useCallback(async (searchText: string) => {
    if (!searchText.trim()) {
      setResults([]);
      return;
    }

    setSearchError(null);

    try {
      const places = await searchPlaces(searchText.trim());
      setResults(places);
    } catch (err) {
      setResults([]);
      setSearchError(
        err instanceof Error ? err.message : "장소 검색에 실패했습니다.",
      );
    }
  }, []);

  useEffect(() => {
    if (suggestedQuery) {
      setQuery(suggestedQuery);
    }
  }, [suggestedQuery]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    void runSearch(debouncedQuery);
  }, [debouncedQuery, runSearch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative space-y-1">
      <div className="flex items-center gap-1">
        <Label htmlFor="place-search">공연 장소</Label>
        <HelpTip
          guide="place-new"
          text="등록된 장소만 저장할 수 있습니다. 목록에서 고르거나 새 장소로 추가하세요."
        />
      </div>
      <TextInput
        id="place-search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onSelect(e.target.value);
          setShowResults(true);
        }}
        onFocus={() => {
          if (results.length > 0) {
            setShowResults(true);
          }
        }}
        placeholder="장소명을 입력하세요"
        autoComplete="off"
      />

      {searchError && <p className="text-sm text-red-600">{searchError}</p>}

      {showResults && debouncedQuery.trim() && (
        <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg bg-white shadow-lg">
          {results.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                onClick={() => {
                  setQuery(place.placeName);
                  onSelect(place.placeName);
                  setResults([]);
                  setShowResults(false);
                }}
              >
                {place.placeName}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="text-primary-600 w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
              onClick={() => {
                onCreate(debouncedQuery.trim());
                setShowResults(false);
              }}
            >
              ‘{debouncedQuery.trim()}’ 새 장소로 추가
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}

function ArtistSearchField({
  artists,
  newArtists,
  isMusical,
  onAdd,
  onUpdate,
  onRemove,
  onCreate,
}: {
  artists: Artist[];
  newArtists?: Artist[];
  isMusical: boolean;
  onAdd: (artist: Artist) => void;
  onUpdate: (artist: Artist) => void;
  onRemove: (artistId: number) => void;
  onCreate: (name: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Artist[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebouncedValue(query, 300);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    const search = async () => {
      setSearchError(null);

      try {
        const foundArtists = await searchArtists(debouncedQuery.trim());
        setResults(foundArtists);
        setShowResults(true);
      } catch (err) {
        setResults([]);
        setSearchError(
          err instanceof Error ? err.message : "아티스트 검색에 실패했습니다.",
        );
      }
    };

    void search();
  }, [debouncedQuery]);

  return (
    <div className="space-y-3">
      <div ref={containerRef} className="relative">
        <TextInput
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => {
            if (results.length > 0) {
              setShowResults(true);
            }
          }}
          aria-label="아티스트 검색"
          placeholder="아티스트명을 입력하세요"
          autoComplete="off"
        />

        {searchError && (
          <p className="mt-1 text-sm text-red-600">{searchError}</p>
        )}

        {showResults && debouncedQuery.trim() && (
          <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg bg-white shadow-lg">
            {results.map((artist) => {
              const alreadyAdded = artists.some(
                (item) => item.artistId === artist.artistId,
              );

              return (
                <li key={artist.artistId}>
                  <button
                    type="button"
                    disabled={alreadyAdded}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-400"
                    onClick={() => {
                      onAdd(
                        isMusical
                          ? {
                              artistId: artist.artistId,
                              name: artist.name,
                              imageUrl: artist.imageUrl,
                              role: "",
                            }
                          : {
                              artistId: artist.artistId,
                              name: artist.name,
                              imageUrl: artist.imageUrl,
                            },
                      );
                      setResults([]);
                      setQuery("");
                      setShowResults(false);
                    }}
                  >
                    <ArtistThumbnail
                      src={artist.imageUrl}
                      alt={stripMarkdownBold(artist.name)}
                    />
                    <span>
                      {renderBoldText(artist.name)}
                      {alreadyAdded ? " (추가됨)" : ""}
                    </span>
                  </button>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                className="text-primary-600 w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                onClick={() => {
                  onCreate(debouncedQuery.trim());
                  setResults([]);
                  setQuery("");
                  setShowResults(false);
                }}
              >
                ‘{debouncedQuery.trim()}’ 새 아티스트로 추가
              </button>
            </li>
          </ul>
        )}
      </div>

      {artists.length > 0 ? (
        <div className="space-y-1">
          <div
            className={`grid gap-2 text-xs text-gray-500 ${
              isMusical
                ? "grid-cols-[minmax(48px,1fr)_minmax(100px,2fr)_minmax(64px,1.5fr)_32px]"
                : "grid-cols-[minmax(80px,1fr)_minmax(120px,2fr)_32px]"
            }`}
          >
            <span>ID</span>
            <span>이름</span>
            {isMusical && <span>역할</span>}
            <span />
          </div>

          {artists.map((artist) => (
            <div
              key={artist.artistId}
              data-new={newArtists?.includes(artist) || undefined}
              className={`grid items-center gap-2 ${
                isMusical
                  ? "grid-cols-[minmax(48px,1fr)_minmax(100px,2fr)_minmax(64px,1.5fr)_32px]"
                  : "grid-cols-[minmax(80px,1fr)_minmax(120px,2fr)_32px]"
              }`}
            >
              <TextInput value={artist.artistId} readOnly disabled />
              <div
                className={`flex min-h-[42px] items-center gap-2 rounded-lg border px-2 py-1 text-sm text-gray-900 ${
                  newArtists?.includes(artist)
                    ? "border-cyan-500 bg-cyan-50"
                    : "border-gray-300 bg-gray-50"
                }`}
              >
                <ArtistThumbnail
                  src={artist.imageUrl}
                  alt={stripMarkdownBold(artist.name)}
                />
                <span>{renderBoldText(artist.name)}</span>
              </div>
              {isMusical && (
                <TextInput
                  value={artist.role ?? ""}
                  onChange={(e) =>
                    onUpdate({ ...artist, role: e.target.value })
                  }
                  required
                />
              )}
              <RemoveRowButton onClick={() => onRemove(artist.artistId)} />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          검색을 통해 아티스트를 추가해주세요.
        </p>
      )}
    </div>
  );
}

const TicketForm: React.FC = () => {
  const navigate = useNavigate();
  const notice = useLocation().state as CrawledNotice | null;
  const { ticketId } = useParams<{ ticketId: string }>();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(ticketId);
  const genreParam = (searchParams.get("genre") as Genre) || "CONCERT";

  const [form, setForm] = useState<CreateTicketRequest>(
    emptyForm(genreParam, true),
  );
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [crawlUrl, setCrawlUrl] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [crawling, setCrawling] = useState(false);
  const [pendingArtists, setPendingArtists] = useState<PendingArtist[]>(
    notice?.pendingArtists ?? [],
  );
  const [suggestedPlaceQuery, setSuggestedPlaceQuery] = useState<string>();
  const [autoFillOpen, setAutoFillOpen] = useState(!isEdit);
  const [crawled, setCrawled] = useState(false);
  const [noticePlace, setNoticePlace] = useState<string | null>(null);
  const [pendingPlace, setPendingPlace] = useState<string | null>(null);
  const [sameTickets, setSameTickets] = useState<SameTicket[]>([]);
  const [savedTicket, setSavedTicket] = useState<CreateTicketRequest>();
  const [confirmingChanges, setConfirmingChanges] = useState(false);
  const additionalInfoRef = useRef<HTMLTextAreaElement>(null);

  const isMusical = form.genre === "MUSICAL";
  const changes = savedTicket && findTicketChanges(savedTicket, form);
  const emptyTimeCount = form.ticketEventSchedule.filter(
    ({ day, time }) => day && !time,
  ).length;
  const reviewItems = [
    pendingPlace && { label: "공연 장소", sectionId: "basic-section" },
    emptyTimeCount > 0 && {
      label: `공연 시간 ${emptyTimeCount}건`,
      sectionId: "event-section",
    },
    pendingArtists.length > 0 && {
      label: `아티스트 ${pendingArtists.length}명`,
      sectionId: "artist-section",
    },
  ].filter((item) => !!item);

  const loadTicket = useCallback(async () => {
    if (!ticketId) return;

    setLoading(true);
    setError(null);

    try {
      let ticket = await getTicket(Number(ticketId));

      if (ticket.genre === "MUSICAL") {
        ticket = await getMusicalTicket(Number(ticketId));
      }

      const loaded: CreateTicketRequest = {
        genre: ticket.genre,
        artists: ticket.artists.map((artist) =>
            ticket.genre === "MUSICAL"
                ? {
                  artistId: artist.artistId,
                  name: artist.name,
                  imageUrl: artist.imageUrl,
                  role: artist.role ?? "",
                }
                : {
                  artistId: artist.artistId,
                  name: artist.name,
                  imageUrl: artist.imageUrl,
                },
        ),
        place: ticket.place ?? "",
        title: ticket.title,
        imageUrl: ticket.imageUrl,
        ticketEventSchedule: ticket.ticketEventSchedule,
        ticketSaleUrls: ticket.ticketSaleUrls,
        lineupImage: ticket.lineupImage ?? "",
        price: ticket.price,
        isOnSale: ticket.isOnSale,
      };
      setSavedTicket(loaded);
      setForm(notice ? mergeCrawledTicket(loaded, notice.form) : loaded);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "티켓 정보를 불러오는데 실패했습니다.",
      );
    } finally {
      setLoading(false);
    }
  }, [ticketId, notice]);

  useEffect(() => {
    if (isEdit) {
      loadTicket();
    }
  }, [isEdit, loadTicket]);

  const addArtistFromSearch = (artist: Artist) => {
    setForm((prev) => {
      const existingIndex = prev.artists.findIndex(
        (item) => item.artistId === artist.artistId,
      );
      const others = prev.artists.filter((_, i) => i !== existingIndex);
      const { order } = artist;
      const index =
        order != null
          ? others.reduce(
              (last, item, i) =>
                item.order != null && item.order < order ? i + 1 : last,
              0,
            )
          : existingIndex >= 0
            ? existingIndex
            : others.length;

      return {
        ...prev,
        artists: [
          ...others.slice(0, index),
          {
            ...artist,
            role: prev.artists[existingIndex]?.role || artist.role,
          },
          ...others.slice(index),
        ],
      };
    });
  };

  const addResolvedArtist = (
    resolved: ArtistTableDto,
    { role, order }: UnmatchedArtist,
  ) => {
    const artist: Artist = {
      artistId: resolved.artistId,
      name: `**${resolved.name}** ${resolved.subName ?? ""} ${resolved.nickname ?? ""}`,
      imageUrl: resolved.imageUrl,
      order,
    };
    addArtistFromSearch(isMusical ? { ...artist, role } : artist);
  };

  const updateArtistFromSearch = (artist: Artist) => {
    setForm((prev) => ({
      ...prev,
      artists: prev.artists.map((item) =>
        item.artistId === artist.artistId ? artist : item,
      ),
    }));
  };

  const removeArtist = (artistId: number) => {
    setForm((prev) => ({
      ...prev,
      artists: prev.artists.filter((artist) => artist.artistId !== artistId),
    }));
  };

  const addAdditionalInfoSection = (section: string) => {
    setAdditionalInfo((prev) =>
      prev.trim() ? `${prev.trimEnd()}\n\n[${section}]\n` : `[${section}]\n`,
    );
    additionalInfoRef.current?.focus();
  };

  const showError = (message: string) => {
    setError(message);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCrawl = async () => {
    if (!crawlUrl.trim()) {
      return;
    }

    setCrawling(true);
    setError(null);

    try {
      const { unmatchedArtists, datesWithoutTime, noticePlace, ...fetched } =
        await fetchTicketFromUrl(
          crawlUrl.trim(),
          additionalInfo.trim(),
          form.genre,
        );
      const mapped = mapFetchedTicket(fetched, form.genre, isMusical);
      const schedules = [
        ...mapped.ticketEventSchedule,
        ...datesWithoutTime.map((day) => ({ day, time: "" })),
      ].sort((a, b) => a.day.localeCompare(b.day));
      setForm((prev) => ({
        ...mapped,
        genre: prev.genre,
        ticketEventSchedule:
          schedules.length > 0 ? schedules : [emptyEventSchedule()],
      }));
      setPendingArtists(unmatchedArtists.map(toPendingArtist));
      setNoticePlace(noticePlace);
      setPendingPlace(fetched.place ? null : noticePlace);
      setSameTickets([]);
      setCrawled(true);
      setAutoFillOpen(false);
      window.scrollTo({ top: 0 });

      if (
        !noticePlace &&
        schedules.length === 0 &&
        mapped.artists.length === 0 &&
        unmatchedArtists.length === 0
      ) {
        setError(
          "공지 내용을 분석하지 못했습니다. 잠시 후 '링크·추가 정보 수정'에서 다시 크롤링해주세요.",
        );
      }

      if (fetched.place) {
        setSuggestedPlaceQuery(fetched.place);
      }

      try {
        setSameTickets(
          await findSameTickets(mapped.title, fetched.place || noticePlace),
        );
      } catch {
        setError(
          "이미 등록된 티켓인지 확인하지 못했습니다. 티켓 목록에서 공연명을 검색해 확인해주세요.",
        );
      }
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : "예매처 정보를 불러오는데 실패했습니다.",
      );
    } finally {
      setCrawling(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.place) {
      showError("공연 장소를 검색하여 선택해주세요.");
      return;
    }

    if (form.artists.length === 0) {
      showError("아티스트를 검색하여 추가해주세요.");
      return;
    }

    if (pendingArtists.length > 0) {
      showError(
        `확인이 필요한 아티스트가 ${pendingArtists.length}명 남아 있습니다. 추가하거나 제외해주세요.`,
      );
      return;
    }

    if (savedTicket?.isOnSale && changes && hasTicketChanges(changes)) {
      setConfirmingChanges(true);
      return;
    }

    await saveTicket();
  };

  const saveTicket = async (
    notification: ChangeNotification = { sale: false, artist: false },
  ) => {
    setSubmitting(true);
    setError(null);

    try {
      if (isEdit && ticketId) {
        if (isMusical) {
          await updateMusicalTicket(
            Number(ticketId),
            buildMusicalSubmitPayload(form),
            notification,
          );
        } else {
          await updateTicket(
            Number(ticketId),
            buildSubmitPayload(form),
            notification,
          );
        }
      } else {
        if (isMusical) {
          await createMusicalTicket(buildMusicalSubmitPayload(form));
        } else {
          await createTicket(buildSubmitPayload(form));
        }
      }
      navigate("/", {
        state: {
          message: [
            isEdit ? "티켓을 수정했습니다." : "티켓을 추가했습니다.",
            notification.sale &&
              `예매 일정 알림은 ${formatSendTime(nextSendTime(SALE_SEND_HOUR))}에 발송됩니다.`,
            notification.artist &&
              `라인업 추가 알림은 ${formatSendTime(nextSendTime(ARTIST_SEND_HOUR))}에 발송됩니다.`,
          ]
            .filter(Boolean)
            .join(" "),
        },
      });
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "티켓 저장에 실패했습니다.",
      );
    } finally {
      setSubmitting(false);
      setConfirmingChanges(false);
    }
  };

  const updateEventSchedule = (
    index: number,
    field: keyof TicketEventSchedule,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      ticketEventSchedule: prev.ticketEventSchedule.map((schedule, i) =>
        i === index ? { ...schedule, [field]: value } : schedule,
      ),
    }));
  };

  const updateSaleUrl = (
    urlIndex: number,
    field: keyof Omit<TicketSaleUrl, "ticketSaleSchedules">,
    value: string | boolean,
  ) => {
    setForm((prev) => ({
      ...prev,
      ticketSaleUrls: prev.ticketSaleUrls.map((url, i) =>
        i === urlIndex ? { ...url, [field]: value } : url,
      ),
    }));
  };

  const updateSaleSchedule = (
    urlIndex: number,
    scheduleIndex: number,
    field: keyof TicketSaleSchedule,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      ticketSaleUrls: prev.ticketSaleUrls.map((url, i) =>
        i === urlIndex
          ? {
              ...url,
              ticketSaleSchedules: url.ticketSaleSchedules.map((schedule, j) =>
                j === scheduleIndex
                  ? { ...schedule, [field]: value }
                  : schedule,
              ),
            }
          : url,
      ),
    }));
  };

  const updatePrice = (index: number, field: keyof Price, value: string) => {
    setForm((prev) => ({
      ...prev,
      price: prev.price.map((p, i) =>
        i === index ? { ...p, [field]: value } : p,
      ),
    }));
  };

  const genreField = (
    <div>
      <Label htmlFor="genre">장르</Label>
      <Select
        id="genre"
        value={form.genre}
        disabled={isEdit || crawling}
        onChange={(e) => {
          const newGenre = e.target.value as Genre;
          setForm({
            ...emptyForm(newGenre, !isEdit),
            genre: newGenre,
          });
          setPendingArtists([]);
          setPendingPlace(null);
          setNoticePlace(null);
          setSameTickets([]);
          setCrawled(false);
        }}
      >
        {Object.entries(GENRE_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar />

      <main className="mx-auto max-w-6xl p-4 md:p-8">
        {error && (
          <Alert
            color="failure"
            className="mb-4"
            onDismiss={() => setError(null)}
          >
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isEdit && autoFillOpen && (
            <section className="mx-auto max-w-3xl space-y-4 rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold text-gray-900">자동 완성</h2>
              {genreField}
              <div>
                <div className="flex items-center gap-1">
                  <Label htmlFor="crawlUrl">예매처 링크</Label>
                  <HelpTip
                    guide="ticket-link"
                    text="NOL티켓, yes24, 멜론티켓, 티켓링크 주소를 넣을 수 있습니다. 예매처마다 넣어야 하는 페이지가 다릅니다. 이미 등록된 티켓이 있으면 크롤링한 뒤 알려 줍니다."
                  />
                </div>
                <TextInput
                  id="crawlUrl"
                  value={crawlUrl}
                  onChange={(e) => setCrawlUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (!crawling) void handleCrawl();
                    }
                  }}
                  placeholder="https://m.ticket.yes24.com/Notice/18925?order=2"
                  autoComplete="off"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="additionalInfo">추가 정보 (선택)</Label>
                  <HelpTip
                    guide="ticket-info"
                    text="여기에 적은 내용은 링크에서 읽은 내용보다 우선합니다. 라인업이나 선예매 일정을 그대로 붙여넣으세요."
                  />
                </div>
                <p className="text-sm text-gray-500">
                  링크에 없거나 다른 내용을 그대로 붙여넣으세요. 항목 버튼으로
                  나눠 적어도 됩니다.
                </p>
                <div className="flex flex-wrap gap-2">
                  {ADDITIONAL_INFO_SECTIONS.map((section) => (
                    <Button
                      key={section}
                      type="button"
                      size="xs"
                      color="light"
                      disabled={additionalInfo.includes(`[${section}]`)}
                      onClick={() => addAdditionalInfoSection(section)}
                    >
                      <HiPlus className="mr-1 h-3 w-3" />
                      {section}
                    </Button>
                  ))}
                </div>
                <Textarea
                  id="additionalInfo"
                  ref={additionalInfoRef}
                  rows={12}
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder={additionalInfoPlaceholder(isMusical)}
                />
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  onClick={handleCrawl}
                  disabled={crawling || !crawlUrl.trim()}
                >
                  {crawling ? "크롤링 중..." : "예매처 크롤링하기"}
                </Button>
                <Button
                  type="button"
                  color="light"
                  disabled={crawling}
                  onClick={() => setAutoFillOpen(false)}
                >
                  {crawled ? "티켓 정보로 돌아가기" : "직접 입력하기"}
                </Button>
              </div>
            </section>
          )}

          {!isEdit && !autoFillOpen && (
            <div className="flex items-center gap-3 rounded-lg bg-white px-6 py-3 shadow">
              <p className="min-w-0 flex-1 truncate text-sm text-gray-500">
                <strong className="text-gray-900">
                  {GENRE_LABELS[form.genre]}
                </strong>{" "}
                {crawled ? crawlUrl : "직접 입력"}
              </p>
              <Button
                type="button"
                size="xs"
                color="light"
                onClick={() => setAutoFillOpen(true)}
              >
                링크·추가 정보 수정
              </Button>
            </div>
          )}

          {!autoFillOpen && sameTickets.length > 0 && (
            <SameTicketCard
              tickets={sameTickets}
              onMerge={(ticketId) =>
                navigate(`/ticket/${ticketId}/edit`, {
                  state: {
                    form,
                    pendingArtists: pendingArtists.map((artist) => ({
                      ...artist,
                      order: undefined,
                    })),
                  } satisfies CrawledNotice,
                })
              }
            />
          )}

          {notice && changes && <MergedChangeAlert changes={changes} />}

          {!autoFillOpen && reviewItems.length > 0 && (
            <Alert color="warning">
              <div className="flex flex-wrap items-center gap-2">
                <strong>저장 전에 확인해주세요.</strong>
                {reviewItems.map(({ label, sectionId }) => (
                  <Button
                    key={sectionId}
                    type="button"
                    size="xs"
                    color="light"
                    onClick={() =>
                      document
                        .getElementById(sectionId)
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </Alert>
          )}

          <div
            className={
              autoFillOpen ? "hidden" : "grid grid-cols-1 gap-6 lg:grid-cols-2"
            }
          >
            <div className="space-y-6">
              <section
                id="basic-section"
                className="space-y-4 rounded-lg bg-white p-6 shadow"
              >
                <h2 className="text-lg font-semibold text-gray-900">
                  기본 정보
                </h2>
                {isEdit && genreField}

                <div>
                  <Label htmlFor="title">공연명</Label>
                  <TextInput
                    id="title"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="imageUrl">티켓 이미지 URL</Label>
                  <TextInput
                    id="imageUrl"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    required
                  />
                </div>

                <PlaceSearchField
                  value={form.place}
                  suggestedQuery={suggestedPlaceQuery}
                  onSelect={(placeName) => {
                    setForm((prev) => ({
                      ...prev,
                      place: placeName || null,
                    }));
                    setPendingPlace(null);
                  }}
                  onCreate={setPendingPlace}
                />

                {noticePlace && form.place && noticePlace !== form.place && (
                  <p className="text-sm text-gray-500">
                    공지에 적힌 장소: {noticePlace}
                  </p>
                )}

                {pendingPlace && (
                  <PlaceSuggestionCard
                    key={pendingPlace}
                    name={pendingPlace}
                    onResolve={(place) => {
                      setForm((prev) => ({ ...prev, place: place.placeName }));
                      setPendingPlace(null);
                    }}
                    onDismiss={() => setPendingPlace(null)}
                  />
                )}
              </section>

              <section
                id="sale-section"
                className="space-y-4 overflow-x-auto rounded-lg bg-white p-6 shadow"
              >
                <ArrayFieldHeader
                  label="예매 정보"
                  help={
                    <HelpTip
                      guide="ticket-sale"
                      text="이 날짜와 시간에 맞춰 앱 알림이 나갑니다. 유형은 일반예매 또는 선예매로 적고, 나중에 더 열리는 예매는 추가예매, 추가선예매, 2차 티켓오픈처럼 적어주세요."
                    />
                  }
                  onAdd={() =>
                      setForm((prev) => {
                        const first = prev.ticketSaleUrls[0];
                        const schedules = first
                            ? first.ticketSaleSchedules.map((s) => ({ ...s }))
                            : [emptySaleSchedule()];

                        return {
                          ...prev,
                          ticketSaleUrls: [
                            ...prev.ticketSaleUrls,
                            {
                              ticketProvider: "INTERPARK",
                              url: "",
                              isDirectUrl: false,
                              ticketSaleSchedules: schedules,
                            },
                          ],
                        };
                      })
                  }
                />

                {form.ticketSaleUrls.map((saleUrl, urlIndex) => (
                  <div
                    key={urlIndex}
                    data-new={
                      changes?.providers.includes(saleUrl.ticketProvider) ||
                      undefined
                    }
                    className={`space-y-4 ${urlIndex > 0 ? "border-t border-gray-200 pt-4" : ""}`}
                  >
                    <div className="flex flex-wrap gap-3">
                      <div className="min-w-[140px] flex-1">
                        <Label>예매처</Label>
                        <Select
                          id="ticketProvider"
                          color={
                            changes?.providers.includes(saleUrl.ticketProvider)
                              ? "info"
                              : "gray"
                          }
                          value={saleUrl.ticketProvider}
                          onChange={(e) => {
                            const newProvider = e.target
                              .value as TicketProvider;
                            setForm((prev) => ({
                              ...prev,
                              ticketSaleUrls: prev.ticketSaleUrls.map(
                                (url, i) =>
                                  i === urlIndex
                                    ? {
                                        ...url,
                                        ticketProvider: newProvider,
                                      }
                                    : url,
                              ),
                            }));
                          }}
                        >
                          {Object.entries(PROVIDER_LABELS).map(
                            ([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ),
                          )}
                        </Select>
                      </div>
                      <div className="min-w-[200px] flex-[2]">
                        <Label>URL</Label>
                        <TextInput
                          value={saleUrl.url}
                          onChange={(e) =>
                            updateSaleUrl(urlIndex, "url", e.target.value)
                          }
                          required
                        />
                      </div>
                      {form.ticketSaleUrls.length > 1 && (
                        <div className="self-end pb-1">
                          <RemoveRowButton
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                ticketSaleUrls: prev.ticketSaleUrls.filter(
                                  (_, i) => i !== urlIndex,
                                ),
                              }))
                            }
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">
                          예매 일정
                        </span>
                        <Button
                          size="xs"
                          color="light"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              ticketSaleUrls: prev.ticketSaleUrls.map(
                                (url, i) =>
                                  i === urlIndex
                                    ? {
                                        ...url,
                                        ticketSaleSchedules: [
                                          ...url.ticketSaleSchedules,
                                          emptySaleSchedule(),
                                        ],
                                      }
                                    : url,
                              ),
                            }))
                          }
                        >
                          일정 추가
                        </Button>
                      </div>

                      <div className="grid grid-cols-[minmax(100px,1fr)_minmax(140px,1fr)_minmax(100px,1fr)_32px] gap-2 text-xs text-gray-500">
                        <span>유형</span>
                        <span>날짜</span>
                        <span>시간</span>
                        <span />
                      </div>

                      {saleUrl.ticketSaleSchedules.map(
                        (schedule, scheduleIndex) => (
                          <div
                            key={scheduleIndex}
                            data-new={
                              changes?.sales.includes(schedule) || undefined
                            }
                            className="grid grid-cols-[minmax(100px,1fr)_minmax(140px,1fr)_minmax(100px,1fr)_32px] items-center gap-2"
                          >
                            <TextInput
                              color={
                                changes?.sales.includes(schedule)
                                  ? "info"
                                  : "gray"
                              }
                              value={schedule.type}
                              onChange={(e) =>
                                updateSaleSchedule(
                                  urlIndex,
                                  scheduleIndex,
                                  "type",
                                  e.target.value,
                                )
                              }
                              placeholder="선예매, 일반예매"
                              required
                            />
                            <TextInput
                              type="date"
                              color={
                                changes?.sales.includes(schedule)
                                  ? "info"
                                  : "gray"
                              }
                              value={schedule.day}
                              onChange={(e) =>
                                updateSaleSchedule(
                                  urlIndex,
                                  scheduleIndex,
                                  "day",
                                  e.target.value,
                                )
                              }
                              required
                            />
                            <TextInput
                              type="time"
                              color={
                                changes?.sales.includes(schedule)
                                  ? "info"
                                  : "gray"
                              }
                              value={schedule.time}
                              onChange={(e) =>
                                updateSaleSchedule(
                                  urlIndex,
                                  scheduleIndex,
                                  "time",
                                  e.target.value,
                                )
                              }
                              required
                            />
                            {saleUrl.ticketSaleSchedules.length > 1 ? (
                              <RemoveRowButton
                                onClick={() =>
                                  setForm((prev) => ({
                                    ...prev,
                                    ticketSaleUrls: prev.ticketSaleUrls.map(
                                      (url, i) =>
                                        i === urlIndex
                                          ? {
                                              ...url,
                                              ticketSaleSchedules:
                                                url.ticketSaleSchedules.filter(
                                                  (_, j) => j !== scheduleIndex,
                                                ),
                                            }
                                          : url,
                                    ),
                                  }))
                                }
                              />
                            ) : (
                              <span />
                            )}
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </section>
            </div>
            <div className="space-y-6">
              <section
                id="event-section"
                className="space-y-4 rounded-lg bg-white p-6 shadow"
              >
                <ArrayFieldHeader
                  label={`공연 일시 (${form.ticketEventSchedule.length}회)`}
                  help={
                    <HelpTip
                      guide="ticket-date"
                      text="공지에 시간이 없으면 빈칸으로 둡니다. 모두 채워야 저장할 수 있습니다."
                    />
                  }
                  onAdd={() =>
                    setForm((prev) => ({
                      ...prev,
                      ticketEventSchedule: [
                        ...prev.ticketEventSchedule,
                        emptyEventSchedule(),
                      ],
                    }))
                  }
                />

                <EventTimeFiller
                  schedules={form.ticketEventSchedule}
                  onChange={(ticketEventSchedule) =>
                    setForm((prev) => ({ ...prev, ticketEventSchedule }))
                  }
                />

                <div className="max-h-96 space-y-1 overflow-y-auto p-1">
                  <div className="grid grid-cols-[minmax(120px,1fr)_minmax(100px,1fr)_32px] gap-2 text-xs text-gray-500">
                    <span>날짜</span>
                    <span>시간</span>
                  </div>

                  {form.ticketEventSchedule.map((schedule, index) => (
                    <div
                      key={index}
                      data-new={changes?.events.includes(schedule) || undefined}
                      className="grid grid-cols-[minmax(120px,1fr)_minmax(100px,1fr)_32px] items-center gap-2"
                    >
                      <TextInput
                        type="date"
                        color={
                          changes?.events.includes(schedule) ? "info" : "gray"
                        }
                        value={schedule.day}
                        onChange={(e) =>
                          updateEventSchedule(index, "day", e.target.value)
                        }
                        required
                      />
                      <TextInput
                        type="time"
                        color={
                          schedule.day && !schedule.time
                            ? "warning"
                            : changes?.events.includes(schedule)
                              ? "info"
                              : "gray"
                        }
                        value={schedule.time}
                        onChange={(e) =>
                          updateEventSchedule(index, "time", e.target.value)
                        }
                        required
                      />
                      {form.ticketEventSchedule.length > 1 ? (
                        <RemoveRowButton
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              ticketEventSchedule:
                                prev.ticketEventSchedule.filter(
                                  (_, i) => i !== index,
                                ),
                            }))
                          }
                        />
                      ) : (
                        <span />
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4 rounded-lg bg-white p-6 shadow">
                <ArrayFieldHeader
                  label="티켓 가격"
                  onAdd={() =>
                    setForm((prev) => ({
                      ...prev,
                      price: [...prev.price, emptyPrice()],
                    }))
                  }
                />

                <div className="space-y-1">
                  <div className="grid grid-cols-[minmax(100px,1fr)_minmax(100px,1fr)_32px] gap-2 text-xs text-gray-500">
                    <span>좌석 유형</span>
                    <span>가격</span>
                  </div>

                  {form.price.map((priceItem, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-[minmax(100px,1fr)_minmax(100px,1fr)_32px] items-center gap-2"
                    >
                      <TextInput
                        value={priceItem.type}
                        onChange={(e) =>
                          updatePrice(index, "type", e.target.value)
                        }
                        placeholder="전석, VIP"
                        required
                      />
                      <TextInput
                        value={priceItem.price}
                        onChange={(e) =>
                          updatePrice(index, "price", e.target.value)
                        }
                        placeholder="154,000원"
                        required
                      />
                      {form.price.length > 1 ? (
                        <RemoveRowButton
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              price: prev.price.filter((_, i) => i !== index),
                            }))
                          }
                        />
                      ) : (
                        <span />
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section
                id="artist-section"
                className="space-y-4 rounded-lg bg-white p-6 shadow"
              >
                <div className="flex items-center gap-1">
                  <h2 className="text-lg font-semibold text-gray-900">
                    아티스트
                  </h2>
                  <HelpTip
                    guide="artist-search"
                    text="검색 목록에는 3명까지만 나옵니다. 찾는 사람이 없으면 이름을 더 정확히 적거나 새 아티스트로 추가하세요."
                  />
                </div>

                <ArtistSearchField
                  artists={form.artists}
                  newArtists={changes?.artists}
                  isMusical={isMusical}
                  onAdd={addArtistFromSearch}
                  onUpdate={updateArtistFromSearch}
                  onRemove={removeArtist}
                  onCreate={(name) =>
                    setPendingArtists((prev) => [
                      toPendingArtist({ name, role: "" }),
                      ...prev,
                    ])
                  }
                />

                <ArtistSuggestionList
                  artists={pendingArtists}
                  genre={form.genre}
                  onChange={setPendingArtists}
                  onResolve={addResolvedArtist}
                />
              </section>

              <div className="flex gap-3">
                <Button type="submit" disabled={submitting || crawling}>
                  {submitting
                    ? isEdit
                      ? "수정하는 중..."
                      : "추가하는 중..."
                    : crawling
                      ? "등록된 티켓 확인 중..."
                      : isEdit
                        ? "티켓 수정"
                        : "티켓 추가"}
                </Button>
                <Button
                  type="button"
                  color="light"
                  onClick={() => navigate("/")}
                >
                  취소
                </Button>
              </div>
            </div>
          </div>
        </form>
      </main>

      {confirmingChanges && changes && (
        <TicketChangeModal
          changes={changes}
          submitting={submitting}
          onClose={() => setConfirmingChanges(false)}
          onSave={saveTicket}
        />
      )}
    </div>
  );
};

export default TicketForm;
