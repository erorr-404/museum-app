<?php

use App\Core\Database;

try {
  $pdo = Database::connect();

  $stmt = $pdo->query("SELECT VERSION() AS version");
  $result = $stmt->fetch();

  $version = $result['version'];
} catch (PDOException $e) {
  http_response_code(500);
  error_log($e->getMessage());
  exit('Помилка підключення до бази даних');
}

?>

<footer class="app-footer">
  <small>Версія MySQL: <?= htmlspecialchars($version, ENT_QUOTES, 'UTF-8') ?> | Версія PHP: <?= phpversion() ?></small>
</footer>