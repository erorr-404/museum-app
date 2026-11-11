<?php

use App\Core\Database;

require_once BASE_PATH . '/app/Models/Worker.php';

$workers = (new WorkerModel(Database::connect()))->all();
?>

<h1>Працівники</h1>
<div class="card">
  <div class="card-body">
    <div id="workers-table" aria-label="Працівники музею"></div>
  </div>
</div>

<script id="workers-data" type="application/json">
<?= json_encode(
    $workers,
    JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
    | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR
) ?>
</script>
<script src="/js/workers.js" defer></script>
