# Taskwave

Канбан-доска для командной работы над задачами — открытая альтернатива Trello, где возможности вроде истории изменений, ролей и уведомлений доступны без платной подписки.

Веб-приложение на Next.js: доски, колонки-статусы, задачи с тегами, участники с ролями, лог всех изменений и уведомления.

## Что умеет

- **Доски и задачи** — публичные и приватные доски, задачи с описанием, порядком и перетаскиванием между статусами.
- **Кастомные статусы** — не только «To Do / Done»: любые колонки со своим цветом и порядком, флаг «завершающего» статуса.
- **Теги** — цветные метки на уровне доски для группировки задач.
- **Роли и права доступа** — `OWNER` / `ADMIN` / `MEMBER` / `VIEWER`. Правила описаны в `src/lib/permissions.ts` и дублируются проверками на сервере.
- **История изменений** — каждое изменение поля задачи пишется в `TaskHistory`: кто, что, когда, из чего во что. Есть история по задаче и по всей доске.
- **Уведомления** — события по доске попадают в ленту уведомлений пользователя с счётчиком непрочитанного.
- **GitHub-ссылки** — привязка pull request к задаче с опцией автозакрытия (модель `GitHubLink`).
- **Тёмная тема** — через `next-themes`.

## Стек

| Слой | Технологии |
| --- | --- |
| Фреймворк | Next.js 14 (App Router), React 18, TypeScript |
| Стили | Tailwind CSS, Radix UI, lucide-react, shadcn-подобные компоненты в `src/components/ui` |
| Данные | Prisma 5 + SQLite (`prisma/schema.prisma`) |
| Аутентификация | NextAuth (Credentials + GitHub OAuth), JWT-сессии, bcrypt |
| Валидация | Zod (`src/lib/validations.ts`) |
| Прочее | socket.io (заготовка для realtime), react-hot-toast |

## Структура

```
src/
  app/
    page.tsx              лендинг
    auth/signin/          вход и регистрация
    boards/               список досок
    boards/[boardId]/     доска с колонками и задачами
    api/                  REST-роуты (boards, tasks, statuses, members,
                          history, notifications, tags, auth)
  components/
    board/                колонки, карточки задач, диалоги (задача, участники,
                          история, уведомления, статусы, удаление доски)
    layout/               навбар, провайдеры, переключатель темы
    ui/                   базовые UI-примитивы
  hooks/use-board.ts      вся загрузка данных и мутации доски
  lib/                    prisma-клиент, auth, api-клиент, типы, права, схемы
prisma/
  schema.prisma           модели данных
  seed.ts                 демо-данные
```

Страницы держатся «тонкими»: состояние и запросы доски живут в хуке `useBoard`, компоненты остаются презентационными.

## Быстрый старт

```bash
npm install
cp .env .env.local        # при необходимости поправьте переменные
npm run db:push           # создать схему в SQLite
npm run db:seed           # залить демо-данные
npm run dev               # http://localhost:3000
```

### Переменные окружения

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."     # обязательно заменить в проде
GITHUB_ID=""              # опционально, для входа через GitHub
GITHUB_SECRET=""
```

### Демо-аккаунты (после `db:seed`)

| Email | Пароль | Роль |
| --- | --- | --- |
| alice@example.com | password123 | Owner |
| bob@example.com | password123 | Admin |
| carol@example.com | password123 | Member |

## Скрипты

| Команда | Описание |
| --- | --- |
| `npm run dev` | Дев-сервер |
| `npm run build` / `npm start` | Продакшн-сборка и запуск |
| `npm run lint` | ESLint (next lint) |
| `npm run db:generate` | Сгенерировать Prisma Client |
| `npm run db:push` | Применить схему к БД |
| `npm run db:seed` | Демо-данные |
| `npm run db:reset` | Сбросить БД |
| `npm run db:studio` | Prisma Studio |

## Статус

Проект в разработке (`0.1.0`). SQLite и секрет из `.env` рассчитаны на локальную работу — для продакшна нужно сменить `NEXTAUTH_SECRET` и, скорее всего, перейти на PostgreSQL (меняется `datasource db` в `prisma/schema.prisma`). Пакеты socket.io подключены, но realtime-канал ещё не задействован — уведомления подтягиваются запросами.
