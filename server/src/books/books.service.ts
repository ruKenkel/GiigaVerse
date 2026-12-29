import { BadRequestException, Injectable } from '@nestjs/common';
import type { Book } from './book.js';

@Injectable()
export class BooksService {
  private readonly books: Book[] = [];
  private nextId = 1;

  findAll(): Book[] {
    return this.books.map((book) => ({ ...book }));
  }

  create(input: unknown): Book {
    if (typeof input !== 'object' || input === null) {
      throw new BadRequestException('Ожидался JSON-объект с полями title и author.');
    }

    const { title, author } = input as Record<string, unknown>;

    if (typeof title !== 'string' || title.trim().length === 0) {
      throw new BadRequestException('Поле title должно содержать непустое название.');
    }

    if (typeof author !== 'string' || author.trim().length === 0) {
      throw new BadRequestException('Поле author должно содержать непустое имя автора.');
    }

    const normalizedTitle = title.trim();
    const normalizedAuthor = author.trim();

    if (normalizedTitle.length > 120 || normalizedAuthor.length > 80) {
      throw new BadRequestException('Название должно быть не длиннее 120 символов, автор — 80.');
    }

    const book: Book = {
      id: this.nextId++,
      title: normalizedTitle,
      author: normalizedAuthor,
      createdAt: new Date().toISOString(),
    };

    this.books.push(book);
    return { ...book };
  }
}
