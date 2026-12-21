# Portal · Сборка и проверка

Начните в корне проекта. Для сборки используйте Node.js 22.12+ в ветке 22, npm и Python 3.10+. Для тестов нужен Chrome или Chromium. Вне Linux укажите фактический путь к браузеру в CHROME.

```sh
python3 scripts/build.py
npm ci --prefix portal --include=dev --ignore-scripts
npm --prefix portal run build
npm --prefix portal run check
python3 scripts/check.py
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm --prefix portal test
git diff --exit-code
```

1. Python пересчитывает таблицы, графики и данные путеводителя. Для пересчёта первичных моделей используйте [отдельное руководство](../analysis/README.md).
2. Скрипт [build.mjs](build.mjs) подставляет версию и ссылку поддержки в [шаблон главной](src/pages/index.html.in), читает локальные Markdown, преобразует внутренние ссылки, собирает данные и компилирует TypeScript с помощью esbuild. DOMPurify очищает разметку глав при выводе. Новые пары статей регистрируйте в groups. Размер выборки для тестов обновляется при добавлении глав.
3. В Git попадают готовые index.html и ресурсы web. GitHub Pages использует корень main. Сборка сработает и на компьютере читателя до публикации. Для просмотра откройте index.html из распакованного архива. Ссылки #pass, #guide, #atlas ведут в прежний explorer.html. Автономные модели остаются в lab.
4. Команда check проверяет типы, внутренние пути и рёбра цитирования. Браузерные тесты проверяют размеры 1360 и 390 пикселей, клавиши / и Escape, мобильное меню, переходы из моделей и ширину всех 35 глав на двух языках. У графиков лаборатории есть текстовые результаты и ссылки на CSV с исходными или итоговыми числами. Переменная BASE позволяет проверить опубликованную версию. В CI повторная сборка должна оставлять чистый Git.

**English.** Run the commands above from the repository root. Set CHROME to the installed browser executable. GitHub Pages publishes tracked static output directly from main. Keep source Markdown and the generated web bundle in the same commit. Readers need no runtime installation. The hash routes also work over file URLs.

## Зависимости и сборка · Dependencies

[Результаты аудита и методика](../research/portal-dependencies.md) · [Состав сборки](../web/dependencies.json) · [Тесты состава](dependencies.test.mjs)

`npm --prefix portal run audit:all` проверяет весь lock-файл по базе npm. Для отдельной проверки зависимостей вне devDependencies выполните `npm --prefix portal audit --omit=dev --audit-level=low`. Эти команды требуют соединения с реестром. В CI полный аудит идёт отдельно от проверки воспроизводимости.

Единственная прямая зависимость браузера — DOMPurify. Для сборки и тестов включите devDependencies и оставьте доступными платформенные пакеты esbuild. После сборки `npm --prefix portal run check` проверяет SHA-256 и список пакетов, вошедших в JavaScript. Отчёт доступен в разделе [«О проекте»](https://bormaxi8080.github.io/ouamuamua/#about) в том числе из автономной копии.

**English.** Use `npm --prefix portal run audit:all` to check the full lockfile. The [inventory](../web/dependencies.json) is built from the bundle inputs. The offline test retrieves it from the installed cache.

## Проверка чисел · Evidence explorer

[Все карточки](https://bormaxi8080.github.io/ouamuamua/#claims) можно отобрать по теме, найти через общий поиск или открыть из главы и статьи. Для одной записи используйте, например, `#claim/co-revised`. Ссылка «Откуда это известно?» раскрывает источник и условия оценки. Кнопка JSON выгружает эту запись с текстами на обоих языках. Для запуска `python3 scripts/claims.py co-revised` нужен распакованный архив проекта. Код читает [реестр](../research/claims.json), [источники](../research/sources.csv) и [таблицу остатков](../data/astrometry/residuals.csv).

В [графе](https://bormaxi8080.github.io/ouamuamua/#graph/O19) раскройте «Поправки, версии и пересчёты». Сначала идут связи выбранной статьи. Они хранятся в [отдельном файле](../research/relations.json). При обновлении сверяйте обе редакции таблицы в главе evidence, стабильные ID и контрольные значения в [скрипте](../scripts/claims.py). [Что проверено и где остаются пробелы](../research/review.md).

**English.** Search for a claim ID, instrument or source. The JSON download includes both languages. Run the command on the card from the extracted project directory. Citation edges and editorial changes use separate datasets.

## Шкала наблюдений · Observation timeline

Маршруты `#observations/acam`, `#observations/niri`, `#observations/gmos` и `#observations/hst` реализованы в [observations.ts](src/observations.ts). Значения берутся из [CSV](../data/observations/README.md) при сборке. Допустимы только простые поля без кавычек и запятых. Все CSV наблюдений доступны без сети. FITS загружаются только при переходе к внешнему архиву.

Браузерный тест проверяет смену апертуры при раскрытой строке, метки публикации и середины, выбор 15 строк без позиции HST и карту GMOS. Тест автономного режима загружает карту и CSV без сети.

**English.** Four instrument routes provide time and aperture comparisons offline. Original astronomical files stay at the archives.

## Физические модели · Physical models

[Четыре опыта](https://bormaxi8080.github.io/ouamuamua/#physics) находятся в [physics.ts](src/physics.ts). Прямые ссылки оканчиваются на `#physics/gas`, `#physics/ice`, `#physics/spin` и `#physics/orbit`. Параметры хранятся до перехода на другую страницу. Сохранить конфигурацию вместе с результатом можно через JSON. Ссылки CSV ведут к полной таблице. В кэш входят 12 CSV двух разделов, включая исходные ориентиры. Внешние статьи и страницы GitHub требуют сети.

В автоматической проверке axe для v2.6.0 22 результата требуют уточнения контраста. В четырёх случаях это текст внутри SVG блеска и нагрева. Подписи на фоне панели имеют контраст 8,00 к 1 в тёмной теме и 6,94 к 1 в светлой. Для линий и точек контраст с фоном панели не меньше 5,53 к 1. Проверка цветов не заменяет проверку каждого участка пересечения кривых.

**English.** All four views support offline CSV and versioned JSON exports. Changing the aperture option updates the speed scaling. Choose each observation date pair by instrument and band. The browser tests exercise controls, keyboard changes, downloads and local cache retrieval.

## Поиск

Клавиша / открывает поиск по тексту обеих языковых версий и метаданным каталога. Токены соединены условием «и». Разные апострофы в названии 1I эквивалентны. За пределы каталога поиск не выходит. Отбор по объекту проверяет название и рубрику, поэтому общие обзоры без обозначения в этих полях могут не попасть в выборку. Фильтры экспортируют все отобранные записи. CSV нейтрализует формулы таблиц, JSON сохраняет исходные поля. Закладки, тема и язык хранятся в данном браузере. Если доступ к хранилищу запрещён, закладки живут до перезагрузки страницы.

## Навигация

Хронология ведёт из дат в главы. Граф показывает ближайших соседей выбранного DOI, до 12 входящих и 12 исходящих рёбер. Все совпадения доступны из центральной карточки и в DOT. Имена авторов сгруппированы по написанию. В таблицу обсерваторий входят коды из 209 принятых позиций, [названия MPC](https://minorplanetcenter.net/iau/lists/ObsCodes.html) и амплитуды при удалении соответствующей станции. Анимация на главной строится из координат JPL для 361 дня, дата и расстояние меняются при перемещении ползунка. Анимация запускается только по команде пользователя.

## Книги и работа без сети

Откройте [страницу загрузок](https://bormaxi8080.github.io/ouamuamua/#downloads). Дождитесь сообщения о готовности автономной копии. В поддерживающих установку браузерах используйте штатную команду установки. При отсутствии поддержки скачайте весь ZIP. Ссылки на внешние статьи, новые архивные запросы и часть полных исходных таблиц по-прежнему требуют сети. После загрузки новой автономной копии перезагрузите страницу. Открытая вкладка сохраняет текущее состояние до перезагрузки.

Service Worker ограничен каталогом этого проекта. Кэшируется собственный список URL с префиксом проекта и версией. Скрипт не перехватывает сторонние запросы, методы записи и пути вне списка. Одиночные запросы диапазона байтов обслуживаются из кэша, чтобы PDF можно было листать без сети. При очистке удаляются только старые версии собственного кэша.

После обновления версии и глав выполните обычную сборку, затем из корня репозитория:

```sh
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
npm --prefix portal run books
npm --prefix portal run build
python3 scripts/check.py
npm --prefix portal run offline
```

Книги собраны из тех же 35 разделов и ссылок. Внешние сетевые запросы при вёрстке отключены. Chromium печатает PDF с активным оглавлением. Python собирает EPUB со встроенными иллюстрациями и навигацией. Версия Chrome и системные шрифты могут менять переносы страниц. В CI готовые издания проверяются без повторной печати. Для локального теста offline поднимается временный HTTP-сервер на 127.0.0.1, затем Chrome отключает сеть в изолированном контексте и проверяет загрузку главы, модели и четырёх изданий.

Сверка [контрольных сумм книг](../output/pdf/SHA256SUMS) после сборки или распаковки из корня репозитория

```sh
(cd output/pdf && shasum -a 256 -c SHA256SUMS)
```

**English.** Use the second command block after changing the version or book content. It prints and packages both editions, rebuilds the asset list and tests offline navigation with the network disabled. The Chrome path is an example for macOS. The repository ZIP includes the data tables and source code. External references require connectivity.

## Поддержка проекта · Support links

Адрес и тексты двух языковых версий находятся в [support.json](src/support.json). Их используют [сайт и шаблон главной](src/support.js) и [сборщик книг](book.mjs). В шапке атласа, путеводителя и отдельных моделей видна жёлтая кнопка Buy Me a Coffee из OSINTech 1.17.0. На узком экране она находится под строкой навигации. В подвале остаётся компактная ссылка, на страницах [«О проекте»](https://bormaxi8080.github.io/ouamuamua/#about) и [«Книги и данные»](https://bormaxi8080.github.io/ouamuamua/#downloads) есть пояснения. Ссылки открываются в новой вкладке с `noopener noreferrer`. Значки загружаются из репозитория. Для перехода на страницу автора нужен интернет.

Если меняется аккаунт, обновите [FUNDING.yml](../.github/FUNDING.yml), обе версии README, [SUPPORT.md](../SUPPORT.md), адрес в JSON и ожидаемый адрес в тестах. [GitHub использует поле buy_me_a_coffee](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/displaying-a-sponsor-button-in-your-repository). Проверьте видимость Sponsor в публичном репозитории.

QR-код хранится в [векторном файле](../img/support-qr.svg). Только для замены адреса потребуется ReportLab. В отдельном окружении Python выполните из корня проекта

```sh
python3 -m pip install reportlab==4.4.10
python3 portal/support_qr.py
```

Затем пересоберите книги и сайт по инструкции выше. Убедитесь, что в обоих PDF код на последней странице открывает тот же адрес, что и текстовая ссылка. Для v2.2.0 адрес проверен декодированием с изображений обеих страниц при двух разрешениях. В EPUB проверьте последнюю ссылку в оглавлении. Каждый раз публикуйте четыре книги и SHA256SUMS вместе.

**English.** The website and books share one profile URL and bilingual copy. The browser test intercepts the external navigation locally, checks keyboard activation, the new tab and the absence of a referrer. Python checks the README badge, GitHub funding entry, PDF link actions, EPUB links, navigation and embedded artwork. When changing the destination, regenerate the local QR artwork using the commands above, rebuild both editions and scan each rendered PDF before publication.

## Доступность

Из корня после установки зависимостей выполните `npm --prefix portal run accessibility` с заданным CHROME. [Тест axe-core](accessibility.mjs) открывает главную страницу, список глав, архивы, физические свойства, библиотеку, статью O06, граф O05, обсерватории, загрузки, раздел о проекте, список моделей, окно поиска, главу о проверке источников, список чисел, две раскрытые карточки, четыре прибора с раскрытой строкой и пять отдельных инструментов. Вместе с разделами сравнения и дополнительными режимами это 81 состояние для каждого из двух профилей. Профили — русский в тёмной теме при ширине 1280 и английский в светлой теме при 320 пикселях CSS. Модели имеют собственную тему. Тест проверяет правила WCAG A и AA, поддерживаемые движком, горизонтальную прокрутку таблицы с клавиатуры и ширину страниц портала. Любое автоматическое нарушение прерывает CI.

В v2.7.0 тест охватывает 78 состояний. Контраст текста кнопки `#16212b` на фоне `#ffdd00` составляет 12,1 к 1. В двух темах высота ссылки составляет не менее 44 пикселей CSS. Браузерный тест проверяет возврат фокуса по Tab и активацию клавишей Enter. Ссылка на профиль перехватывается локально без подключения к платёжному сервису.

До исправлений шесть сочетаний правила и страницы давали нарушения. Ссылки внутри текста получили подчёркивание, кнопка пуска на тёмном поле орбиты — отдельные цвета, прокручиваемая таблица — фокус клавиатуры. В версии 2.3.0 ссылки из карточек на архив тоже получили подчёркивание. При повторном запуске axe-core 4.14.1 на Chrome 159 нарушений не обнаружено, осталось 14 сочетаний страницы и правила с неопределённым контрастом, включая текст на иллюстрации и подписи графа. Их нужно оценить вручную. Результаты incomplete выводятся отдельно. В автономный тест также входит переход по ссылкам на CSV из главы проверки источников. Один селектор в отчёте иллюстрирует правило, за которым могут стоять несколько элементов. Это выборочный тест, без сертификации соответствия [WCAG 2.2](https://www.w3.org/WAI/WCAG22/quickref/). [Ограничения автоматизации](https://www.w3.org/WAI/test-evaluate/tools/selecting/).

**English.** Run `npm --prefix portal run accessibility` after installation. Two viewport and language profiles cover 78 states. The test reports incomplete checks separately for manual review. Real screen readers, other browsers and every combination of themes and languages require further testing.

## Атлас 1I, 2I, 3I · v2.6.0

[Маршрут](https://bormaxi8080.github.io/ouamuamua/#compare) открывается с главной и из раздела «Объекты». Код находится в [compare.ts](src/compare.ts), [методы и форматы](../data/comparison/README.md) сопровождают таблицы. Графики читают локальные данные, недоступность внешнего источника не прерывает работу.

1. На вкладке «Пролёты» используйте стрелки, Home и End. Выберите CO, затем сутки +73. Для 1I появляется верхний предел. При выборе воды окно останется пустым.
2. В «Наблюдениях» выберите 3I, D/H и CH4. Включите все версии и отметьте две строки. Появится предупреждение об общей серии. При выборе конкретной версии включаются и старые обработки. Границы интервалов включены.
3. Для воспроизведения различия C03 выберите JWST/NIRSpec, ratio, CO в знаменателе, все версии и дату 23 декабря 2025. Отметьте две строки §4.1. В двух файлах должны сохраниться все четыре строки и идентификаторы пары. В CSV поля release, filters и pair повторяются, JSON содержит список rows. Смена фильтра снимает выбор.
4. В «Пыли 2I» переключите число и площадь, в «Коме 3I» переместите указатель в последний сектор. Проверьте 172,5°. Исходные CSV скачиваются целиком, JSON хранит текущее состояние. В «Открытых вопросах» ссылки ведут к разбору измерений.

**English.** The comparison loads from the static collection. Filter bounds include overlapping ranges. The initial table uses primary reductions. Pick all variants for version comparisons. A two-row check warns about shared observations and denominators without estimating a joint uncertainty. CSV and JSON include the full filtered set, the chosen pair and release metadata. No external service is required for calculations.

## Проверка спектров · 2.7.0

[Проверка данных](https://bormaxi8080.github.io/ouamuamua/#compare/audit) читает [таблицы](../data/audit/README.md) из автономного архива. Выберите один из пяти расчётов. Для углерода сопоставьте полиномы с исключением полосы и без него. Для D/H метана меняйте порядок фона при общей нормировке Q. Для CO сравните отдельные извлечения и медиану с авторским спектром. В сценариях воды меняются дата и длина высвобождения, в опыте с пылью — мода размера и мнимая часть показателя преломления. JSON сохраняет настройки и данные опыта. Отдельные CSV скачиваются полностью.

В фильтрах наблюдений выберите ¹²C/¹³C для двух огибающих или «Статистическая» для 15 вариантов расчёта. Сравнение двух обработок выводит предупреждение об общей серии. В разделе проверки чисел откройте категорию [«Газ и вода»](https://bormaxi8080.github.io/ouamuamua/#claims/comparison).

`CONTRAST=1 npm --prefix portal run accessibility` дополнительно проверяет первый образец каждого незавершённого правила контраста в каждом состоянии. Скрипт сравнивает два снимка одного участка, с текстом и без него. На пикселях с изменением хотя бы одного канала на 12 уровней берёт цвет фона со второго снимка и вычисленный цвет текста. Разметка и таблицы сохраняют размеры. В двух профилях Chromium проверено 28 таких образцов. Минимум выше 4,9 к 1. Это выборка, полная проверка всех символов, положений прокрутки, тем и вспомогательных технологий остаётся отдельной задачей.

**English.** Five offline checks use matching data in both languages. The optional CONTRAST run measures rendered background samples under labels where axe requested review. One target per incomplete rule per state is sampled. It does not certify page-wide compliance.

## Повторный анализ · 2.8.0

Откройте [повторный анализ](https://bormaxi8080.github.io/ouamuamua/#compare/reduction) с главной или из загрузок. В меню выберите одну из шести серий. У карт SWAN меняются дата и апертура. В опыте «Кольцо NIRSpec» каждая из пяти схем отображает 212 ячеек. Изменение центра или степени фона пересчитывает выборку для таблицы. В выгрузке mask хранит заполнение от верхней строки к нижней и слева направо внутри кольца. Единица обозначает общую ячейку двух обработок. Таблицы и текущая выгрузка JSON обновляются вместе. При смене ширины экрана используйте прокрутку внутри таблицы. Первый столбец остаётся виден. С клавиатуры перейдите к таблице через Tab и прокручивайте стрелками. Данные для всех расчётов хранятся в [репозитории](../data/reduction/README.md).

В двух профилях проверено 90 состояний. При CONTRAST=1 отдельно измерено 36 образцов, минимальный контраст в выборке 4,91 к 1. Проверяются переключение сценариев, первый столбец при горизонтальной прокрутке и загрузки в автономном режиме. При просмотре на 320 пикселях проверяйте сохранность даты и единиц при перемещении до последнего столбца. Один такой размер имитирует ширину содержимого окна 1280 пикселей при увеличении до 400%. Реальные устройства, масштабирование интерфейса и скринридеры требуют отдельной проверки.

[Отчёт о проверке сайта и книг](../research/accessibility.md)

**English.** Open Reanalysis from the home page or downloads. Change the study and tab to the data table. Scroll using the arrow keys. Row identifiers stay in view. Use JSON for the selected run and CSV for the complete series.

## Физика комы · 2.9.0

В [новом разделе](https://bormaxi8080.github.io/ouamuamua/#compare/retrieval) выберите карту воды, сравнение CO₂ с водой, D/H метана, размытие по звезде, водород SWAN или агрегаты пыли. Карта работает с мышью и двумя ползунками. Показатели точки меняются при движении по x и y. У таблицы свой переключатель модели. Это разделяет результаты по отдельным ячейкам и по средним спектрам зон.

Загрузки JSON фиксируют настройки и строки расчёта. Карта целиком доступна в spaxels.csv. После первой полной загрузки все предложенные в меню CSV доступны автономно. Три большие сетки PSG хранятся в [репозитории](../data/retrieval/README.md) и не попадают в кэш сайта. См. [результаты проверки](../research/accessibility.md).

**English.** All six studies and their downloadable tables work offline. Choose a pixel with the sliders or by tapping the map. The zone selector updates the annular fits independently. The three forward grids are separate repository downloads.

## Калибровка · 2.10.0

[Шесть проверок](https://bormaxi8080.github.io/ouamuamua/#compare/calibration) · [Методика, входные файлы и ограничения](../data/calibration/README.md)

1. Для воды выберите T, OPR или Q и сторону квадратного блока. Сравните ошибку разности при одной ячейке и при объединении соседей. Вторая таблица показывает корреляции остатков.
2. Для CO₂/H₂O смените фон или поглощение и сопоставьте отношение средних с разбросом парных выборок.
3. Для метана упорядочьте каналы по вкладу в χ² либо сдвигу D/H. На экране десять строк. В JSON остаются все 92 строки в выбранном порядке.
4. В MIRI сравните расчётную толщину в окнах для разных прицельных расстояний и ширин. Внизу виден эффект смены фона.
5. Для SWAN сравните спутники, солнечную долготу и κ. График и таблица показывают 16 дат при 16 шагах интегрирования.
6. Для пыли 2I сравните форму, состав, долю площади и устойчивость результата при увеличении числа ориентаций.

JSON сохраняет параметры и основные строки. Ссылки на CSV открывают полные таблицы, в том числе дополнительные данные для вспомогательных таблиц. Их загрузка проверяется в автономном режиме. Для дополнительного теста установите WebKit командой `npx playwright-core install webkit`, укажите CHROME и запустите `npm run touch` из каталога portal после сборки сайта и книг. Тест использует профили устройств и не запускает экранный диктор.

**English.** The six experiments test paired reductions, repeated visits, methane influence, water line depths, SWAN scan timing and polarisation convergence. The JSON export keeps selected settings and primary rows. Complete CSV tables are cached for offline use. The optional touch test uses Chromium and WebKit profiles and opens the actual XHTML from both EPUB files.

## Погрешности · 2.11.0

[Открыть раздел](https://bormaxi8080.github.io/ouamuamua/#compare/repeat) · [Исходные таблицы, код и методика](../data/repeat/README.md)

Начальный экран показывает исправленные времена 16 карт SWAN. В поле «Проверка» доступны сопоставление со звёздами TD-1, отдельные положения JWST, край маски метана, смеси линий MIRI и ориентации пыли 2I. Раздел «Калибровка» хранит прежнюю реконструкцию SWAN с предупреждением.

В сборке восемь таблиц получают префикс repeat_ для разделения одноимённых наборов. Полные спектры доступны как CSV. Сервис-воркер сохраняет все 18 таблиц. JSON включает текущий выбор, строки, источники и ссылку на методику. После изменения таблиц пересоберите графики, сайт и обе книги по командам выше. Проверки test, offline, touch и accessibility проходят по всем шести режимам.

**English.** The Uncertainties view opens at the revised SWAN clock. The study selector switches between six tests. Downloads include the active selection as JSON and full source CSVs. The old pointing model is labelled as archived.

## Систематические ошибки · 2.13.0

[Методика и исходные таблицы](../data/systematics/README.md) · [Открыть сравнение](https://bormaxi8080.github.io/ouamuamua/#compare/systematics)

| Раздел | Что меняет читатель |
|---|---|
| [Кубы JWST](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/kernels) | Интерполяцию и модель корреляции ошибок |
| [Примеси](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/shifts) | Набор сдвигаемых молекул и способ интерполяции |
| [SWAN](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/seasons) | Год, сенсор, элемент и наклон отклика |
| [Перенос](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/transport) | Ширину линии и масштаб рождения воды |
| [Соседние линии](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/neighbors) | Температуру, ширину и крылья профиля |
| [Пыль](https://bormaxi8080.github.io/ouamuamua/#compare/systematics/sampling) | Долю графита, веса интервалов и долю площади |

При выборе проверки меняется адрес. При открытии ссылки параметры возвращаются к исходным значениям. Для сохранения конкретных настроек скачайте JSON. Он содержит строки выбора, параметры, версию и имена исходных таблиц. Полные CSV доступны отдельно и кэшируются для автономной работы. В сборку web/collection.js входят только девять таблиц с префиксом sys_.

**English.** Each study has its own address, including offline. Share the URL for the study and the JSON download for a particular set of options. The CSV links provide complete tables.

Проверить все 359 сочетаний параметров на каждом языке можно командой `npm --prefix portal run systematics` из корневой папки. Тест открывает локальную сборку, сверяет фильтры и число строк при экспорте JSON и повторно открывает адрес каждого опыта. Используются экраны шириной 320 и 1 280 CSS-пикселей.

### Сопоставление PDF и EPUB

Для дополнительной [проверки структуры PDF](../scripts/check_pdf.py) запустите команды в корне репозитория в отдельном окружении Python. Для основной сборки pypdf не нужен.

```sh
python -m pip install pypdf==6.21.4
python scripts/check_pdf.py
```

Скрипт проверяет язык, признак размеченного документа, порядок и описания иллюстраций, количество таблиц, заголовков и ячеек данных. Он сравнивает адреса интерактивных проверок во всех четырёх книгах и отклоняет ссылки на локальные файлы в PDF. Остаётся проверить навигацию по таблицам в программах чтения с экранными дикторами.

**English.** Run the optional commands above from the repository root after rebuilding both formats. They compare tagged PDF structure, alternative text and comparison links with the EPUB markup. Screen reader navigation still needs testing in actual readers.

## Проверка моделей · 2.14

[Шесть проверок на сайте](https://bormaxi8080.github.io/ouamuamua/#compare/validation) · [Входные файлы, воспроизведение и допущения](../data/validation/README.md)

| Представление | Что проверить |
|---|---|
| [Разности экспозиций](https://bormaxi8080.github.io/ouamuamua/#compare/validation/noise) | Вторая цифра в каждой ячейке на первом интервале равна единице по определению. Переключитесь на контрольный интервал. |
| [GLS](https://bormaxi8080.github.io/ouamuamua/#compare/validation/gls) | Сопоставьте Q и приведённое χ² во всех трёх моделях шума. |
| [Шкала длин волн](https://bormaxi8080.github.io/ouamuamua/#compare/validation/lines) | Для 27 К и ширины 1,2 нм у OH нет измеренного индивидуального сдвига. Прочерк сохраняется в таблице. В JSON доступен исходный признак flag. |
| [Звёзды](https://bormaxi8080.github.io/ouamuamua/#compare/validation/standards) | Выберите датчик, год и наклон отклика. Для настройки масштаба использованы две другие звезды. |
| [MIRI](https://bormaxi8080.github.io/ouamuamua/#compare/validation/exposures) | При среднем фоне на 6,391 мкм четвёртое отношение отрицательно. Сдвиньте центр на один пиксель и проверьте покрытие. |
| [Полосы VLT](https://bormaxi8080.github.io/ouamuamua/#compare/validation/filters) | Сравните V₀, R₀ на фиксированной длине волны и V, R с учётом пропускания. |

Фрагмент URL хранит выбранную проверку. Чтобы сохранить конкретные настройки и значения, скачайте JSON. В нём есть имена исходных таблиц. Кнопки CSV загружают полные таблицы. Сборка добавляет долю покрытия кольца по стабильному ключу «положение, центр, окно». Большие сетки и исходные спектры хранятся в автономном кэше отдельно от JavaScript.

`npm --prefix portal run systematics -- --validation` обходит 179 сочетаний параметров на каждом языке. `npm --prefix portal run offline` повторяет загрузку всех связанных данных при отключённой сети. `npm --prefix portal run touch` проверяет прокрутку и касания в мобильных профилях. [Ограничения этих тестов](../research/accessibility.md).

## MIRI · 2.15

К разделу проверки моделей добавлены три режима. [Общее поле](https://bormaxi8080.github.io/ouamuamua/#compare/validation/footprint) показывает разность яркостей на исходных и пересекающихся участках. Бирюзовый цвет обозначает общую часть на картах и графике. [Ширина линий](https://bormaxi8080.github.io/ouamuamua/#compare/validation/response) сопоставляет наблюдение с контрольным прогнозом. [Тушение](https://bormaxi8080.github.io/ouamuamua/#compare/validation/excitation) сравнивает расчёты для трёх апертур и двух сеток.

В 2.15 тест `npm --prefix portal run systematics -- --validation` охватывал 313 сочетаний на каждом языке. Из них 48 относятся к общему полю, 80 к прогнозу и 6 к тушению. В этом выпуске было девять прямых адресов в разделе. Исходные [CSV](../data/miri/README.md) загружаются из автономного кэша. В JSON поля folder и sources определяют папку в data и список имён связанных CSV без расширения.

## NIRSpec · 2.16

В разделе 35 прямых ссылок. `npm --prefix portal run systematics -- --validation` проверяет 1204 сочетания на каждом языке. Для проверки сохранённых результатов скачайте JSON. Таблицы, включая матрицы и реестр контрольных сумм, доступны в автономном режиме.

| Проверка | Как воспроизвести | Контрольный результат |
|---|---|---|
| [Визиты](https://bormaxi8080.github.io/ouamuamua/#compare/validation/crossvisit) | Выберите 007 → 072, полосу линий, совместную модель и масштаб по опорному визиту | Медианы 2,4659 и 2,943. Разверните влияние отдельных каналов, пара 2–4, 3,330512 мкм |
| [Вода](https://bormaxi8080.github.io/ouamuamua/#compare/validation/masking) | Оставьте совместную модель и Q. Переключите на обучение без повторных пиков | Сравните 474 канала с 361. Изменение обучения действует слабее удаления самих линий |
| [Округление](https://bormaxi8080.github.io/ouamuamua/#compare/validation/precision23) | Переключите проценты на отношение | 95,495% и 0,95495 получены из одних исходных чисел |

Новые режимы добавляют 90, 12 и 2 сочетания соответственно. [Методика](../data/transfer/README.md) описывает допущения и границы вывода. Для переноса номера положений совпадают, калибровка и маска зафиксированы до оценки целевого спектра.

**English.** Select 007 → 072 and the line band with the joint model and reference scaling. Compare both medians. The expandable influence table shows how strongly χ² responds to dropping one channel. The water experiment distinguishes fitting on fewer channels from training the covariance on fewer channels.

## Метан 3I/ATLAS · 2.17

| Проверка | Что выбрать | Что сверить |
|---|---|---|
| [Этан](https://bormaxi8080.github.io/ouamuamua/#compare/validation/ethane) | Каналы 100–109 | В шестой строке канал 105. Разность столбцов потока равна 25,5763 мкЯн |
| [Шкала](https://bormaxi8080.github.io/ouamuamua/#compare/validation/dispersion) | Перейти от линейного фона к весам по ошибкам | Для 1492 отклонение от прогноза меняется с 0,1033 на 0,9885 км/с |
| [D/H](https://bormaxi8080.github.io/ouamuamua/#compare/validation/methane17) | Архивный поток и степень 2. Сначала убрать подавленные каналы, затем также край | В первой строке 3,167129% сменяется на 3,37432%. В строках 2–6 одинаковый набор каналов |

Три новых режима дают 11, 4 и 36 сочетаний. JSON сохраняет выборку и параметры, CSV содержат полные таблицы. [Методика и источники](../data/methane/README.md).

**English.** Inspect CH₃D channels 100–109, change the hydrogen line fit, then compare the two hard masks at degree two. Check the full-span row separately from the five rows with common support.

## SWAN и шкала Lyα · 2.18

| Проверка | Выбор | Контрольное значение |
|---|---|---|
| [Поля звёзд](https://bormaxi8080.github.io/ouamuamua/#compare/validation/uvfield) | 2020, SU+Z, 156,5 нм | Карта 5 мая. У 10 Lac 275 лучей, у η UMa 347 |
| [Прогноз на отложенных лучах](https://bormaxi8080.github.io/ouamuamua/#compare/validation/swanfit) | 10 Lac, σ = 0,75°, с выравниванием, 156,5 нм | В 2020 году на SU+Z улучшено 0 из 9 карт, на SU−Z 6 из 6 |
| [Отклик](https://bormaxi8080.github.io/ouamuamua/#compare/validation/swanhistory) | Апертура 2° | Для 2025 года 90,03% и 57,63% от уровня 2015 года |
| [Вода](https://bormaxi8080.github.io/ouamuamua/#compare/validation/lyalpha) | EXIS, по статье | Медиана расхождений 36,88%. При переходе к исходной карте 21,41% |

В новых режимах 24, 40, 11 и 39 сочетаний соответственно. В [описании таблиц](../data/swan/README.md) приведены формулы и границы переноса. Для автономной работы служебный скрипт сохраняет все 16 CSV, включая полный файл лучей.

**English.** Change the field and sensor to compare the two ray patterns. Compare the integrated flux and the error on held-out rays separately. Use the response and Lyα panels to inspect broadband changes and their conditional effects on 16 dates.

## Пыль 2I и FORS2 · 2.19

[Отклик FORS2](https://bormaxi8080.github.io/ouamuamua/#compare/validation/fors2) · [Сетка длин волн](https://bormaxi8080.github.io/ouamuamua/#compare/validation/wavelengths) · [Ориентации](https://bormaxi8080.github.io/ouamuamua/#compare/validation/orientations) · [Доля агрегатов](https://bormaxi8080.github.io/ouamuamua/#compare/validation/admixture)

Оставьте исходный выбор для цепочки из силикатных сфер, q = 2,5. В первых трёх проверках доля площади агрегатов равна 20%. В остальных расчётах меняйте форму, объём графита, показатель распределения и отклик. В таблицах ΔV и ΔR даны в процентных пунктах. Для сравнения сеток используется последний, самый плотный расчёт.

| Сравнение | Как проверить |
|---|---|
| Отклик | В пятой строке средние длины волн 559,30 и 654,82 нм. У Belenos значения 559,15 и 654,90 нм |
| Сетка | Пять строк от 9 до 129 длин волн. В последней строке оба отклонения нулевые. При выборе одного фильтра появляется расчёт по трём узлам |
| Ориентации | Сопоставьте столбцы для 128 и 256 поворотов. В последней строке при 256 поворотах на серию V = −0,63441%, R = +1,1894% |
| Доля | Для всех серий вместе V допускает 21,91–24,16%, R допускает 51,76–57,49%. В последнем столбце пересечения нет |

Добавлены 204 сочетания на язык. [Проверка настроек](systematics.mjs) в выпуске 2.19 охватывала 786 вариантов раздела, сверяла фильтры с выгруженным JSON и проверяла разметку. На сайте в основной набор загружаются только четыре сводные таблицы. Все 14 CSV [каталога](../data/bands/README.md) входят в автономную копию.

## Радиусы и повороты пыли 2I · 2.21

[Радиусы](https://bormaxi8080.github.io/ouamuamua/#compare/validation/radii) · [Восемь серий](https://bormaxi8080.github.io/ouamuamua/#compare/validation/scrambles) · [Ось цепочки](https://bormaxi8080.github.io/ouamuamua/#compare/validation/axis) · [Доли](https://bormaxi8080.github.io/ouamuamua/#compare/validation/fractions) · [Методика](../data/radii/README.md)

1. На главной нажмите «Пыль Борисова». Для цепочки из чистого силиката при q = 2,5 и доле 20% сравните пять точек в V и R. В последней строке обе разности равны нулю по определению. Смените форму на тетраэдр, проверьте строки в JSON и верните цепочку.
2. На странице восьми серий первые две пары столбцов показывают вложенные выборки по 128 и 256 поворотов. Строки 9–11 объединяют интенсивности. Сопоставьте столбец V 256 с V на 21 радиусе в первой проверке.
3. В разделе «Ось цепочки» форма фиксирована. Сравните строки 1 и 3, затем 3 и 6. В первом случае меняется способ усреднения, во втором шаг по радиусу. Сопоставьте последние три строки, чтобы оценить влияние угловой сетки.
4. В разделе долей нет выбора фиксированной доли, поскольку её границы вычисляются из данных обеих полос. График соответствует последней строке. При переходе на тетраэдр семь строк сменяются пятью. Для тетраэдра нельзя исключить поворот вокруг оси.

Проверки добавляют 72 + 72 + 36 + 24 = 204 сочетания параметров на каждом языке. В JavaScript включены steps, series, angles и bounds. Крупные спектры загружаются как файлы. Все 12 CSV включены в автономную копию. Команда `npm --prefix portal run systematics -- --validation` проверяет выгрузку, соответствие выбора строкам таблицы и отсутствие обрезанных заголовков. Команды `npm --prefix portal run offline` и `npm --prefix portal run touch` проверяют ссылки без сети и управление касанием.

## Два луча FORS2 · 2.22

[Карты](https://bormaxi8080.github.io/ouamuamua/#compare/validation/strips) · [Стандарты](https://bormaxi8080.github.io/ouamuamua/#compare/validation/throughput) · [Кривые роста](https://bormaxi8080.github.io/ouamuamua/#compare/validation/aperture) · [Участки неба](https://bormaxi8080.github.io/ouamuamua/#compare/validation/skyboxes) · [Данные и допущения](../data/fors/README.md)

- На картах переключайте V и R и номера экспозиций. У первого кадра V расстояние по y равно 91,82 пикселя. Ссылка ESO ведёт к исходному FITS.Z выбранной экспозиции на CHIP1. Для работы карт достаточно локальной таблицы maps.csv.
- У стандартов проверьте отношение g при 8 пикселях, затем сравните с 16. Для WD угол оставлен пустым. У Vela в V заметно влияние яркой области за пределами 8 пикселей.
- В кривых роста поменяйте левое окно фона на правое и сравните это изменение со снятием поправки WD. Пунктирная прямая соответствует значению в статье. Нулевые параметры помогают заметить расхождение циклов.
- В разделе фона выберите R и 36 пикселей. Остаётся 40 пригодных расчётов из 54. На графике показаны 11 окон, выбранных по разбросу фона. Прочерки в таблице обозначают недопустимую комбинацию потоков.

В автономную сборку включены 20 таблиц CSV. Из них шесть включены в JavaScript. Полные снимки и загрузка архива ESO с сайта не требуются. К проверкам добавлено 16 + 4 + 40 + 34 = 94 сочетания настроек на язык. Тесты проверяют количество карт, адрес кадра, пустые ячейки, отбор 11 окон, порядок радиусов и отсутствие пересечений подписей.

## Пыль 2I · Тетраэдр · 2.23

[Угловая сетка](https://bormaxi8080.github.io/ouamuamua/#compare/validation/lebedev) · [Серии поворотов](https://bormaxi8080.github.io/ouamuamua/#compare/validation/tetra-runs) · [Шаг по радиусу](https://bormaxi8080.github.io/ouamuamua/#compare/validation/tetra-sizes) · [Доли площади](https://bormaxi8080.github.io/ouamuamua/#compare/validation/tetra-area)

[Исходные таблицы и методика](../data/tetra/README.md) · [Интерфейс](src/dust-bands.ts) · [Перебор параметров](systematics.mjs)

Форма фиксирована. Каждый из первых трёх режимов допускает 36 сочетаний отклика, состава, показателя q и пробной доли. Последний режим решает задачу для всех долей от 0 до 100% в каждом из 12 сочетаний оставшихся параметров. Пустые поля границ обозначают отсутствие решения. В JSON сохраняются строки выбранного набора, а по ссылкам CSV доступны полные таблицы. Они входят в автономную копию.

При ширине 320 пикселей проверьте горизонтальную прокрутку таблиц, отступ точек от чисел на вертикальной оси и различимость двух символов. Установите полный отклик, чистый силикат и q = 2,5. В последней строке границ V заканчивается на 40,83%, R начинается на 79,301%. При замене состава на 25% графита оба интервала пусты.
