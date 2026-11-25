# Веб-сайт та база даних

Для запуску треба docker та docker compose.

## Запуск

```bash
sudo systemctl start docker
docker compose up
```

## TODO: ТУТ МАЄ БУТИ ЗОЛОТО ПОЛУБОТКА

## TODO: If a user enters the wrong password five times, the account locks

## Використані бібліотеки та фреймворки

- **FastAPI**: для побудова асинхронного HTTP API сервера
- - **Uvicorn**: запуск сервера FastAPI
- **Pydantic**: валідація HTTP запитів та відповідей
- **SQLAlchemy**: робота з базою даних MySQL
- **pwdlib**: для хешування паролю за алгоритмом **Argon2id**

## Маршрути API

Є два головні типи маршрутів:

- `/api/staff` - тільки для авторизованих працівників музею
- `/api/public` - доступно публічно для всіх
