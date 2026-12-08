import type { HallRead } from "../../api/generated/client";
import { Card } from "../Card";
import { H4 } from "../Layout/Headers";
import NotFound from "../../assets/notfound.png";
import { useContext } from "react";

import { HallContext } from "../../features/SelectedHallContext";
import { getWorkerShortName } from "../../features/helpers";

function HallBrief({ hall }: { hall: HallRead }) {
  const hallContext = useContext(HallContext);

  return (
    <Card
      key={hall.id}
      onClick={() => hallContext?.setSelectedHall(hall)}
      className="p-0! hover:cursor-pointer transition duration-300 hover:-translate-2 hover:shadow-sky-300"
    >
      <img
        className="rounded-t-xl w-full aspect-video object-cover "
        src={hall.photo?.url || NotFound}
        alt={`Image of ${hall.name}`}
      />
      <div className="p-5 flex flex-col gap-3 ">
        <H4 className=" text-left"> {hall.name} </H4>
        <p> {hall.description} </p>

        {hall.responsible_id !== null && hall.responsible ? (
          <p>
            <strong>Відповідальний</strong> :{" "}
            {getWorkerShortName(hall.responsible)}
          </p>
        ) : (
          <p>відповідального не призначено.</p>
        )}
        <p>
          <strong>К-сть експонатів</strong>: {hall.exhibits.length}{" "}
        </p>
      </div>
    </Card>
  );
}

export default HallBrief;
