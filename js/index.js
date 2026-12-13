// База публичного API со статьями (v1 и public-api сервером больше не поддерживаются)
const API_URL = 'https://gorest.co.in/public/v2/posts';
// Количество статей на одной странице
const PER_PAGE = 10;

/**
 * Загружает страницу со статьями
 * @param {number} page - Номер страницы
 * @throws {Error} Если сервер ответил кодом, отличным от 200
 * @returns {Promise<{ posts: Object[], pages: number }>} Статьи и общее количество страниц
 */
async function getPostsPage(page) {
  const params = new URLSearchParams({ page: String(page), per_page: String(PER_PAGE) });
  const response = await fetch(`${API_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`сервер ответил кодом ${response.status}`);
  }

  const posts = await response.json();
  const pages = Number(response.headers.get('x-pagination-pages'));

  return { posts, pages: Number.isInteger(pages) && pages > 0 ? pages : 1 };
}

/**
 * Читает номер запрошенной страницы из адресной строки
 * @returns {number} Номер страницы, по умолчанию 1
 */
function getRequestedPage() {
  const page = Number(new URLSearchParams(window.location.search).get('page'));
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/**
 * Создаёт список статей
 * @param {Object[]} posts - Массив статей
 * @returns {HTMLUListElement} Готовый список
 */
function createPostList(posts) {
  const ul = document.createElement('ul');
  ul.classList.add('post-list');

  for (const { id, title } of posts) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.textContent = title;
    link.href = `post.html?post_id=${encodeURIComponent(id)}`;
    li.append(link);
    ul.append(li);
  }

  return ul;
}

/**
 * Создаёт навигацию по страницам со статьями
 * @param {number} currentPage - Номер текущей страницы
 * @param {number} pages - Общее количество страниц
 * @returns {HTMLElement} Блок с заголовком и ссылками на страницы
 */
function createPagination(currentPage, pages) {
  const nav = document.createElement('nav');
  const title = document.createElement('h2');
  const ul = document.createElement('ul');

  title.textContent = 'Страницы статей';
  title.classList.add('mt-5');
  ul.classList.add('pagination-list');

  for (let page = 1; page <= pages; page += 1) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.textContent = String(page);
    link.href = `index.html?page=${page}`;
    if (page === currentPage) link.classList.add('active');
    li.append(link);
    ul.append(li);
  }

  nav.append(title, ul);
  return nav;
}

/**
 * Показывает сообщение об ошибке на странице
 * @param {string} message - Текст сообщения
 */
function showError(message) {
  const paragraph = document.createElement('p');
  paragraph.textContent = message;
  paragraph.classList.add('error');
  document.querySelector('#app').append(paragraph);
}

async function init() {
  const page = getRequestedPage();

  try {
    const { posts, pages } = await getPostsPage(page);
    const app = document.querySelector('#app');
    app.append(createPostList(posts));
    if (pages > 1) app.append(createPagination(page, pages));
  } catch (err) {
    showError(`Не удалось загрузить статьи: ${err.message}.`);
  }
}

init();
