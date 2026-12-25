import { apiDelete, apiGet, apiPost, apiPut } from "./client";
import type {
  Artist,
  ChangeNotification,
  CreateMusicalRequest,
  CreateTicketRequest,
  FetchedTicket,
  Genre,
  PlaceTableDto,
  SaleStatus,
  Ticket,
} from "./types";
import { GENRE_LABELS } from "./types";

export function getTickets(saleStatus: SaleStatus, genre: Genre) {
  return apiGet<Ticket[]>(`/ticket/${saleStatus}/${genre}`);
}

const toTitleWords = (title: string) =>
  title
    .toLowerCase()
    .replace(/\d+차|첫|마지막|프리뷰|추가|좌석|회차|티켓|오픈|안내/g, " ")
    .match(/[\p{L}\p{N}]+/gu) ?? [];

const toTitleKey = (words: string[]) => [...words.join("")].sort().join("");

const includesWords = (title: string[], words: string[]) =>
  words.length > 0 && words.every((word) => title.join("").includes(word));

function isSameTicket(
  crawled: { title: string; place: string | null },
  ticket: { title: string; place: string },
) {
  const crawledWords = toTitleWords(crawled.title);
  const ticketWords = toTitleWords(ticket.title);

  if (toTitleKey(crawledWords) === toTitleKey(ticketWords)) return true;

  return (
    (!crawled.place || crawled.place === ticket.place) &&
    (includesWords(crawledWords, ticketWords) ||
      includesWords(ticketWords, crawledWords))
  );
}

export async function findSameTickets(title: string, place: string | null) {
  const genres = Object.keys(GENRE_LABELS) as Genre[];
  const tickets = await Promise.all(
    genres.flatMap((genre) =>
      (["before-sale", "on-sale"] as const).map(async (saleStatus) =>
        (await getTickets(saleStatus, genre)).map((ticket) => ({
          ...ticket,
          saleStatus,
        })),
      ),
    ),
  );

  return tickets
    .flat()
    .filter((ticket) => isSameTicket({ title, place }, ticket));
}

export function getTicket(ticketId: number) {
  return apiGet<CreateTicketRequest>(`/ticket/${ticketId}`);
}

export function getMusicalTicket(ticketId: number) {
  return apiGet<CreateMusicalRequest>(`/ticket/musical/${ticketId}`)
}

export function createTicket(request: CreateTicketRequest) {
  return apiPost<Ticket>("/ticket", request);
}

export function createMusicalTicket(request: CreateMusicalRequest) {
  return apiPost<Ticket>("/ticket/musical", request);
}

const toNotifyParams = ({ sale, artist }: ChangeNotification) =>
  `?notifySale=${sale}&notifyArtist=${artist}`;

export function updateTicket(
  ticketId: number,
  request: CreateTicketRequest,
  notification: ChangeNotification,
) {
  return apiPut<Ticket>(
    `/ticket/${ticketId}${toNotifyParams(notification)}`,
    request,
  );
}

export function updateMusicalTicket(
  ticketId: number,
  request: CreateMusicalRequest,
  notification: ChangeNotification,
) {
  return apiPut<Ticket>(
    `/ticket/musical/${ticketId}${toNotifyParams(notification)}`,
    request,
  );
}

export function deleteTicket(ticketId: number) {
  return apiDelete(`/ticket/${ticketId}`);
}

export function fetchTicketFromUrl(
  url: string,
  additionalInfo: string,
  genre: Genre,
) {
  return apiPost<FetchedTicket>(
    genre === "MUSICAL" ? "/ticket/musical/fetch" : "/ticket/fetch",
    { url, additionalInfo },
  );
}

export function searchPlaces(text: string) {
  return apiPost<PlaceTableDto[]>("/place/search", { text });
}

export function searchArtists(text: string) {
  return apiPost<Artist[]>("/artist/search", { text });
}
