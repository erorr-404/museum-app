import type { AccountRead, WorkerRead } from "../api/generated/client";
import { H2, H5 } from "./Headers";
import NoAvatar from "../assets/noavatar.png";

type AccountWorkerProps = {
  account: AccountRead;
  worker: WorkerRead;
};

// TODO: додати інформацію is_active
function AccountWorker({ account, worker }: AccountWorkerProps) {
  const permissions = [
    [account.can_manage_accounts, "Керування акаунтами"],
    [account.can_manage_exhibitions, "Керування виставками"],
    [account.can_manage_exhibits, "Керування експонатами"],
    [account.can_manage_files, "Керування файлами"],
    [account.can_manage_halls, "Керування залами"],
    [account.can_manage_positions, "Керування посадами"],
    [account.can_manage_tickets, "Видача квитків"],
    [account.can_manage_workers, "Керування працівниками"],
  ] as const;

  return (
    <main className="mx-auto my-8 w-full max-w-3xl px-4 sm:px-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
        <div className="flex flex-col items-center gap-4 px-6 py-10 text-center">
          <img
            className="h-32 w-32 rounded-full border-4 border-white object-cover shadow-md ring-1 ring-slate-200 sm:h-36 sm:w-36"
            src={worker.photo?.url || NoAvatar}
            alt={`Фото працівника ${worker.first_name} ${worker.second_name}`}
          />
          <div className="space-y-1">
            <H2 className="text-2xl sm:text-3xl">
              {worker.first_name} {worker.second_name}{" "}
              {worker.fathers_name || ""}
            </H2>
            <p className="font-mono text-sm text-slate-500">@{account.login}</p>
          </div>
        </div>

        <div className="grid gap-6 px-6 py-7 sm:grid-cols-2 sm:px-8">
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Дата народження
            </p>
            <p className="mt-1 font-medium text-slate-900">
              {worker.date_of_birth || "Не вказано"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Номер телефону
            </p>
            <p className="mt-1 font-medium text-slate-900">
              {worker.number || "Не вказано"}
            </p>
          </div>

          <div className="sm:col-span-2">
            <H5 className="text-left">Дозволи</H5>
            {permissions.length > 4 && (
              <p className="text-orange-500 font-light text-right italic">
                With great power comes great responsibility.
              </p>
            )}
            {permissions.some(([enabled]) => enabled) ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {permissions
                  .filter(([enabled]) => enabled)
                  .map(([, label]) => (
                    <li
                      key={label}
                      className="rounded-full bg-sky-50 px-3 py-1.5 text-sm font-medium text-sky-800 ring-1 ring-inset ring-sky-200"
                    >
                      {label}
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                Немає призначених дозволів
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default AccountWorker;
