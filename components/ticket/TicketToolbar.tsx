import { Badge, Button, ButtonGroup, TextInput } from "flowbite-react";
import { HiOutlineSearch } from "react-icons/hi";
import type { SaleStatus } from "../../src/api/types";
import { SALE_STATUS_LABELS } from "../../src/api/types";
import { HelpTip } from "../common/HelpTip";
import { ToggleButton } from "../common/ToggleButton";

const SALE_STATUSES: SaleStatus[] = ["before-sale", "on-sale", "after-sale"];

interface TicketToolbarProps {
  saleStatus: SaleStatus;
  onSaleStatusChange: (status: SaleStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  notificationCount: number;
  onOpenNotifications: () => void;
  onAddTicket: () => void;
}

export function TicketToolbar({
  saleStatus,
  onSaleStatusChange,
  searchQuery,
  onSearchChange,
  notificationCount,
  onOpenNotifications,
  onAddTicket,
}: TicketToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ButtonGroup>
        {SALE_STATUSES.map((status) => (
          <ToggleButton
            key={status}
            selected={saleStatus === status}
            onClick={() => onSaleStatusChange(status)}
          >
            {SALE_STATUS_LABELS[status]}
          </ToggleButton>
        ))}
      </ButtonGroup>
      <HelpTip
        guide="ticket-publish"
        text="새로 저장한 티켓은 오픈 예정에 들어가고, 매일 오후 2시에 앱에 공개되면서 예매 중으로 옮겨집니다."
      />

      <TextInput
        className="min-w-[200px] flex-1"
        icon={HiOutlineSearch}
        aria-label="공연명 검색"
        placeholder="공연명을 입력하세요"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <Button color="light" onClick={onOpenNotifications} className="shrink-0">
        예약된 알림
        {notificationCount > 0 && (
          <Badge color="gray" className="ml-2">
            {notificationCount}
          </Badge>
        )}
      </Button>

      <Button onClick={onAddTicket} className="shrink-0">
        티켓 추가
      </Button>
    </div>
  );
}
