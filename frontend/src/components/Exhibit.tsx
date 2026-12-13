import type { PublicExhibitBrief } from "../api/generated/client";
import { H4 } from "./Layout/Headers";
import NotFoundImage from "../assets/notfound.png";

function ExhibitCondition({ condition }: { condition: string }) {
  let color = "bg-sky-400";

  switch (condition) {
    case "Відмінний":
      color = "bg-green-400";
      break;

    case "Хороший":
      color = "bg-lime-400";
      break;

    case "Задовільний":
      color = "bg-amber-400";
      break;

    case "Потребує реставрації":
      color = "bg-red-400";
      break;

    default:
      break;
  }

  return (
    <p
      className={`w-max text-white text-sm font-bold py-0.5 px-3 rounded ${color}`}
    >
      {condition}
    </p>
  );
}

function Exhibit(exhibitData: PublicExhibitBrief) {
  const source: string =
    exhibitData.photo === null ? NotFoundImage : exhibitData.photo.url;

  return (
    <div className="bg-white min-w-3xs max-w-3xs rounded-2xl flex flex-col shadow-xl pb-3">
      <img
        className="rounded-t-2xl aspect-square"
        src={source}
        alt={`Image of ${exhibitData.name}`}
      />
      <div className="px-3 flex flex-col gap-1.5 justify-between mt-2">
        <H4 className="text-left">{exhibitData.name}</H4>
        {exhibitData.description && (
          <p className="line-clamp-4 text-sm text-gray-700">
            {exhibitData.description}
          </p>
        )}
        <p className="text-xs text-gray-600">{exhibitData.period}</p>
        <ExhibitCondition condition={exhibitData.condition.toString()} />
      </div>
    </div>
  );
}

export default Exhibit;
