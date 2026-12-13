import type { ExhibitRead } from "../../api/generated/client";
import Card from "../Card";
import { H6 } from "../Layout/Headers";
import NoPhoto from "../../assets/notfound.png";
import NoAvatar from "../../assets/noavatar.png";

type Condition =
  | "Потребує реставрації"
  | "Задовільний"
  | "Хороший"
  | "Відмінний";

type ExhibitBriefProps = {
  exhibit: ExhibitRead;
  isSelected?: boolean;
  onSelect?: () => void;
};

// export type EndpointParameterStyles = Partial<
//   Record<
//     "query" | "path" | "header" | "cookie",
//     Record<string, ParameterSerialization>
//   >
// >;

type ExhibitConditionProps = {
  condition: Condition;
};

type ConditionParameter = {
  text: string;
  className: string;
};

type ConditionParametersT = Record<Condition, ConditionParameter>;

const ConditionParameters: ConditionParametersT = {
  "Потребує реставрації": {
    text: "Потребує реставрації",
    className: "bg-rose-50 text-rose-800 ring-rose-200",
  },
  Задовільний: {
    text: "Задовільний",
    className: "bg-amber-50 text-amber-900 ring-amber-200",
  },
  Хороший: {
    text: "Хороший",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  },
  Відмінний: {
    text: "Відмінний",
    className: "bg-sky-50 text-sky-800 ring-sky-200",
  },
};

function ExhibitCondition({ condition }: ExhibitConditionProps) {
  const { text, className } = ConditionParameters[condition];

  return (
    <div
      className={`w-max rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${className}`}
    >
      {text}
    </div>
  );
}

function ExhibitBrief({
  exhibit,
  isSelected = false,
  onSelect,
}: ExhibitBriefProps) {
  return (
    <Card
      className={`p-0! transition duration-300 hover:-translate-2 ${onSelect ? "cursor-pointer" : ""} ${isSelected ? "ring-2 ring-sky-500" : ""}`}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      aria-pressed={onSelect ? isSelected : undefined}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (onSelect && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onSelect();
        }
      }}
    >
      <img
        className="rounded-t-xl w-full aspect-square object-cover"
        src={exhibit.photo?.url || NoPhoto}
        alt={`Image of ${exhibit.name}`}
      />
      <div className="p-5 flex flex-col gap-2">
        <H6 className="text-left">{exhibit.name}</H6>
        {exhibit.description && (
          <p className="line-clamp-3 text-sm text-slate-700">
            {exhibit.description}
          </p>
        )}
        <small className="text-gray-600">{exhibit.period}</small>
        <p>Розташування: {exhibit.hall.name}</p>
        <ExhibitCondition condition={exhibit.condition} />
        <div className="flex flex-row items-center gap-3 py-1 px-3 rounded-full w-max border">
          <p>
            {exhibit.responsible?.first_name} {exhibit.responsible?.second_name}
          </p>
          <img
            className="aspect-square h-6 rounded-full"
            src={exhibit.responsible?.photo_url || NoAvatar}
            alt={`Image of ${exhibit.responsible?.first_name} ${exhibit.responsible?.first_name}`}
          />
        </div>
      </div>
    </Card>
  );
}

export default ExhibitBrief;
