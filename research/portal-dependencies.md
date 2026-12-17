# Зависимости портала · Portal dependencies

[О проекте](https://bormaxi8080.github.io/ouamuamua/#about) · [Состав сборки в JSON](../web/dependencies.json) · [Команды сборки](../portal/README.md) · [Автоматические проверки](../.github/workflows/check.yml)

## Что изменилось

На 17 декабря 2026 года по UTC полный аудит npm для [исходной версии 2.19.0](https://github.com/bormaxi8080/ouamuamua/blob/v2.19.0/portal/package-lock.json) отметил шесть пакетов. После перехода на статический шаблон и обновления esbuild оба запуска аудита вернули ноль известных уязвимостей. Это результат для определённого дерева зависимостей и базы предупреждений на дату проверки.

| Показатель | До изменения | После изменения |
|---|---:|---:|
| Прямые зависимости, включая разработку | 8 | 7 |
| Записи пакетов в lock-файле без корня | 336 | 35 |
| Пакеты с замечаниями npm | 6 | 0 |
| Критический уровень | 1 | 0 |
| Высокий уровень | 1 | 0 |
| Средний уровень | 3 | 0 |
| Низкий уровень | 1 | 0 |

Каждая запись учтена по наивысшему уровню, который npm присвоил пакету, включая унаследованные замечания. В исходном ответе 15 разных идентификаторов GHSA. Число записей lock-файла включает платформенные варианты, поэтому на конкретной машине устанавливается меньше пакетов.

## Где проходила граница риска

GitHub Pages публикует готовые файлы из main. В старой [конфигурации](https://github.com/bormaxi8080/ouamuamua/blob/v2.19.0/portal/astro.config.mjs) Astro создавал одну статическую страницу. В [шаблоне](https://github.com/bormaxi8080/ouamuamua/blob/v2.19.0/portal/src/pages/index.astro) менялись номер версии и ссылка поддержки. В [коде сборки](https://github.com/bormaxi8080/ouamuamua/blob/v2.19.0/portal/build.mjs) esbuild работал как компилятор. Сервер Astro и сервер разработки esbuild на Pages не запускаются.

Критическое [предупреждение для Astro](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) связано с оптимизацией недоверенного AVIF через библиотеку изображений. В прежнем шаблоне такого преобразования нет. [Предупреждение для esbuild](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr) касается режима сервера разработки Windows. Аудит версий сам по себе не подтверждает возможность атаки на опубликованную страницу или факт компрометации.

| Пакет в 2.19.0 | Связь в старом дереве | Уровень npm | Изменение |
|---|---|---|---|
| astro 6.4.8 | Прямая зависимость | critical | [Шаблон HTML](../portal/src/pages/index.html.in) заполняется при сборке средствами Node.js |
| sharp 0.34.5 | astro → sharp | high | Удалён вместе с обработчиком изображений |
| svgo 4.1.0 | astro → svgo | moderate | Удалён вместе с Astro |
| css-select 6.0.0 | svgo → css-select | moderate | Удалена цепочка, включавшая css-what |
| css-what 7.0.0 | svgo напрямую и через css-select | moderate | Больше не участвует в сборке |
| esbuild 0.27.7 | Прямой пакет, также через astro и vite | low | Обновлён до 0.28.2 |

### Предупреждения GitHub Advisory Database в исходном отчёте

- Astro — [AVIF](https://github.com/advisories/GHSA-26w7-cxv4-gfx2), [атрибуты HTML](https://github.com/advisories/GHSA-f48w-9m4c-m7f5), [директивы переходов](https://github.com/advisories/GHSA-7pw4-f3q4-r2p2), [анимация переходов](https://github.com/advisories/GHSA-4g3v-8h47-v7g6), [базовый путь](https://github.com/advisories/GHSA-376h-93r7-7g6f), [рендеринг JSX и MDX](https://github.com/advisories/GHSA-98hj-9722-w3j8), [динамические теги](https://github.com/advisories/GHSA-mh32-jxcr-mh9f), [обработчик изображений Node](https://github.com/advisories/GHSA-r3h5-4585-7x3w).
- Sharp — [libvips](https://github.com/advisories/GHSA-f88m-g3jw-g9cj), [libheif](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c), [librsvg](https://github.com/advisories/GHSA-wq5f-xc86-pv6w).
- css-what — [селекторы CSS](https://github.com/advisories/GHSA-4x64-245j-54h4), [разбор](https://github.com/advisories/GHSA-2xp8-p559-r942), [сериализация](https://github.com/advisories/GHSA-9j36-46c5-8qff).
- esbuild — [сервер разработки](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr).

## Что загружается у читателя

| Назначение | Пакеты | Проверка |
|---|---|---|
| Код npm в web/portal.js | DOMPurify 3.5.1 | Очищает HTML при отображении глав. [Сборщик](../portal/build.mjs) получает сведения об исходниках из [metafile esbuild](https://esbuild.github.io/api/#metafile) |
| Подготовка HTML и JavaScript | marked 17.0.6, esbuild 0.28.2 | Markdown преобразуется при сборке. На сервере не нужен Node.js |
| Типы, книги и тесты | TypeScript 5.9.3, @types/node 22.20.8, playwright-core 1.66.0, axe-core 4.14.1 | Проверка типов, вывод PDF, испытания интерфейса и доступности |

В дереве npm без devDependencies также есть @types/trusted-types. Его объявления типов не добавляют исполняемого кода в файл. [Проверка состава](../portal/dependencies.mjs) использует входы с положительным вкладом в выходной JavaScript. Она отклоняет лишние пакеты, внешние импорты и версии, расходящиеся с [манифестом](../portal/package.json). Умышленное изменение состава требует пересмотра списка. JSON с SHA-256 относится к [lock-файлу](../portal/package-lock.json) и web/portal.js. Он не перечисляет научные данные, библиотеки Python и прочие файлы сайта.

## Как повторить

Локальная проверка выполнена на Node.js 22.22.3 и npm 10.9.8. Из корня чистой копии выполните команды ниже. Для сравнения с исходной версией достаточно запустить команду аудита полного дерева в распакованном [архиве 2.19.0](https://github.com/bormaxi8080/ouamuamua/archive/refs/tags/v2.19.0.zip). Устанавливать прежние зависимости для этого не требуется.

```sh
npm --prefix portal audit --include=dev --include=peer --include=optional --audit-level=low
npm --prefix portal audit --omit=dev --audit-level=low
npm --prefix portal ci --include=dev --ignore-scripts --no-audit --no-fund
python3 scripts/build.py
npm --prefix portal run build
npm --prefix portal run check
python3 scripts/check.py
git diff --exit-code
```

Для чистой установки нужны платформенные пакеты esbuild. Установочные скрипты отключены. Перед обновлением зависимостей сверяйте изменения [дерева](../portal/package-lock.json) и запустите [проверки интерфейса и книг](../portal/README.md). В GitHub Actions сетевой аудит идёт отдельной задачей при push в main, pull request и ручном запуске. Порог [npm audit](https://docs.npmjs.com/cli/v10/commands/npm-audit/#audit-level) задан на уровне low. Недоступность реестра означает, что результат проверки неизвестен. При появлении предупреждения повторите аудит, изучите связь пакетов через `npm --prefix portal explain ИМЯ` и условия применимости в бюллетене.

## English

The 17 December 2026 UTC audit flagged six packages in the 2.19.0 lockfile. The full and production-only audits returned zero known findings after the update. A static template replaces the Astro build step. Only DOMPurify contributes third-party npm code to web/portal.js. The [build inventory](../web/dependencies.json) records the release, direct development tools and SHA-256 digests. Run the commands above to reproduce the checks. Registry results can change as new advisories appear. Browser, operating system and Python dependencies are outside the scope of this npm audit.
