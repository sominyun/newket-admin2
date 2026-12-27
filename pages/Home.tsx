import { Alert } from "flowbite-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AdminNavbar } from "../components/layout/AdminNavbar";
import { AdminSidebar } from "../components/layout/AdminSidebar";
import { ReservedNotificationModal } from "../components/ticket/ReservedNotificationModal";
import { TicketDeleteModal } from "../components/ticket/TicketDeleteModal";
import { TicketTable } from "../components/ticket/TicketTable";
import { TicketToolbar } from "../components/ticket/TicketToolbar";
import { getReservedNotifications } from "../src/api/notificationApi";
import { getTickets } from "../src/api/ticketApi";
import type {
  Genre,
  ReservedNotification,
  SaleStatus,
  Ticket,
} from "../src/api/types";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [message, setMessage] = useState<string | null>(state?.message ?? null);
  const [genre, setGenre] = useState<Genre>("CONCERT");
  const [saleStatus, setSaleStatus] = useState<SaleStatus>("before-sale");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingTicket, setDeletingTicket] = useState<Ticket | null>(null);
  const [notifications, setNotifications] = useState<ReservedNotification[]>(
    [],
  );
  const [notificationError, setNotificationError] = useState<string | null>(
    null,
  );
  const [showNotifications, setShowNotifications] = useState(false);
  const requestIdRef = useRef(0);
  const notificationRequestIdRef = useRef(0);

  useEffect(() => {
    if (state) navigate("/", { replace: true });
  }, [state, navigate]);

  const loadTickets = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    setTickets([]);

    try {
      const response = await getTickets(saleStatus, genre);

      if (requestId !== requestIdRef.current) {
        return;
      }

      setTickets(response);
    } catch (err) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      setTickets([]);
      setError(
        err instanceof Error
          ? err.message
          : "티켓 목록을 불러오는데 실패했습니다.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [saleStatus, genre]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const loadNotifications = useCallback(async () => {
    const requestId = ++notificationRequestIdRef.current;

    try {
      const response = await getReservedNotifications();

      if (requestId !== notificationRequestIdRef.current) {
        return;
      }

      setNotifications(response);
      setNotificationError(null);
    } catch (err) {
      if (requestId !== notificationRequestIdRef.current) {
        return;
      }

      setNotifications([]);
      setNotificationError(
        err instanceof Error
          ? err.message
          : "예약된 알림을 불러오는데 실패했습니다.",
      );
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleGenreChange = (newGenre: Genre) => {
    setTickets([]);
    setGenre(newGenre);
  };

  const handleSaleStatusChange = (status: SaleStatus) => {
    setTickets([]);
    setSaleStatus(status);
  };

  const handleDeleted = () => {
    setMessage(`‘${deletingTicket?.title}’ 티켓을 삭제했습니다.`);
    setDeletingTicket(null);
    loadTickets();
    loadNotifications();
  };

  return (
    <div className="min-h-screen">
      <AdminNavbar />

      <div className="md:flex">
        <AdminSidebar selectedGenre={genre} onGenreChange={handleGenreChange} />

        <main className="min-w-0 flex-1 p-4 md:p-8">
          <div className="space-y-6">
            <TicketToolbar
              saleStatus={saleStatus}
              onSaleStatusChange={handleSaleStatusChange}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              notificationCount={notifications.length}
              onOpenNotifications={() => {
                setShowNotifications(true);
                loadNotifications();
              }}
              onAddTicket={() => navigate(`/ticket/new?genre=${genre}`)}
            />

            {message && (
              <Alert color="success" onDismiss={() => setMessage(null)}>
                {message}
              </Alert>
            )}

            {error && (
              <Alert color="failure" onDismiss={() => setError(null)}>
                {error}
              </Alert>
            )}

            <TicketTable
              key={`${saleStatus}-${genre}`}
              tickets={tickets}
              loading={loading}
              searchQuery={searchQuery}
              onDelete={setDeletingTicket}
            />
          </div>

          {showNotifications && (
            <ReservedNotificationModal
              notifications={notifications}
              loadError={notificationError}
              onReload={loadNotifications}
              onClose={() => setShowNotifications(false)}
            />
          )}
          {deletingTicket && (
            <TicketDeleteModal
              ticket={deletingTicket}
              onDeleted={handleDeleted}
              onClose={() => setDeletingTicket(null)}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;
