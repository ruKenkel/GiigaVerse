import type { Book, CreateBookInput } from '@/types/book';

const BOOKS_URL = '/api/books';
const NETWORK_ERROR = 'Сервер недоступен. Запустите NestJS и повторите попытку.';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch {
    throw new Error(NETWORK_ERROR);
  }

  if (!response.ok) {
    let message = `Ошибка сервера: ${response.status}`;

    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (typeof body.message === 'string') {
        message = body.message;
      } else if (Array.isArray(body.message)) {
        message = body.message.join(' ');
      }
    } catch {
      // Keep the HTTP status when the server did not return JSON.
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function getBooks(): Promise<Book[]> {
  return request<Book[]>(BOOKS_URL);
}

export function createBook(input: CreateBookInput): Promise<Book> {
  return request<Book>(BOOKS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}
