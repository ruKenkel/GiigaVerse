import { useMemo, useState } from 'react';
import { BookOpen, LoaderCircle, RotateCcw, Search, ServerCrash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Book } from '@/types/book';

type SortMode = 'newest' | 'oldest' | 'title';

interface BookListProps {
  books: Book[];
  isLoading: boolean;
  error: string;
  onRetry: () => void;
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function formatBookCount(count: number): string {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return `${count} книг`;
  if (last === 1) return `${count} книга`;
  if (last >= 2 && last <= 4) return `${count} книги`;
  return `${count} книг`;
}

export function BookList({ books, isLoading, error, onRetry }: BookListProps) {
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  const visibleBooks = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
    const filtered = books.filter((book) =>
      `${book.title} ${book.author}`.toLocaleLowerCase('ru-RU').includes(normalizedQuery),
    );

    return [...filtered].sort((a, b) => {
      if (sortMode === 'title') return a.title.localeCompare(b.title, 'ru');
      if (sortMode === 'oldest') return a.id - b.id;
      return b.id - a.id;
    });
  }, [books, query, sortMode]);

  if (isLoading) {
    return (
      <div role="status" className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
        <LoaderCircle className="size-8 animate-spin text-primary" aria-hidden="true" />
        <p className="font-medium">Загружаем вашу полку…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
        <ServerCrash className="size-9 text-destructive" aria-hidden="true" />
        <div>
          <h2 className="font-display text-2xl font-bold">Не удалось загрузить книги</h2>
          <p className="mt-2 text-muted-foreground">{error}</p>
        </div>
        <Button type="button" variant="outline" onClick={onRetry} className="h-11 cursor-pointer rounded-full px-5">
          <RotateCcw aria-hidden="true" />
          Повторить загрузку
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight">Ваша коллекция</h2>
          <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
            {query ? `Найдено: ${visibleBooks.length} из ${books.length}` : formatBookCount(books.length)}
          </p>
        </div>
      </div>

      {books.length > 0 && (
        <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
          <div className="relative">
            <Label htmlFor="book-search" className="sr-only">Поиск по названию или автору</Label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="book-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Название или автор"
              className="h-12 rounded-xl bg-card pl-11 pr-4 text-base"
            />
          </div>
          <div>
            <Label htmlFor="book-sort" className="sr-only">Сортировка книг</Label>
            <select
              id="book-sort"
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              className="h-12 w-full cursor-pointer rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none transition-[border-color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              <option value="title">По названию</option>
            </select>
          </div>
        </div>
      )}

      {books.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 border-b border-border py-10 text-center">
          <BookOpen className="size-10 text-primary" aria-hidden="true" />
          <div>
            <h3 className="font-display text-2xl font-bold">Здесь пока тихо</h3>
            <p className="mt-2 max-w-80 text-muted-foreground">Добавьте первую прочитанную книгу через форму.</p>
          </div>
        </div>
      ) : visibleBooks.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-2 border-b border-border py-10 text-center">
          <Search className="size-8 text-muted-foreground" aria-hidden="true" />
          <h3 className="font-display text-xl font-bold">Ничего не найдено</h3>
          <p className="text-muted-foreground">Попробуйте изменить поисковый запрос.</p>
        </div>
      ) : (
        <ul className="mt-4" aria-label="Список прочитанных книг">
          {visibleBooks.map((book) => (
            <li key={book.id} data-testid="book-item" className="group flex gap-4 border-b border-border py-5 last:border-b-0">
              <BookOpen className="mt-1 size-5 shrink-0 text-primary transition-transform duration-200 group-hover:-rotate-6" aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="break-words font-display text-xl font-bold leading-snug">{book.title}</h3>
                <p className="mt-1 break-words text-muted-foreground">{book.author}</p>
                <time dateTime={book.createdAt} className="mt-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Добавлено {dateFormatter.format(new Date(book.createdAt))}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
