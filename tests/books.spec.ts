import { expect, test } from '@playwright/test';

test('базовые сценарии, дополнения и адаптивная вёрстка', async ({ page }) => {
  const consoleErrors: string[] = [];
  const notFoundResponses: string[] = [];
  let requestCount = 0;

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('request', () => requestCount++);
  page.on('response', (response) => {
    if (response.status() === 404) notFoundResponses.push(response.url());
  });

  const delayedGet = async (route: import('@playwright/test').Route) => {
    if (route.request().method() === 'GET') {
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
    await route.continue();
  };
  await page.route('**/api/books', delayedGet);

  await page.goto('/');
  await expect(page.getByText('Загружаем вашу полку…')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Здесь пока тихо' })).toBeVisible();
  await page.unroute('**/api/books', delayedGet);

  const submit = page.getByRole('button', { name: 'Добавить на полку' });
  const titleInput = page.getByLabel('Название книги', { exact: true });
  const authorInput = page.getByLabel('Автор', { exact: true });

  await authorInput.fill('Любой автор');
  await submit.click();
  await expect(page.getByText('Введите название книги.')).toBeVisible();
  await titleInput.fill('   ');
  await submit.click();
  await expect(page.getByText('Введите название книги.')).toBeVisible();
  await expect(page.getByTestId('book-item')).toHaveCount(0);

  const directPostResults = await page.evaluate(async () => {
    const results = [];
    for (const title of ['', '   ']) {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, author: 'Любой автор' }),
      });
      results.push({ title, status: response.status });
    }
    const list = await (await fetch('/api/books')).json();
    return { results, list };
  });
  expect(directPostResults.results.map((result) => result.status)).toEqual([400, 400]);
  expect(directPostResults.list).toEqual([]);
  expect(consoleErrors).toHaveLength(2);
  expect(consoleErrors.every((message) => message.includes('400 (Bad Request)'))).toBe(true);
  consoleErrors.length = 0;

  await titleInput.fill('Мастер и Маргарита');
  await authorInput.fill('Михаил Булгаков');
  const firstPost = page.waitForResponse((response) =>
    response.url().endsWith('/api/books') && response.request().method() === 'POST',
  );
  await submit.click();
  expect((await firstPost).status()).toBe(201);
  await expect(page.getByTestId('book-item')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Мастер и Маргарита', exact: true })).toBeVisible();
  await expect(titleInput).toBeFocused();
  await expect(page.getByText('«Мастер и Маргарита» добавлена в коллекцию.')).toBeVisible();

  await titleInput.fill('1984');
  await authorInput.fill('Джордж Оруэлл');
  await submit.click();
  await expect(page.getByTestId('book-item')).toHaveCount(2);
  await expect(page.getByTestId('book-item').first()).toContainText('1984');
  await expect(page.getByText('2 книги', { exact: true })).toBeVisible();

  await page.getByLabel('Поиск по названию или автору').fill('булгаков');
  await expect(page.getByTestId('book-item')).toHaveCount(1);
  await expect(page.getByTestId('book-item').first()).toContainText('Мастер и Маргарита');
  await expect(page.getByText('Найдено: 1 из 2')).toBeVisible();
  await page.getByLabel('Поиск по названию или автору').fill('нет такой книги');
  await expect(page.getByRole('heading', { name: 'Ничего не найдено' })).toBeVisible();
  await page.getByLabel('Поиск по названию или автору').fill('');

  await page.getByLabel('Сортировка книг').selectOption('oldest');
  await expect(page.getByTestId('book-item').first()).toContainText('Мастер и Маргарита');
  await page.getByLabel('Сортировка книг').selectOption('title');
  await expect(page.getByTestId('book-item').first()).toContainText('1984');
  await page.getByLabel('Сортировка книг').selectOption('newest');

  const repeatedGet = page.waitForResponse((response) =>
    response.url().endsWith('/api/books') && response.request().method() === 'GET',
  );
  await page.reload();
  const repeatedGetResponse = await repeatedGet;
  const repeatedBooks = await repeatedGetResponse.json();
  expect(repeatedBooks).toHaveLength(2);
  expect(repeatedBooks.map((book: { title: string }) => book.title)).toContain('Мастер и Маргарита');
  await expect(page.getByTestId('book-item')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Мастер и Маргарита', exact: true })).toBeVisible();
  await page.screenshot({ path: 'test-results/desktop.png', fullPage: true });

  expect(consoleErrors).toEqual([]);
  expect(notFoundResponses).toEqual([]);

  await page.setViewportSize({ width: 375, height: 812 });
  await expect(submit).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });

  const failedPost = async (route: import('@playwright/test').Route) => {
    if (route.request().method() === 'POST') await route.abort('failed');
    else await route.continue();
  };
  await page.route('**/api/books', failedPost);
  await titleInput.fill('Книга без сохранения');
  await authorInput.fill('Тестовый автор');
  await submit.click();
  await expect(page.getByRole('alert').filter({ hasText: 'Сервер недоступен' })).toBeVisible();
  await expect(page.getByTestId('book-item')).toHaveCount(2);
  await page.unroute('**/api/books', failedPost);

  const failedGet = async (route: import('@playwright/test').Route) => {
    if (route.request().method() === 'GET') await route.abort('failed');
    else await route.continue();
  };
  await page.route('**/api/books', failedGet);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Не удалось загрузить книги' })).toBeVisible();
  await page.unroute('**/api/books', failedGet);
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(page.getByTestId('book-item')).toHaveCount(2);

  console.log(`Проверено HTTP-запросов страницы: ${requestCount}`);
});
