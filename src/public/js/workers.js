(() => {
  const container = document.querySelector("#workers-table");
  const dataElement = document.querySelector("#workers-data");
  if (!container || !dataElement) return;

  new Tabulator(container, {
    data: JSON.parse(dataElement.textContent),
    index: "id",
    layout: "fitColumns",
    placeholder: "Працівників не знайдено",
    pagination: true,
    paginationMode: "local",
    paginationSize: 10,
    paginationSizeSelector: [10, 25, 50],
    locale: "uk",
    langs: {
      uk: {
        headerFilters: { default: "Пошук…" },
        pagination: {
          page_size: "Рядків на сторінці",
          page_title: "Сторінка",
          first: "Перша",
          first_title: "Перша сторінка",
          last: "Остання",
          last_title: "Остання сторінка",
          prev: "Назад",
          prev_title: "Попередня сторінка",
          next: "Далі",
          next_title: "Наступна сторінка",
          all: "Усі",
        },
      },
    },
    columnDefaults: {
      headerFilter: "input",
      formatter: "plaintext",
      minWidth: 140,
    },
    columns: [
      { title: "ID", field: "id", sorter: "number", minWidth: 70, width: 80 },
      { title: "Прізвище", field: "surname" },
      { title: "Ім’я", field: "name" },
      { title: "По батькові", field: "fathers_name" },
      { title: "Посада", field: "position_title" },
      { title: "Телефон", field: "phone_number" },
      { title: "Дата народження", field: "date_of_birth", sorter: "string" },
    ],
  });
})();
