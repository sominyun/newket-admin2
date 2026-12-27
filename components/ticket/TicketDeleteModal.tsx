import { Alert, Button } from "flowbite-react";
import { useState } from "react";
import { deleteTicket } from "../../src/api/ticketApi";
import type { Ticket } from "../../src/api/types";
import { AppModal } from "../common/AppModal";

export function TicketDeleteModal({
  ticket,
  onDeleted,
  onClose,
}: {
  ticket: Ticket;
  onDeleted: () => void;
  onClose: () => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);

    try {
      await deleteTicket(ticket.ticketId);
      onDeleted();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "티켓 삭제에 실패했습니다.",
      );
      setDeleting(false);
    }
  };

  return (
    <AppModal
      title="티켓을 삭제할까요?"
      size="md"
      onClose={() => {
        if (!deleting) onClose();
      }}
      action={
        <Button
          type="button"
          color="red"
          disabled={deleting}
          onClick={handleDelete}
        >
          {deleting ? "삭제하는 중..." : "티켓 삭제"}
        </Button>
      }
    >
      {error && <Alert color="failure">{error}</Alert>}
      <div className="space-y-2 text-sm break-keep text-gray-500">
        <p className="font-semibold text-gray-900">{ticket.title}</p>
        <p>
          DB와 앱에서 바로 사라지고 되돌릴 수 없습니다. 이 티켓의 예약된 알림도
          보내지 않습니다.
        </p>
      </div>
    </AppModal>
  );
}
