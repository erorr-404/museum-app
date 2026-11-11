<?php
$escape = static fn (?string $value): string => htmlspecialchars(
  $value ?? '—',
  ENT_QUOTES | ENT_SUBSTITUTE,
  'UTF-8'
);

$fields = [
  'Інвентарний номер' => $exhibit->inventory_number,
  'Назва' => $exhibit->title,
  'Дата отримання' => $exhibit->date_received,
  'Поточне розташування' => $exhibit->current_location_title,
  'Історичний період' => $exhibit->historical_period,
  'Метод збереження' => $exhibit->preservation_method_title,
  'Відповідальний' => $exhibit->responsible_name,
  'Опис' => $exhibit->description,
  'Примітки щодо збереження' => $exhibit->preservation_notes,
  'Примітки' => $exhibit->notes,
];
?>

<a href="/exhibits" class="btn btn-outline-secondary mb-3">Назад до експонатів</a>
<div class="card">
  <div class="card-header">
    <h3 class="card-title"><?= $escape($exhibit->title) ?></h3>
  </div>
  <div class="card-body">
    <dl class="row mb-0">
      <?php foreach ($fields as $label => $value): ?>
        <dt class="col-sm-4"><?= $escape($label) ?></dt>
        <dd class="col-sm-8"><?= nl2br($escape($value)) ?></dd>
      <?php endforeach; ?>
    </dl>
  </div>
</div>
