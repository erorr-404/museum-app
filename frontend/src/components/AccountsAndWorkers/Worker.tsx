import type { WorkerRead } from "../../api/generated/client";
import NoAvatar from "../../assets/noavatar.png";
import Card from "../Card";
import { H6 } from "../Layout/Headers";
import type { Dispatch } from "react";

type WorkerComponentProps = {
  worker: WorkerRead;
  setSelectedWorker: Dispatch<React.SetStateAction<WorkerRead | null>>;
};

function WorkerComponent({ worker, setSelectedWorker }: WorkerComponentProps) {
  return (
    <Card
      key={worker.id}
      className="m-0 flex gap-4 hover:cursor-pointer transition duration-300 hover:-translate-2 hover:shadow-sky-300"
      onClick={(_) => setSelectedWorker(worker)}
    >
      <img
        className="shrink-0 self-start rounded-full object-cover"
        width={80}
        height={80}
        style={{ width: 80, height: 80, maxWidth: 80, maxHeight: 80 }}
        src={worker.photo?.url || NoAvatar}
        alt={`Фото ${worker.first_name} ${worker.second_name}`}
      />
      <div className="min-w-0">
        <H6 className="text-left">
          {worker.first_name} {worker.second_name} {worker.fathers_name || ""}
        </H6>
        <p className="mt-1 text-sm text-slate-600">
          {worker.position?.title || "Посаду не призначено"}
        </p>
        <p className="text-sm text-slate-600">{worker.number}</p>
        <p className="text-sm text-slate-500">
          {worker.account ? `@${worker.account.login}` : "Без акаунта"}
        </p>
      </div>
    </Card>
  );
}

export default WorkerComponent;
