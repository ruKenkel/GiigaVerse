import { useRef, useState, type FormEvent } from 'react';
import { BookPlus, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Book, CreateBookInput } from '@/types/book';

interface BookFormProps {
  onCreate: (input: CreateBookInput) => Promise<Book>;
}

interface FieldErrors {
  title?: string;
  author?: string;
}

export function BookForm({ onCreate }: BookFormProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError('');
    setSuccessMessage('');

    const errors: FieldErrors = {};
    if (!title.trim()) errors.title = 'Введите название книги.';
    if (!author.trim()) errors.author = 'Введите имя автора.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const book = await onCreate({ title, author });
      setTitle('');
      setAuthor('');
      setSuccessMessage(`«${book.title}» добавлена в коллекцию.`);
      titleInputRef.current?.focus();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Не удалось добавить книгу.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5" aria-label="Добавление книги">
      <div className="space-y-2">
        <Label htmlFor="book-title" className="text-base">Название книги</Label>
        <Input
          ref={titleInputRef}
          id="book-title"
          name="title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setFieldErrors((current) => ({ ...current, title: undefined }));
            setSubmitError('');
          }}
          placeholder="Например, «Маленький принц»"
          autoComplete="off"
          maxLength={120}
          readOnly={isSubmitting}
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={fieldErrors.title ? 'title-error' : undefined}
          className="h-12 rounded-xl bg-card px-4 text-base"
        />
        {fieldErrors.title && (
          <p id="title-error" role="alert" className="text-sm font-medium text-destructive">
            {fieldErrors.title}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="book-author" className="text-base">Автор</Label>
        <Input
          id="book-author"
          name="author"
          value={author}
          onChange={(event) => {
            setAuthor(event.target.value);
            setFieldErrors((current) => ({ ...current, author: undefined }));
            setSubmitError('');
          }}
          placeholder="Антуан де Сент-Экзюпери"
          autoComplete="off"
          maxLength={80}
          readOnly={isSubmitting}
          aria-invalid={Boolean(fieldErrors.author)}
          aria-describedby={fieldErrors.author ? 'author-error' : undefined}
          className="h-12 rounded-xl bg-card px-4 text-base"
        />
        {fieldErrors.author && (
          <p id="author-error" role="alert" className="text-sm font-medium text-destructive">
            {fieldErrors.author}
          </p>
        )}
      </div>

      {submitError && (
        <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {submitError} Запись не добавлена.
        </div>
      )}

      <div aria-live="polite">
        {successMessage && <p className="text-sm font-medium text-primary">{successMessage}</p>}
      </div>

      <Button type="submit" disabled={isSubmitting} className="h-12 w-full cursor-pointer rounded-full text-base">
        {isSubmitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <BookPlus aria-hidden="true" />}
        {isSubmitting ? 'Добавляем…' : 'Добавить на полку'}
      </Button>
    </form>
  );
}
