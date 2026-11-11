<?php

use App\Core\Database;

$db = Database::connect();
$exhibit_model = new ExhibitModel($db);
$allExhibits = $exhibit_model->all();
?>


<ul class="nav nav-tabs" id="demoTab" role="tablist">
  <li class="nav-item" role="presentation">
    <button class="nav-link active" id="exhibits-tab" data-bs-toggle="tab" data-bs-target="#exhibits-tab-cont" type="button" role="tab">
      Експонати
    </button>
  </li>
  <li class="nav-item" role="presentation">
    <button class="nav-link" id="restorations" data-bs-toggle="tab" data-bs-target="#restorations-tab-cont" type="button" role="tab">
      Реставрації
    </button>
  </li>
</ul>
<div class="tab-content border border-top-0 p-3 mb-4">
  <div class="tab-pane fade active show" id="exhibits-tab-cont" role="tabpanel" aria-labelledby="exhibits-tab" tabindex="0">
    <?php include BASE_PATH . '/views/components/exhibits/exhibits_table.php' ?>
  </div>
  <div class="tab-pane fade" id="restorations-tab-cont" role="tabpanel">
    <?php include BASE_PATH . '/views/components/restorations/restorations_table.php' ?>
  </div>
</div>

<script id="exhibits-data" type="application/json">
  <?= json_encode(
    $allExhibits,
    JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
      | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR
  ) ?>
</script>
<script src="/js/exhibits.js" defer></script>