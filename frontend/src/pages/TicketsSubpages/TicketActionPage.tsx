import { useContext, useState, type FormEvent } from "react";
import type { TicketRead } from "../../api/generated/client";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Input from "../../components/Input";
import { H2, H4 } from "../../components/Layout/Headers";
import { AppContext } from "../../features/AppContext";
import { formatDateTime, formatPrice } from "../../features/helpers";

type TicketAction = "activate" | "refund";

type TicketActionPageProps = {
  action: TicketAction;
};

type Notice = {
  type: "success" | "error";
  message: string;
};

const STATUS_LABELS: Record<TicketRead["status"], string> = {
  purchased: "Придбаний",
  used: "Активований",
  refunded: "Повернений",
};

function TicketInfo({ ticket }: { ticket: TicketRead }) {
  const updatedAt = ticket.refunded_at ?? ticket.activated_at;

  return (
    <Card className="mx-auto flex w-80 flex-col gap-1 p-5 font-mono!">
      <H4 className="mb-3">Квиток номер: {ticket.id}</H4>
      {ticket.exhibition_id == null ? (
        <p>Універсальний</p>
      ) : (
        <p>Виставка №{ticket.exhibition_id}</p>
      )}
      <p>Категорія: {ticket.category}</p>
      <p>Ціна: {formatPrice(ticket.price)}</p>
      <p>Придбано: {formatDateTime(ticket.purchased_at)}</p>
      <p>Статус: {STATUS_LABELS[ticket.status]}</p>
      {updatedAt && <p>Оновлено: {formatDateTime(updatedAt)}</p>}
    </Card>
  );
}

function TicketActionPage({ action }: TicketActionPageProps) {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const isActivation = action === "activate";
  const title = isActivation ? "Активувати квиток" : "Повернення квитка";
  const actionLabel = isActivation ? "Активувати" : "Повернути квиток";
  const [ticketId, setTicketId] = useState("");
  const [ticket, setTicket] = useState<TicketRead | null>(null);
  const [busy, setBusy] = useState<"search" | "action" | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  async function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = Number(ticketId);
    if (!Number.isSafeInteger(id) || id < 1) {
      setTicket(null);
      setNotice({ type: "error", message: "Вкажіть коректний номер квитка." });
      return;
    }

    setBusy("search");
    setTicket(null);
    setNotice(null);

    try {
      const response = await api.get("/api/staff/tickets/{id}", {
        path: { id },
        withResponse: true,
      });

      if (response.ok) {
        setTicket(response.data);
      } else if (response.status === 404) {
        setNotice({
          type: "error",
          message: "Квиток із таким номером не знайдено.",
        });
      } else if (response.status === 403) {
        setNotice({
          type: "error",
          message: "У вас немає прав на перегляд квитків.",
        });
      } else {
        console.error(response);
        setNotice({ type: "error", message: "Не вдалося знайти квиток." });
      }
    } catch (error) {
      console.error(error);
      setNotice({ type: "error", message: "Не вдалося знайти квиток." });
    } finally {
      setBusy(null);
    }
  }

  async function onAction() {
    if (!ticket || ticket.status !== "purchased") return;

    if (
      !isActivation &&
      !window.confirm(
        `Повернути квиток №${ticket.id}? Цю дію не можна скасувати.`,
      )
    ) {
      return;
    }

    setBusy("action");
    setNotice(null);

    try {
      const response = isActivation
        ? await api.post("/api/staff/tickets/{id}/activate", {
            path: { id: ticket.id },
            withResponse: true,
          })
        : await api.post("/api/staff/tickets/{id}/refund", {
            path: { id: ticket.id },
            withResponse: true,
          });

      if (response.ok) {
        const updatedAt = new Date().toISOString();
        setTicket({
          ...ticket,
          status: isActivation ? "used" : "refunded",
          activated_at: isActivation ? updatedAt : ticket.activated_at,
          refunded_at: isActivation ? ticket.refunded_at : updatedAt,
        });
        setNotice({
          type: "success",
          message: isActivation ? "Квиток активовано." : "Квиток повернено.",
        });
      } else if (response.status === 404) {
        setNotice({
          type: "error",
          message: "Квиток із таким номером не знайдено.",
        });
      } else if (response.status === 409) {
        setNotice({
          type: "error",
          message:
            "Квиток уже активовано або повернено. Знайдіть його знову, щоб оновити дані.",
        });
      } else if (response.status === 403) {
        setNotice({ type: "error", message: "У вас немає прав на цю дію." });
      } else {
        console.error(response);
        setNotice({ type: "error", message: "Не вдалося виконати дію з квитком." });
      }
    } catch (error) {
      console.error(error);
      setNotice({ type: "error", message: "Не вдалося виконати дію з квитком." });
    } finally {
      setBusy(null);
    }
  }

  const ticketCanBeChanged = ticket?.status === "purchased";

  return (
    <div>
      <H2 className="mb-5">{title}</H2>
      <Card className="mx-auto my-5 flex w-max min-w-76 flex-col gap-5">
        <form onSubmit={onSearch} className="flex flex-col gap-5">
          <Input
            id={`${action}-ticket-id`}
            label="Номер квитка"
            type="number"
            min={1}
            step={1}
            required
            disabled={busy !== null}
            value={ticketId}
            onChange={(event) => {
              setTicketId(event.target.value);
              setTicket(null);
              setNotice(null);
            }}
          />
          <Button type="submit" disabled={busy !== null}>
            {busy === "search" ? "Пошук…" : "Знайти квиток"}
          </Button>
        </form>

        {ticket && (
          <>
            {ticketCanBeChanged ? (
              <Button
                color={isActivation ? "green" : "red"}
                disabled={busy !== null}
                onClick={onAction}
              >
                {busy === "action" ? "Обробка…" : actionLabel}
              </Button>
            ) : (
              <p className="text-center text-slate-600">
                Цей квиток уже не можна{" "}
                {isActivation ? "активувати" : "повернути"}.
              </p>
            )}
          </>
        )}

        {notice && (
          <p
            className={`text-center ${notice.type === "success" ? "text-green-600" : "text-red-600"}`}
            role={notice.type === "error" ? "alert" : "status"}
          >
            {notice.message}
          </p>
        )}
      </Card>

      {ticket && <TicketInfo ticket={ticket} />}
    </div>
  );
}

export default TicketActionPage;
