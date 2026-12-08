import { useContext, useEffect, useState, type FormEvent } from "react";
import type {
  AccountRead,
  FileRead,
  PositionRead,
  WorkerRead,
} from "../../api/generated/client";
import { AppContext } from "../../features/AppContext";
import { H2, H5 } from "../Layout/Headers";
import NoAvatar from "../../assets/noavatar.png";
import Button from "../Button";
import Input from "../Input";
import Select from "../Select";

type AccountWorkerProps = {
  account: AccountRead | null;
  worker: WorkerRead;
  onWorkerUpdated?: (worker: WorkerRead) => void;
  onWorkerDeleted?: (workerId: number) => void;
  onAccountUpdated?: (account: AccountRead | null) => void;
  canEdit?: boolean;
  canDelete?: boolean;
};

const permissionFields = [
  ["can_manage_workers", "Керування працівниками"],
  ["can_manage_positions", "Керування посадами"],
  ["can_manage_accounts", "Керування акаунтами"],
  ["can_manage_halls", "Керування залами"],
  ["can_manage_exhibits", "Керування експонатами"],
  ["can_manage_exhibitions", "Керування виставками"],
  ["can_manage_tickets", "Видача квитків"],
  ["can_manage_files", "Керування файлами"],
] as const;

type PermissionField = (typeof permissionFields)[number][0];

type FormState = {
  first_name: string;
  second_name: string;
  fathers_name: string;
  date_of_birth: string;
  number: string;
  position_id: string;
  photo_id: string;
  login: string;
  is_active: boolean;
  permissions: Record<PermissionField, boolean>;
};

function getFormState(
  worker: WorkerRead,
  account: AccountRead | null,
): FormState {
  return {
    first_name: worker.first_name,
    second_name: worker.second_name,
    fathers_name: worker.fathers_name ?? "",
    date_of_birth: worker.date_of_birth,
    number: worker.number,
    position_id: worker.position_id == null ? "" : String(worker.position_id),
    photo_id: worker.photo == null ? "" : String(worker.photo.id),
    login: account?.login ?? "",
    is_active: account?.is_active ?? true,
    permissions: Object.fromEntries(
      permissionFields.map(([field]) => [field, account?.[field] ?? false]),
    ) as Record<PermissionField, boolean>,
  };
}

function AccountWorker({
  account,
  worker,
  onWorkerUpdated,
  onWorkerDeleted,
  onAccountUpdated,
  canEdit = false,
  canDelete = false,
}: AccountWorkerProps) {
  // отримання api із useContext
  const appContext = useContext(AppContext);
  if (!appContext) throw new Error("AppContext is missing.");
  const { api } = appContext;

  const [editMode, setEditMode] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [createAccount, setCreateAccount] = useState<boolean>(false);
  const [password, setPassword] = useState<string>("");
  const [positions, setPositions] = useState<PositionRead[]>([]);
  const [photos, setPhotos] = useState<FileRead[]>([]);
  const [form, setForm] = useState(() => getFormState(worker, account));

  // завантаження посад
  useEffect(() => {
    let cancelled = false;

    const getPositions = async () => {
      try {
        const rawPositions = await api.get("/api/staff/positions/");
        if (!cancelled) setPositions(rawPositions);
      } catch (error) {
        alert("Помилка мережі.");
        console.error(error);
      } finally {
        cancelled = true;
      }
    };

    getPositions();
  }, [api]);

  // завантаження списку фотографій, оновлюється при зміні api
  useEffect(() => {
    let cancelled = false;

    async function loadPhotos() {
      try {
        // завантаження першої сторінки із даними фотографій
        const firstPage = await api.get("/api/staff/files", {
          query: {
            mime: ["image/jpeg", "image/png", "image/webp"],
            page: 1,
            page_size: 255,
            sort: "name",
            direction: "asc",
          },
        });

        // визначення кількості сторінок
        const allPhotos = [...firstPage.items];
        const pageCount = Math.ceil(firstPage.total / firstPage.page_size);

        // отримання решти сторінок даних
        for (let page = 2; page <= pageCount; page += 1) {
          const nextPage = await api.get("/api/staff/files", {
            query: {
              mime: ["image/jpeg", "image/png", "image/webp"],
              page,
              page_size: 255,
              sort: "name",
              direction: "asc",
            },
          });
          allPhotos.push(...nextPage.items);
        }

        if (!cancelled) setPhotos(allPhotos);

        // обробка помилок
      } catch (loadError) {
        console.error("Не вдалося завантажити фотографії:", loadError);
      }
    }

    loadPhotos();
    return () => {
      cancelled = true;
    };
  }, [api]);

  // початкове налаштування компонента (активується при зміні account або worker)
  useEffect(() => {
    setForm(getFormState(worker, account));
    setEditMode(false);
    setError("");
    setCreateAccount(false);
    setPassword("");
  }, [worker, account]);

  // функція оновлення поля форми
  function updateForm<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  // збереження змін у формі
  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      // збереження працівника
      const workerResponse = await api.put("/api/staff/workers/{id}", {
        path: { id: worker.id },
        body: {
          photo: form.photo_id === "" ? null : Number(form.photo_id),
          first_name: form.first_name.trim(),
          second_name: form.second_name.trim(),
          fathers_name: form.fathers_name.trim() || null,
          date_of_birth: form.date_of_birth,
          number: form.number.trim(),
          position_id:
            form.position_id === "" ? null : Number(form.position_id),
        },
        withResponse: true,
      });

      if (!workerResponse.ok) {
        if (workerResponse.status === 422) {
          setError("Перевірте дані працівника.");
        } else if (workerResponse.status === 403) {
          setError("У вас немає прав на редагування працівників.");
        } else if (workerResponse.status === 404) {
          setError("Працівника не знайдено.");
        } else if (workerResponse.status === 409) {
          setError("Конфлікт даних. Перевірте дані працівника.");
        } else if (workerResponse.status === 500) {
          setError("Помилка сервера при збереженні працівника.");
        } else {
          setError("Не вдалося зберегти зміни до працівника.");
        }

        return;
      }

      // викликаємо callback функцію, якщо вона є
      onWorkerUpdated?.(workerResponse.data);

      // збереження акаунта працівника, якщо в нього він є
      if (account) {
        const accountResponse = await api.put("/api/staff/accounts/{id}", {
          path: { id: account.id },
          body: {
            login: form.login.trim(),
            worker_id: worker.id,
            is_active: form.is_active,
            ...form.permissions,
          },
          withResponse: true,
        });

        // обробка неуспішної відповіді
        if (!accountResponse.ok) {
          if (accountResponse.status === 422) {
            setError("Перевірте дані акаунта.");
          } else if (accountResponse.status === 403) {
            setError("У вас немає прав на редагування акаунта.");
          } else if (accountResponse.status === 404) {
            setError("Акаунт не знайдено.");
          } else if (accountResponse.status === 409) {
            setError("Конфлікт даних. Перевірте дані акаунта.");
          } else if (accountResponse.status === 500) {
            setError("Помилка сервера при збереженні акаунта.");
          } else {
            setError("Не вдалося зберегти зміни до акаунта.");
          }
          return;
        }

        // викликаємо callback функції, якщо вони є
        onAccountUpdated?.(accountResponse.data);
        onWorkerUpdated?.({
          ...workerResponse.data,
          account: {
            id: accountResponse.data.id,
            login: accountResponse.data.login,
            is_active: accountResponse.data.is_active ?? true,
          },
        });
      } else if (createAccount) {
        // якщо користувач видав акаунт працівнику, то його створення відбувається тут
        const accountResponse = await api.post("/api/staff/accounts/", {
          body: {
            login: form.login.trim(),
            password,
            worker_id: worker.id,
          },
          withResponse: true,
        });

        // обробка неуспішної відповіді
        if (!accountResponse.ok) {
          if (accountResponse.status === 422) {
            setError("Перевірте дані акаунта.");
          } else if (accountResponse.status === 403) {
            setError("У вас немає прав на створення акаунта.");
          } else if (accountResponse.status === 404) {
            setError("Акаунт не знайдено.");
          } else if (accountResponse.status === 409) {
            setError("Конфлікт даних. Перевірте дані акаунта.");
          } else if (accountResponse.status === 500) {
            setError("Помилка сервера при збереженні акаунта.");
          } else {
            setError("Не вдалося зберегти акаунт.");
          }

          return;
        }

        // викликаємо callback функції, якщо вони є
        onAccountUpdated?.(accountResponse.data);
        onWorkerUpdated?.({
          ...workerResponse.data,
          account: {
            id: accountResponse.data.id,
            login: accountResponse.data.login,
            is_active: accountResponse.data.is_active ?? true,
          },
        });
      }

      setEditMode(false);
    } catch (saveError) {
      // обробка помилок
      console.error(saveError);
      setError("Під час збереження виникла помилка.");
    } finally {
      setSaving(false);
    }
  }

  // викликається при кліку на кнопку видалення
  async function deleteAccount() {
    // підтвердження від користувача
    if (!account || !window.confirm(`Видалити акаунт «${account.login}»?`))
      return;

    setDeleting(true);
    setError("");

    try {
      // запит видалення
      const response = await api.delete("/api/staff/accounts/{id}", {
        path: { id: account.id },
        withResponse: true,
      });

      // обробка неуспішної відповіді
      if (!response.ok) {
        setError("Не вдалося видалити акаунт.");
        return;
      }

      // викликаємо callback функції, якщо вони є
      onAccountUpdated?.(null);
      onWorkerUpdated?.({ ...worker, account: null });

      // обробка помилок
    } catch (deleteError) {
      console.error(deleteError);
      setError("Під час видалення акаунта виникла помилка.");
    } finally {
      setDeleting(false);
    }
  }

  // викликається при кліку на кнопку видалення працівника
  async function deleteWorker() {
    if (account) {
      setError("Спочатку видаліть акаунт працівника.");
      return;
    }
    if (
      !window.confirm(
        `Видалити працівника ${worker.first_name} ${worker.second_name}?`,
      )
    )
      return;

    setDeleting(true);
    setError("");

    try {
      const response = await api.delete("/api/staff/workers/{id}", {
        path: { id: worker.id },
        withResponse: true,
      });
      if (!response.ok) {
        if (response.status === 403) {
          setError("У вас немає прав на видалення акаунта.");
        } else if (response.status === 404) {
          setError("Акаунт не знайдено.");
        } else if (response.status === 409) {
          setError(
            "Не вдалося видалити працівника. Можливо, він пов’язаний з іншими даними.",
          );
        } else if (response.status === 500) {
          setError("Помилка сервера при збереженні акаунта.");
        } else {
          setError("Не вдалося зберегти зміни до акаунта.");
        }
        return;
      }

      onWorkerDeleted?.(worker.id);
    } catch (deleteError) {
      console.error(deleteError);
      setError("Під час видалення працівника виникла помилка.");
    } finally {
      setDeleting(false);
    }
  }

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
            {account ? (
              <>
                <p className="font-mono text-sm text-slate-500">
                  @{account.login}
                </p>
                {!account.is_active && (
                  <p className="font-black text-red-400">Деактивований</p>
                )}
              </>
            ) : null}
          </div>
        </div>

        {editMode ? (
          <form onSubmit={saveChanges} className="space-y-6 px-6 py-7 sm:px-8">
            <H5>Дані працівника</H5>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="worker-first-name"
                label="Ім'я"
                required
                maxLength={20}
                value={form.first_name}
                onChange={(e) => updateForm("first_name", e.target.value)}
              />
              <Input
                id="worker-second-name"
                label="Прізвище"
                required
                maxLength={20}
                value={form.second_name}
                onChange={(e) => updateForm("second_name", e.target.value)}
              />
              <Input
                id="worker-fathers-name"
                label="По батькові"
                maxLength={20}
                value={form.fathers_name}
                onChange={(e) => updateForm("fathers_name", e.target.value)}
              />
              <Input
                id="worker-birth-date"
                label="Дата народження"
                type="date"
                required
                value={form.date_of_birth}
                onChange={(e) => updateForm("date_of_birth", e.target.value)}
              />
              <Input
                id="worker-phone"
                label="Номер телефону"
                maxLength={20}
                value={form.number}
                onChange={(e) => updateForm("number", e.target.value)}
              />
              <Select
                id="worker-position"
                label="Посада"
                value={form.position_id}
                onChange={(e) => updateForm("position_id", e.target.value)}
              >
                <option value="">Без посади</option>
                {positions.map((position) => (
                  <option key={position.id} value={position.id}>
                    {position.title}
                  </option>
                ))}
              </Select>
              <Select
                id="worker-photo"
                label="Фотографія"
                value={form.photo_id}
                onChange={(e) => updateForm("photo_id", e.target.value)}
              >
                <option value="">Без фото</option>
                {photos.map((photo) => (
                  <option key={photo.id} value={photo.id}>
                    {photo.original_name}
                  </option>
                ))}
              </Select>
            </div>

            {account ? (
              <>
                <H5>Акаунт</H5>
                <Input
                  id="worker-account-login"
                  label="Логін"
                  required
                  maxLength={32}
                  value={form.login}
                  onChange={(e) => updateForm("login", e.target.value)}
                />
                <label className="flex items-center gap-3 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => updateForm("is_active", e.target.checked)}
                  />
                  Акаунт активний
                </label>
                <fieldset className="space-y-3">
                  <legend className="mb-2 text-sm font-semibold text-slate-700">
                    Дозволи
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {permissionFields.map(([field, label]) => (
                      <label
                        key={field}
                        className="flex items-center gap-3 text-sm text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={form.permissions[field]}
                          onChange={(e) =>
                            setForm((current) => ({
                              ...current,
                              permissions: {
                                ...current.permissions,
                                [field]: e.target.checked,
                              },
                            }))
                          }
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            ) : (
              <section className="space-y-4">
                <H5>Акаунт</H5>
                {createAccount ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      id="worker-new-account-login"
                      label="Логін"
                      required
                      minLength={1}
                      maxLength={32}
                      value={form.login}
                      onChange={(e) => updateForm("login", e.target.value)}
                    />
                    <Input
                      id="worker-new-account-password"
                      label="Пароль"
                      type="password"
                      required
                      minLength={1}
                      maxLength={1024}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                ) : (
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={() => setCreateAccount(true)}
                  >
                    Видати акаунт
                  </Button>
                )}
              </section>
            )}

            {error && (
              <p role="alert" className="text-sm text-rose-600">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" color="green" disabled={saving}>
                {saving ? "Збереження…" : "Зберегти"}
              </Button>
              <Button
                type="button"
                color="gray"
                disabled={saving}
                onClick={() => {
                  setForm(getFormState(worker, account));
                  setError("");
                  setCreateAccount(false);
                  setPassword("");
                  setEditMode(false);
                }}
              >
                Скасувати
              </Button>
            </div>
          </form>
        ) : (
          <div className="grid gap-6 px-6 py-7 sm:grid-cols-2 sm:px-8">
            <Info label="Дата народження" value={worker.date_of_birth} />
            <Info
              label="Номер телефону"
              value={worker.number || "Не вказано"}
            />
            <Info
              label="Посада"
              value={worker.position?.title || "Не вказано"}
            />
            {account && (
              <div className="sm:col-span-2">
                <H5 className="text-left">Дозволи</H5>
                {permissionFields.filter(([field, _]) => account[field])
                  .length > 4 && (
                  <p className="text-orange-400 text-right ">
                    With great power comes great responsibility.
                  </p>
                )}
                {permissionFields.some(([field]) => account[field]) ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {permissionFields
                      .filter(([field]) => account[field])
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
            )}
            {error && (
              <p role="alert" className="text-sm text-rose-600 sm:col-span-2">
                {error}
              </p>
            )}
            {(canEdit || canDelete) && (
              <div className="flex flex-wrap gap-3 sm:col-span-2">
                {canEdit && (
                  <Button onClick={() => setEditMode(true)}>Редагувати</Button>
                )}
                {canEdit && !account && (
                  <Button
                    color="green"
                    onClick={() => {
                      setForm(getFormState(worker, account));
                      setCreateAccount(true);
                      setEditMode(true);
                    }}
                  >
                    Видати акаунт
                  </Button>
                )}
                {canDelete && account && (
                  <Button
                    color="red"
                    disabled={deleting}
                    onClick={deleteAccount}
                  >
                    {deleting ? "Видалення…" : "Видалити акаунт"}
                  </Button>
                )}
                {canDelete && (
                  <Button
                    color="red"
                    disabled={deleting || account !== null}
                    onClick={deleteWorker}
                  >
                    {deleting ? "Видалення…" : "Видалити працівника"}
                  </Button>
                )}
                {canDelete && account && (
                  <p className="w-full text-sm text-slate-500">
                    Для видалення працівника спершу видаліть його акаунт.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

// компонент для відображення інформації в одному вигляді
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 font-medium text-slate-900">{value}</p>
    </div>
  );
}

export default AccountWorker;
