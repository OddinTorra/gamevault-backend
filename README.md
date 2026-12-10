# GameVault

![CI/CD](https://github.com/OddinTorra/gamevault-backend/actions/workflows/ci-cd.yml/badge.svg)
![Node.js](https://img.shields.io/badge/Node.js-24-green)
![Express](https://img.shields.io/badge/Express-5-black)
![Docker](https://img.shields.io/badge/Docker-ready-blue)
![OpenAPI](https://img.shields.io/badge/OpenAPI-3.0-green)

GameVault - REST API для управления персональной коллекцией видеоигр.

Проект разработан в рамках лабораторной работы 6 по дисциплине Основы DevOps.

## Возможности

- Добавление игр в коллекцию
- Просмотр списка игр
- Получение игры по идентификатору
- Поиск по названию, жанру и платформе
- Редактирование информации об играх
- Удаление игр
- Выставление оценок от 0 до 10
- Отслеживание статуса прохождения
- Проверка корректности входных данных

## Технологии

- Node.js
- Express.js
- JavaScript
- JSON
- Docker
- Supertest
- GitHub Actions
- GitHub Container Registry
- GitHub Pages
- OpenAPI и Swagger UI

## API

| Метод | Маршрут | Описание |
|---|---|---|
| GET | /health | Проверка состояния сервера |
| GET | /api/games | Получение списка игр |
| GET | /api/games?q=RPG | Поиск игр |
| GET | /api/games/:id | Получение игры по ID |
| POST | /api/games | Добавление игры |
| PUT | /api/games/:id | Обновление игры |
| DELETE | /api/games/:id | Удаление игры |

## Документация

[Swagger UI](https://oddintorra.github.io/gamevault-backend/)

Для выполнения запросов через Swagger UI необходимо запустить сервер.

## Локальный запуск

```bash
npm ci
npm start
```

Сервер доступен по адресу http://localhost:3000

## Запуск через Docker

```bash
docker pull ghcr.io/oddintorra/gamevault-backend:latest

docker run -d \
  --name gamevault \
  -p 127.0.0.1:3001:3000 \
  -v gamevault_data:/app/data \
  ghcr.io/oddintorra/gamevault-backend:latest
```

Проверка работоспособности:

```bash
curl http://localhost:3001/health
```

## Тестирование

```bash
npm ci
npm test
```

Проект содержит 9 автоматических тестов, проверяющих основные функции API и обработку ошибок.

## CI/CD

GitHub Actions обеспечивает автоматизацию следующих процессов:

- Запуск тестов при создании Pull Request
- Запуск тестов при изменении ветки main
- Сборка и публикация Docker-образа в GHCR
- Публикация документации в GitHub Pages

## Хранение данных

Данные сохраняются в JSON-файле.
При запуске через Docker используется постоянный том.

## Автор

[OddinTorra](https://github.com/OddinTorra)

## CI/CD

Automated tests run on push and pull request.
