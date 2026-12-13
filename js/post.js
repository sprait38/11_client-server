// База публичного API со статьями (v1 и public-api сервером больше не поддерживаются)
const API_URL = 'https://gorest.co.in/public/v2/posts';

/**
 * Загружает JSON по указанному адресу
 * @param {string} url - Адрес запроса
 * @throws {Error} Если сервер ответил кодом, отличным от 200
 * @returns {Promise<Object|Object[]>} Разобранный ответ сервера
 */
async function requestJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`сервер ответил кодом ${response.status}`);
  }

  return response.json();
}

/**
 * Читает идентификатор статьи из адресной строки
 * @returns {string|null} Идентификатор статьи или null, если он не указан или некорректен
 */
function getPostId() {
  const id = new URLSearchParams(window.location.search).get('post_id');
  return id && /^\d+$/.test(id) ? id : null;
}

/**
 * Создаёт блок со статьёй
 * @param {{ title: string, body: string }} post - Данные статьи
 * @returns {HTMLElement} Блок со статьёй
 */
function createPost(post) {
  const article = document.createElement('article');
  const title = document.createElement('h2');
  const body = document.createElement('p');

  title.textContent = post.title;
  body.textContent = post.body;
  article.append(title, body);

  return article;
}

/**
 * Создаёт список комментариев к статье
 * @param {Object[]} comments - Массив комментариев
 * @returns {HTMLElement} Блок с комментариями
 */
function createComments(comments) {
  const section = document.createElement('section');
  const title = document.createElement('h2');
  title.textContent = 'Комментарии';
  title.classList.add('mt-5');
  section.append(title);

  if (comments.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Комментариев пока нет.';
    empty.classList.add('text-muted');
    section.append(empty);
    return section;
  }

  for (const comment of comments) {
    const author = document.createElement('h3');
    const text = document.createElement('p');
    author.textContent = comment.name;
    author.classList.add('mt-4');
    text.textContent = comment.body;
    text.classList.add('text-muted');
    section.append(author, text);
  }

  return section;
}

/**
 * Создаёт ссылку возврата на главную страницу
 * @returns {HTMLAnchorElement} Ссылка на главную страницу
 */
function createBackLink() {
  const link = document.createElement('a');
  link.textContent = 'Вернуться на главную';
  link.href = 'index.html';
  link.classList.add('d-inline-block', 'mt-4');
  return link;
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
  const id = getPostId();
  const app = document.querySelector('#app');

  if (!id) {
    showError('Не указан идентификатор статьи.');
    app.append(createBackLink());
    return;
  }

  try {
    const [post, comments] = await Promise.all([
      requestJson(`${API_URL}/${id}`),
      requestJson(`${API_URL}/${id}/comments`),
    ]);

    document.title = post.title;
    app.append(createPost(post), createComments(comments), createBackLink());
  } catch (err) {
    showError(`Не удалось загрузить статью: ${err.message}.`);
    app.append(createBackLink());
  }
}

init();
