import { Alert, Button } from "flowbite-react";
import { useState } from "react";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, type ColDef } from "ag-grid-community";
import { cancelNotifications } from "../../src/api/notificationApi";
import type { ReservedNotification } from "../../src/api/types";
import {
  ARTIST_SEND_HOUR,
  formatSendTime,
  nextSendTime,
  SALE_SEND_HOUR,
} from "../../src/utils/ticketChanges";
import { AppModal } from "../common/AppModal";
import { gridTheme } from "../common/gridTheme";
import { HelpTip } from "../common/HelpTip";
import { KbdList } from "../common/KbdGroup";

const cellStyle = { display: "flex", alignItems: "center", fontSize: "12px" };

const columns: ColDef<ReservedNotification>[] = [
  {
    headerName: "종류",
    maxWidth: 110,
    valueGetter: ({ data }) => (data?.artistId ? "라인업 추가" : "예매 일정"),
  },
  {
    headerName: "공연명",
    minWidth: 200,
    autoHeight: true,
    cellRenderer: ({ data }: { data?: ReservedNotification }) => (
      <p className="py-3 leading-5 whitespace-normal">{data?.title}</p>
    ),
  },
  {
    headerName: "추가한 내용",
    minWidth: 240,
    autoHeight: true,
    cellRenderer: ({ data }: { data?: ReservedNotification }) =>
      data ? (
        <div className="py-2 whitespace-normal">
          <KbdList items={data.contents} />
        </div>
      ) : null,
  },
  {
    headerName: "발송 시각",
    maxWidth: 190,
    minWidth: 190,
    valueGetter: ({ data }) =>
      formatSendTime(
        nextSendTime(data?.artistId ? ARTIST_SEND_HOUR : SALE_SEND_HOUR),
      ),
  },
];

const toRowId = ({ ticketId, artistId }: ReservedNotification) =>
  `${ticketId}-${artistId}`;

const toMessage = (err: unknown) =>
  err instanceof Error ? err.message : "알림을 취소하지 못했습니다.";

export function ReservedNotificationModal({
  notifications,
  loadError,
  onReload,
  onClose,
}: {
  notifications: ReservedNotification[];
  loadError: string | null;
  onReload: () => Promise<void>;
  onClose: () => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [cancelling, setCancelling] = useState(false);
  const [cancelledCount, setCancelledCount] = useState(0);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const error = cancelError ?? loadError;
  const selected = notifications.filter((notification) =>
    selectedIds.includes(toRowId(notification)),
  );

  const handleCancel = async () => {
    setCancelling(true);
    setCancelledCount(0);
    setCancelError(null);

    try {
      await cancelNotifications(selected);
      setCancelledCount(selected.length);
    } catch (err) {
      setCancelError(toMessage(err));
    } finally {
      await onReload();
      setCancelling(false);
    }
  };

  return (
    <AppModal
      title="예약된 알림"
      help={
        <HelpTip
          guide="ticket-reserved"
          text="예매 중인 티켓을 수정하면서 ‘알림 보내기’를 고른 것만 나옵니다. 새 티켓 알림은 오픈 예정 티켓을 삭제하면 가지 않습니다."
        />
      }
      size="5xl"
      onClose={onClose}
      action={
        notifications.length > 0 && (
          <Button
            type="button"
            color="red"
            disabled={selected.length === 0 || cancelling}
            onClick={handleCancel}
          >
            {cancelling
              ? "취소하는 중..."
              : selected.length > 0
                ? `선택한 알림 ${selected.length}개 취소`
                : "선택한 알림 취소"}
          </Button>
        )
      }
      hint={
        selected.length === 0
          ? "취소할 알림을 먼저 골라주세요."
          : "티켓에 추가한 내용은 앱에 그대로 남습니다."
      }
    >
      {error && <Alert color="failure">{error}</Alert>}
      {cancelledCount > 0 && (
        <Alert color="success">알림 {cancelledCount}개를 취소했습니다.</Alert>
      )}

      {notifications.length > 0 ? (
        <div className="[&_.ag-layout-auto-height]:min-h-0!">
          <AgGridReact<ReservedNotification>
            modules={[AllCommunityModule]}
            theme={gridTheme}
            domLayout="autoHeight"
            rowData={notifications}
            columnDefs={columns}
            defaultColDef={{ flex: 1, minWidth: 100, cellStyle }}
            selectionColumnDef={{ cellStyle }}
            rowHeight={45}
            rowSelection={{
              mode: "multiRow",
              enableClickSelection: true,
              enableSelectionWithoutKeys: true,
            }}
            getRowId={({ data }) => toRowId(data)}
            onSelectionChanged={({ api }) =>
              setSelectedIds(api.getSelectedRows().map(toRowId))
            }
          />
        </div>
      ) : (
        !loadError && (
          <div className="py-8 text-center text-sm break-keep text-gray-500">
            <p className="font-semibold text-gray-900">
              예약된 알림이 없습니다.
            </p>
            <p>
              예매 중인 티켓을 수정할 때 ‘알림 보내기’를 고르면 여기에 나옵니다.
            </p>
          </div>
        )
      )}
    </AppModal>
  );
}
