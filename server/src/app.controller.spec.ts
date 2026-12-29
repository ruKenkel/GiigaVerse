import { Test, TestingModule } from '@nestjs/testing';
import { BooksController } from './books/books.controller.js';
import { BooksService } from './books/books.service.js';

describe('BooksController', () => {
  let controller: BooksController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [BooksService],
    }).compile();

    controller = module.get(BooksController);
  });

  it('returns the collection from the service', () => {
    expect(controller.findAll()).toEqual([]);
  });

  it('creates and returns a book through the service', () => {
    const book = controller.create({ title: 'Преступление и наказание', author: 'Фёдор Достоевский' });

    expect(book).toMatchObject({ id: 1, title: 'Преступление и наказание' });
    expect(controller.findAll()).toEqual([book]);
  });
});
