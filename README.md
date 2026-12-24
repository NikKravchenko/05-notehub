# 05-notehub

NoteHub — застосунок для зберігання, створення, видалення і пошуку нотаток на основі [NoteHub API](https://notehub-public.goit.study/api/docs).
Домашнє завдання №5 з курсу «React та клієнтська SPA-архітектура».

## Можливості

- список власних нотаток з пагінацією (React Paginate, 12 нотаток на сторінку);
- відкладений пошук за текстом (use-debounce);
- створення нотатки у модальному вікні через форму Formik з валідацією Yup;
- видалення нотатки;
- серверний стан через TanStack Query: після створення або видалення кеш інвалідується і список оновлюється;
- індикатор завантаження, повідомлення про помилки та порожній результат.

## Технології

React 19, TypeScript, Vite, TanStack Query, axios, Formik, Yup, use-debounce, React Paginate, React Hot Toast, CSS-модулі, modern-normalize, Prettier, Vitest і Testing Library.

## Запуск

1. Отримайте персональний токен у [документації бекенда](https://notehub-public.goit.study/api/docs) (запит `POST /auth` з вашою поштою).
2. Створіть файл `.env` за зразком `.env.example`:

   ```
   VITE_NOTEHUB_TOKEN=ваш_токен
   ```

3. Встановіть залежності й запустіть:

   ```bash
   npm install
   npm run dev
   ```

## Скрипти

| Команда          | Дія                      |
| ---------------- | ------------------------ |
| `npm run dev`    | сервер розробки          |
| `npm run build`  | перевірка типів і збірка |
| `npm test`       | тести                    |
| `npm run lint`   | лінтер                   |
| `npm run format` | форматування Prettier    |

## Деплой

На Vercel змінну `VITE_NOTEHUB_TOKEN` потрібно додати в Settings → Environment Variables.
