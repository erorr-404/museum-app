<?php

define('BASE_PATH', dirname(__DIR__));

require_once BASE_PATH . '/app/Core/Database.php';
require_once BASE_PATH . '/app/Models/Exhibit.php';

$routes = [
  '/'             => ['Головна', 'index'],
  '/exhibits'     => ['Експонати', 'exhibits'],
  '/exhibitions'  => ['Виставки', 'exhibitions'],
  '/workers'      => ['Працівники', 'workers'],
  '/tickets'      => ['Квитки', 'tickets'],
  // '/restorations' => ['Реставрації', 'restorations'],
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

  $viewFile = BASE_PATH . '/views/pages/' . $view . '.php';
} elseif (preg_match('~^/exhibits/([^/]+)$~', $path, $matches)) {
  $inventoryNumber = rawurldecode($matches[1]);
  $exhibit = (new ExhibitModel(\App\Core\Database::connect()))->find($inventoryNumber);

  if ($exhibit !== null) {
    $title = $exhibit->title;
    $viewFile = BASE_PATH . '/views/pages/exhibit.php';
  } else {
    http_response_code(404);
    $title = 'Помилка 404';
    $error = 'Експонат не знайдено.';
    $error_code = '404';
    $viewFile = BASE_PATH . '/views/pages/error.php';
  }
} else {
  http_response_code(404);
  $title = 'Помилка 404';
  $error = 'Сторінку не знайдено.';
  $error_code = '404';

  $viewFile = BASE_PATH . '/views/pages/error.php';
}

// Відображення сторінки
require BASE_PATH . '/views/layout/main.php';
