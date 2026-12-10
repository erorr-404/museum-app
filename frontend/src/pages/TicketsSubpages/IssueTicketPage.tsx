import { useContext, useEffect, useState, type ChangeEvent } from "react";
import Card from "../../components/Card";
import { H2, H4 } from "../../components/Layout/Headers";
import Select from "../../components/Select";
import { AppContext } from "../../features/AppContext";
import { ExhibitionRead, TicketRead } from "../../api/generated/client";
import Button from "../../components/Button";
import { formatDateTime, formatPrice } from "../../features/helpers";

type Category = "Дорослий" | "Дитячий" | "Пільговий" | "Студент";

type Status = {
  type: "success" | "error";
  message: string;
};

type TicketInfoProps = {
  ticket: TicketRead;
};

function IssuedTicketInfo({ ticket }: TicketInfoProps) {
  return (
    <Card className="w-80 p-5 mx-auto flex flex-col gap-1 font-mono!">
      <H4 className="mb-3">Квиток номер: {ticket.id}</H4>
      {ticket.exhibition_id ? (
        <p>Виставка: {ticket.exhibition_id} </p>
      ) : (
        <p>Універсальний</p>
      )}
      <p>Категорія: {ticket.category}</p>
      <p>Ціна: {formatPrice(ticket.price)}</p>
      <p>Придбано: {formatDateTime(ticket.purchased_at)}</p>
      <Button
        onClick={(_) => alert("Друкується.")}
        className="mt-3 self-center "
      >
        Надрукувати
      </Button>
    </Card>
  );
}

function IssueTicketPage() {
  const context = useContext(AppContext);
  if (!context) throw new Error("AppContext is missing.");
  const { api } = context;

  const [exhibitions, setExhibitions] = useState<ExhibitionRead[]>([]);

  const [selectedExhibitionId, setSelectedExhibitionId] = useState<
    number | null
  >(null);
  const [selectedCategory, setSelectedCategory] =
    useState<Category>("Дорослий");
  const [price, setPrice] = useState<number>(0);

  const [status, setStatus] = useState<Status | null>(null);
  const [issuedTicket, setIssuedTicket] = useState<TicketRead | null>(null);

  useEffect(() => {
    const getExhibitions = async () => {
      try {
        const ex = await api.get("/api/staff/exhibitions/", {
          query: { page_size: 255 },
        });
        setExhibitions(ex.items);
      } catch (error) {
        console.error(error);
      }
    };

    getExhibitions();
  }, [api]);

  useEffect(() => {
    const getPrice = async () => {
      try {
        const price = await api.get("/api/staff/tickets/price", {
          query: {
            exhibition_id: selectedExhibitionId,
            category: selectedCategory,
          },
        });
        setPrice(price.price);
      } catch (error) {
        console.error(error);
      }
    };

    getPrice();
  }, [selectedExhibitionId, selectedCategory]);

  async function onExhibitionChange(
    e: ChangeEvent<HTMLSelectElement, HTMLSelectElement>,
  ) {
    setSelectedExhibitionId(Number(e.target.value));
  }

  async function onCategoryChange(
    e: ChangeEvent<HTMLSelectElement, HTMLSelectElement>,
  ) {
    switch (e.target.value) {
      case "Дитячий":
        setSelectedCategory("Дитячий");
        break;

      case "Пільговий":
        setSelectedCategory("Пільговий");
        break;

      case "Студент":
        setSelectedCategory("Студент");
        break;

      default:
        setSelectedCategory("Дорослий");
        break;
    }
  }

  async function onTicketIssue(
    _: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) {
    try {
      const response = await api.post("/api/staff/tickets/", {
        body: {
          exhibition_id: selectedExhibitionId,
          category: selectedCategory,
        },
        withResponse: true,
      });

      if (response.ok) {
        setStatus({ type: "success", message: "Квиток видано." });
        setIssuedTicket(response.data);
        return;
      }

      if (response.status === 403) {
        setStatus({
          type: "error",
          message: "У вас немає прав на видачу квитків.",
        });
        return;
      }

      console.error(response);
      setStatus({ type: "error", message: "Не вдалося видати квиток." });
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: "Не вдалося видати квиток." });
    }
  }

  return (
    <div>
      <H2>Видати квиток</H2>
      <Card className="flex flex-col gap-5 w-max mx-auto my-5 min-w-76">
        <Select
          id="exhibition-select"
          label="Виставка"
          onChange={onExhibitionChange}
        >
          <option value="-1">Універсальний</option>
          {exhibitions.map((exh) => (
            <option value={exh.id}>{exh.title}</option>
          ))}
        </Select>
        <Select
          id="category-select"
          label="Категорія"
          onChange={onCategoryChange}
        >
          <option value="Дорослий">Дорослий</option>
          <option value="Студент">Студентський</option>
          <option value="Дитячий">Дитячий</option>
          <option value="Пільговий">Пільговий</option>
        </Select>
        <p>Вартість: {`${price}`}₴</p>
        <Button onClick={onTicketIssue} color="green">
          Видати
        </Button>
        {status && (
          <p
            className={
              status.type === "success"
                ? "text-green-600 text-center "
                : "text-red-600 text-center"
            }
          >
            {status.message}
          </p>
        )}
      </Card>
      {issuedTicket && <IssuedTicketInfo ticket={issuedTicket} />}
    </div>
  );
}

export default IssueTicketPage;
