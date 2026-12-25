import { Alert } from "flowbite-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AdminNavbar } from "../components/layout/AdminNavbar";
import { AdminSidebar } from "../components/layout/AdminSidebar";
import { TicketDeleteModal } from "../components/ticket/TicketDeleteModal";
import { TicketTable } from "../components/ticket/TicketTable";
import { TicketToolbar } from "../components/ticket/TicketToolbar";
import { getTickets } from "../src/api/ticketApi";
import type { Genre, SaleStatus, Ticket } from "../src/api/types";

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
  const requestIdRef = useRef(0);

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
