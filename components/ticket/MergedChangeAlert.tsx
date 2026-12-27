import { Alert, Button } from "flowbite-react";
import {
  hasTicketChanges,
  type TicketChanges,
} from "../../src/utils/ticketChanges";

export function MergedChangeAlert({ changes }: { changes: TicketChanges }) {
  const sections = [
    {
      label: "예매 일정",
      items: changes.sales,
      target: "#sale-section [data-new]",
    },
    {
      label: "예매처",
      items: changes.providers,
      target: "#sale-section > [data-new]",
    },
    {
      label: "공연 일시",
      items: changes.events,
      target: "#event-section [data-new]",
    },
    {
      label: "아티스트",
      items: changes.artists,
      target: "#artist-section [data-new]",
    },
  ].filter(({ items }) => items.length > 0);

  return (
    <Alert color="info">
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-1 break-keep">
          {hasTicketChanges(changes) ? (
            <>
              <strong>공지의 새 내용을 이 티켓에 추가했습니다.</strong> 하늘색
              칸을 확인하고 ‘티켓 수정’을 누르세요.
            </>
          ) : (
            <strong>공지의 내용이 이 티켓에 모두 등록되어 있습니다.</strong>
          )}
        </p>
        {sections.map(({ label, items, target }) => (
          <Button
            key={label}
            type="button"
            size="xs"
            color="light"
            onClick={() =>
              document
                .querySelector(target)
                ?.scrollIntoView({ behavior: "smooth", block: "center" })
            }
          >
            {label} {items.length}
          </Button>
        ))}
      </div>
    </Alert>
  );
}
