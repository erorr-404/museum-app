
<?php

define('BASE_PATH', dirname(__DIR__));

require_once BASE_PATH . '/config/database.php';

$routes = [
  '/'             => ['Головна', 'index'],
  '/exhibits'     => ['Експонати', 'exhibits'],
  '/exhibitions'  => ['Виставки', 'exhibitions'],
  '/workers'      => ['Працівники', 'workers'],
  '/tickets'      => ['Квитки', 'tickets'],
  '/restorations' => ['Реставрації', 'restorations'],
];

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';

// Підтримка старих URL із розширенням .php
if ($path === '/index.php') {
  $path = '/';
} elseif (str_ends_with($path, '.php')) {
  $path = substr($path, 0, -4);
}

// Визначення сторінки
if (isset($routes[$path])) {
  [$title, $view] = $routes[$path];

  $viewFile = BASE_PATH . '/views/' . $view . '.php';
} else {
  $title = 'Помилка 404';
  $error = 'Сторінку не знайдено.';
  $error_code = '404';

  $viewFile = BASE_PATH . '/views/error.php';
}

// Відображення сторінки
require BASE_PATH . '/views/layout/main.php';
