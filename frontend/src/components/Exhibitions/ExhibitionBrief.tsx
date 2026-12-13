import type { ExhibitionRead } from "../../api/generated/client";
import Card from "../Card";
import { H3 } from "../Layout/Headers";
import NoPhoto from "../../assets/notfound.png";
import { useContext } from "react";
import { ExhibitionContext } from "../../features/ExhibitionContext";

type ExhibitionBriefProps = {
  exhibition: ExhibitionRead;
  className?: string;
};

function ExhibitionBrief({ exhibition, className }: ExhibitionBriefProps) {
  const exhibitionContext = useContext(ExhibitionContext);
  if (!exhibitionContext)
    throw new Error("ExhibitionContext was not provided.");
  const { setSelectedExhibition } = exhibitionContext;

  return (
    <Card
      className={`p-0! flex flex-row hover:cursor-pointer transition duration-300 hover:-translate-2 hover:shadow-sky-300 ${className}`}
      onClick={() => setSelectedExhibition(exhibition)}
    >
      <img
        className="rounded-l-xl h-56 w-96 object-cover"
        src={exhibition.photo?.url || NoPhoto}
        alt={`Image of ${exhibition.title}`}
      />
      <div className="p-5 flex flex-col gap-2">
        <H3 className="text-left">{exhibition.title}</H3>
        {exhibition.description && (
          <p className="line-clamp-3 text-sm text-slate-700">
            {exhibition.description}
          </p>
        )}
        <p>
          Із {exhibition.start_date} по {exhibition.end_date}
        </p>
        <p> К-сть експонатів: {exhibition.exhibits.length} </p>
        <p>
          {" "}
          Відповідальний:{" "}
          {`${exhibition.responsible?.first_name} ${exhibition.responsible?.second_name}`}{" "}
        </p>
      </div>
    </Card>
  );
}

export default ExhibitionBrief;
