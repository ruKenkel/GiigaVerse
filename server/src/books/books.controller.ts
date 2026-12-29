import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import type { Book } from './book.js';
import { BooksService } from './books.service.js';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(): Book[] {
    return this.booksService.findAll();
  }

  @Post()
  @HttpCode(201)
  create(@Body() input: unknown): Book {
    return this.booksService.create(input);
  }
}
