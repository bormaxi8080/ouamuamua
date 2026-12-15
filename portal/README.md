# Portal · Сборка и проверка

Начните в корне проекта. Для сборки используйте Node.js 22.12+ в ветке 22, npm и Python 3.10+. Для тестов нужен Chrome или Chromium. Вне Linux укажите фактический путь к браузеру в CHROME.

```sh
python3 scripts/build.py
npm ci --prefix portal
npm --prefix portal run build
npm --prefix portal run check
python3 scripts/check.py
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm --prefix portal test
git diff --exit-code
```

1. Python пересчитывает таблицы, графики и данные путеводителя. Для пересчёта первичных моделей используйте [отдельное руководство](../analysis/README.md).
2. Astro создаёт статический HTML. Скрипт build.mjs читает локальные Markdown, преобразует внутренние ссылки, собирает данные и компилирует TypeScript с помощью esbuild. DOMPurify очищает разметку глав при выводе. Новые пары статей регистрируйте в groups. Размер выборки для тестов обновляется при добавлении глав.
3. В Git попадают готовые index.html и ресурсы web. GitHub Pages использует корень main. Сборка сработает и на компьютере читателя до публикации. Для просмотра откройте index.html из распакованного архива. Ссылки #pass, #guide, #atlas ведут в прежний explorer.html. Автономные модели остаются в lab.
4. Команда check проверяет типы, внутренние пути и рёбра цитирования. Тесты браузера открывают локальную копию с двумя размерами экрана. Переменная BASE позволяет проверить опубликованную версию. В CI повторная сборка должна оставлять чистый Git.

**English.** Run the commands above from the repository root. Set CHROME to the installed browser executable. GitHub Pages publishes tracked static output directly from main. Keep source Markdown and the generated web bundle in the same commit. Readers need no runtime installation. The hash routes also work over file URLs.

## Поиск

Клавиша / открывает поиск по тексту обеих языковых версий и метаданным каталога. Токены соединены условием «и». Разные апострофы в названии 1I эквивалентны. За пределы каталога поиск не выходит. Отбор по объекту проверяет название и рубрику, поэтому общие обзоры без обозначения в этих полях могут не попасть в выборку. Фильтры экспортируют все отобранные записи. CSV нейтрализует формулы таблиц, JSON сохраняет исходные поля. Закладки, тема и язык хранятся в данном браузере. Если доступ к хранилищу запрещён, закладки живут до перезагрузки страницы.
