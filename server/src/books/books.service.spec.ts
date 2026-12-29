import { BadRequestException } from '@nestjs/common';
import { BooksService } from './books.service.js';

describe('BooksService', () => {
  let service: BooksService;

  beforeEach(() => {
    service = new BooksService();
  });

  it('returns an empty collection initially', () => {
    expect(service.findAll()).toEqual([]);
  });

  it('trims values and returns the created book', () => {
    const book = service.create({ title: '  Мастер и Маргарита  ', author: ' Михаил Булгаков ' });

    expect(book).toMatchObject({
      id: 1,
      title: 'Мастер и Маргарита',
      author: 'Михаил Булгаков',
    });
    expect(book.createdAt).toEqual(expect.any(String));
    expect(service.findAll()).toEqual([book]);
  });

  it.each(['', '   '])('rejects an empty title %j without changing the list', (title) => {
    expect(() => service.create({ title, author: 'Автор' })).toThrow(BadRequestException);
    expect(service.findAll()).toEqual([]);
  });

  it.each(['', '   '])('rejects an empty author %j without changing the list', (author) => {
    expect(() => service.create({ title: 'Книга', author })).toThrow(BadRequestException);
    expect(service.findAll()).toEqual([]);
  });

  it('rejects malformed input', () => {
    expect(() => service.create(null)).toThrow(BadRequestException);
    expect(() => service.create({ title: 'Книга' })).toThrow(BadRequestException);
    expect(service.findAll()).toEqual([]);
  });
});
