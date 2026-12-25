import { Badge, Button } from "flowbite-react";
import type { SaleStatus, Ticket } from "../../src/api/types";
import { HelpTip } from "../common/HelpTip";

export type SameTicket = Ticket & { saleStatus: SaleStatus };

export function SameTicketCard({
  tickets,
  onMerge,
}: {
  tickets: SameTicket[];
  onMerge: (ticketId: number) => void;
}) {
  return (
    <section className="space-y-4 rounded-lg bg-white p-6 shadow">
      <div>
        <div className="flex items-center gap-1">
          <h2 className="text-lg font-semibold text-gray-900">
            이미 등록된 티켓이 있습니다
          </h2>
          <HelpTip
            guide="ticket-duplicate"
            text="‘이 티켓에 추가’를 누르면 공지에서 읽은 예매 일정, 예매처, 공연 일시, 아티스트 중 등록된 티켓에 없는 것만 추가합니다."
          />
        </div>
        <p className="text-sm text-gray-500">
          같은 공연이면 새로 만들지 말고 등록된 티켓에 새 내용만 추가하세요.
        </p>
      </div>

      <ul className="divide-y divide-gray-200 border-t border-gray-200">
        {tickets.map(({ ticketId, title, place, dateList, saleStatus }) => (
          <li
            key={ticketId}
            className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4 last:pb-0"
          >
            <div className="min-w-64 flex-1 space-y-1">
              <div className="flex items-start gap-2">
                <Badge color="gray" className="mt-0.5 shrink-0">
                  {saleStatus === "on-sale" ? "예매 중" : "오픈 예정"}
                </Badge>
                <p className="font-medium text-gray-900">{title}</p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                <span>{place}</span>
                <span>
                  {dateList.length > 1
                    ? `${dateList[0]} ~ ${dateList[dateList.length - 1]}`
                    : dateList[0]}
                </span>
              </div>
            </div>
            <Button
              type="button"
              size="xs"
              outline
              className="shrink-0"
              onClick={() => onMerge(ticketId)}
            >
              이 티켓에 추가
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
