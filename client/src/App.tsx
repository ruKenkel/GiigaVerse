import { useCallback, useEffect, useState } from 'react';
import { LibraryBig } from 'lucide-react';
import { createBook, getBooks } from '@/api/books';
import { BookForm } from '@/components/BookForm';
import { BookList } from '@/components/BookList';
import type { Book, CreateBookInput } from '@/types/book';

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadBooks = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    try {
      const serverBooks = await getBooks();
      setBooks(serverBooks);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Неизвестная ошибка загрузки.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  const handleCreate = useCallback(async (input: CreateBookInput) => {
    const newBook = await createBook(input);
    setBooks((current) => [...current, newBook]);
    return newBook;
  }, []);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-5 sm:px-6 lg:px-8">
          <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <LibraryBig className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none">Полка прочитанного</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-widest text-muted-foreground">Личная библиотека</p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-12 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-8 lg:py-20">
        <section aria-labelledby="add-book-heading">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Читать. Запоминать. Возвращаться.</p>
          <h1 id="add-book-heading" className="mt-4 max-w-lg font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Сохраняйте книги, которые стали частью вас
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Небольшой журнал прочитанного без регистрации и лишних оценок. Только название, автор и ваш личный список.
          </p>
          <BookForm onCreate={handleCreate} />
        </section>

        <section aria-label="Прочитанные книги" className="lg:pt-3">
          <BookList books={books} isLoading={isLoading} error={loadError} onRetry={() => void loadBooks()} />
        </section>
      </main>

      <footer className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm leading-relaxed text-muted-foreground sm:px-6 lg:px-8">
          Записи хранятся в памяти NestJS и очищаются после перезапуска сервера.
        </p>
      </footer>
    </div>
  );
}
