(() => {
  const container = document.querySelector("#exhibits-table");
  const dataElement = document.querySelector("#exhibits-data");
  if (!container || !dataElement) return;

  const table = new Tabulator(container, {
    data: JSON.parse(dataElement.textContent),
    index: "inventory_number",
    layout: "fitColumns",
    placeholder: "Експонатів не знайдено",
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
      { title: "Інвентарний номер", field: "inventory_number", minWidth: 180 },
      { title: "Назва", field: "title", minWidth: 200 },
      { title: "Дата отримання", field: "date_received", sorter: "string" },
      { title: "Поточне розташування", field: "current_location_title", minWidth: 200 },
      { title: "Історичний період", field: "historical_period", minWidth: 180 },
      { title: "Метод збереження", field: "preservation_method_title", minWidth: 180 },
      { title: "Відповідальний", field: "responsible_name", minWidth: 200 },
      { title: "Опис", field: "description", visible: false },
      { title: "Примітки щодо збереження", field: "preservation_notes", visible: false },
      { title: "Примітки", field: "notes", visible: false },
    ],
  });

  table.on("rowClick", (_event, row) => {
    const { inventory_number } = row.getData();
    window.location.assign(`/exhibits/${encodeURIComponent(inventory_number)}`);
  });

  document.querySelector("#exhibits-tab")?.addEventListener("shown.bs.tab", () => {
    table.redraw();
  });
})();
