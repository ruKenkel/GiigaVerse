import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Books API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns the server collection on GET /books', async () => {
    await request(app.getHttpServer()).get('/books').expect(200).expect([]);
  });

  it('creates a book on POST and returns it on the next GET', async () => {
    const response = await request(app.getHttpServer())
      .post('/books')
      .send({ title: '  1984  ', author: ' Джордж Оруэлл ' })
      .expect(201);

    expect(response.body).toMatchObject({ id: 1, title: '1984', author: 'Джордж Оруэлл' });

    await request(app.getHttpServer())
      .get('/books')
      .expect(200)
      .expect((getResponse) => {
        expect(getResponse.body).toEqual([response.body]);
      });
  });

  it.each(['', '   '])('rejects title %j with 400 and preserves the list', async (title) => {
    await request(app.getHttpServer())
      .post('/books')
      .send({ title, author: 'Автор' })
      .expect(400);

    await request(app.getHttpServer()).get('/books').expect(200).expect([]);
  });
});
