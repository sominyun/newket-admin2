import type {
  Artist,
  CreateTicketRequest,
  Genre,
  TicketEventSchedule,
  TicketSaleSchedule,
  TicketSaleUrl,
} from "../api/types";

export interface TicketChanges {
  sales: TicketSaleSchedule[];
  events: TicketEventSchedule[];
  providers: string[];
  artists: Artist[];
}

const toTime = ({ day, time }: TicketEventSchedule) =>
  `${day}T${time.slice(0, 5)}`;

const toSaleKey = (schedule: TicketSaleSchedule) =>
  `${toTime(schedule)} ${schedule.type.includes("선예매")}`;

const toSaleSchedules = (ticket: CreateTicketRequest) =>
  ticket.ticketSaleUrls.flatMap((saleUrl) => saleUrl.ticketSaleSchedules);

function toAdditionalSaleType(type: string, title: string, genre: Genre) {
  const isGeneral = type === "일반예매";

  if (genre !== "MUSICAL") return `추가${isGeneral ? "예매" : type}`;

  const round = title.match(/\d+차|마지막/)?.[0] ?? "추가";
  return `${round} ${isGeneral ? "티켓오픈" : type}`;
}

const isSameLink = (a: TicketSaleUrl, b: TicketSaleUrl) =>
  a.ticketProvider === b.ticketProvider && a.url === b.url;

export function mergeCrawledTicket(
  ticket: CreateTicketRequest,
  crawled: CreateTicketRequest,
): CreateTicketRequest {
  const saleTypes = new Map(
    toSaleSchedules(ticket).map((schedule) => [
      toSaleKey(schedule),
      schedule.type,
    ]),
  );
  const [firstSale] = toSaleSchedules(ticket)
    .filter(({ type }) => type === "일반예매")
    .map(toTime)
    .sort();
  const newSaleUrls = crawled.ticketSaleUrls
    .map((saleUrl) => {
      const registeredTimes = ticket.ticketSaleUrls
        .filter((item) => item.ticketProvider === saleUrl.ticketProvider)
        .flatMap((item) => item.ticketSaleSchedules.map(toTime));

      return {
        ...saleUrl,
        ticketSaleSchedules: saleUrl.ticketSaleSchedules
          .filter((schedule) => !registeredTimes.includes(toTime(schedule)))
          .map((schedule) => ({
            ...schedule,
            type:
              saleTypes.get(toSaleKey(schedule)) ??
              (firstSale && toTime(schedule) > firstSale
                ? toAdditionalSaleType(
                    schedule.type,
                    crawled.title,
                    ticket.genre,
                  )
                : schedule.type),
          })),
      };
    })
    .filter((saleUrl) => saleUrl.ticketSaleSchedules.length > 0);

  const eventTimes = ticket.ticketEventSchedule.map(toTime);
  const newEvents = crawled.ticketEventSchedule.filter(
    (schedule) =>
      schedule.day &&
      !eventTimes.some((time) => time.startsWith(toTime(schedule))),
  );
  const artistIds = ticket.artists.map(({ artistId }) => artistId);

  return {
    ...ticket,
    ticketSaleUrls: [
      ...ticket.ticketSaleUrls.map((saleUrl) => ({
        ...saleUrl,
        ticketSaleSchedules: [
          ...saleUrl.ticketSaleSchedules,
          ...newSaleUrls
            .filter((item) => isSameLink(item, saleUrl))
            .flatMap((item) => item.ticketSaleSchedules),
        ],
      })),
      ...newSaleUrls.filter(
        (item) =>
          !ticket.ticketSaleUrls.some((saleUrl) => isSameLink(item, saleUrl)),
      ),
    ],
    ticketEventSchedule: [...ticket.ticketEventSchedule, ...newEvents].sort(
      (a, b) => toTime(a).localeCompare(toTime(b)),
    ),
    artists: [
      ...ticket.artists,
      ...crawled.artists
        .filter(({ artistId }) => !artistIds.includes(artistId))
        .map((artist) => ({ ...artist, order: undefined })),
    ],
  };
}

export function findTicketChanges(
  before: CreateTicketRequest,
  after: CreateTicketRequest,
): TicketChanges {
  const saleTimes = toSaleSchedules(before).map(toTime);
  const eventTimes = before.ticketEventSchedule.map(toTime);
  const providers = before.ticketSaleUrls.map((item) => item.ticketProvider);
  const artistIds = before.artists.map(({ artistId }) => artistId);

  return {
    sales: toSaleSchedules(after).filter(
      (schedule) =>
        schedule.day && schedule.time && !saleTimes.includes(toTime(schedule)),
    ),
    events: after.ticketEventSchedule.filter(
      (schedule) => schedule.day && !eventTimes.includes(toTime(schedule)),
    ),
    providers: [
      ...new Set(after.ticketSaleUrls.map((item) => item.ticketProvider)),
    ].filter((provider) => !providers.includes(provider)),
    artists: after.artists.filter(
      ({ artistId }) => !artistIds.includes(artistId),
    ),
  };
}

export const hasTicketChanges = (changes: TicketChanges) =>
  Object.values(changes).some((items) => items.length > 0);

export const SALE_SEND_HOUR = 10;
export const ARTIST_SEND_HOUR = 14;

export function nextSendTime(hour: number) {
  const time = new Date();
  if (time.getHours() >= hour) time.setDate(time.getDate() + 1);
  time.setHours(hour, 0, 0, 0);
  return time;
}

export const formatSendTime = (time: Date) =>
  `${time.toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  })} ${time.toLocaleTimeString("ko-KR", { hour: "numeric" })}`;

export const isAfter = (schedule: TicketEventSchedule, time: Date) =>
  new Date(toTime(schedule)) > time;
