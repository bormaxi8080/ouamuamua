# Как участвовать · Contributing

[Главная](README.ru.md) · [English](README.md) · [Предложить источник / Suggest a source](https://github.com/bormaxi8080/ouamuamua/issues/new?template=source.yml)

## Одна проверяемая правка

1. Укажите статью, DOI или идентификатор набора, главу проекта, рисунок и номер таблицы. Приведите конкретное утверждение и предложите формулировку, которую подтверждает источник.
2. Назовите объект, дату, прибор, фильтр, единицы, шкалу времени и погрешность, когда они существенны. Для верхнего предела укажите уровень значимости и условия модели. Для гипотезы добавьте наблюдательный тест и сильное возражение.
3. Добавляйте публикацию и её открытую версию в одну строку [каталога](research/sources.csv). Сохраняйте опубликованные ID. Префиксы D, O, H и C обозначают документы, наблюдения, гипотезы и контекст. Не переиспользуйте номер отозванной работы.
4. В `doi` пишите идентификатор журнальной статьи без префикса URL. Сверьте название и издание с [Crossref](https://search.crossref.org/). В `url` поместите HTTPS-ссылку на DOI или основной ресурс, в `additional_url` — открытый текст. Для архивного набора укажите ссылку на его собственный идентификатор в `url`. Не смешивайте год версии и дату проверки `reviewed`.
5. Кратко опишите результат и ограничения в `use_ru` и `note_en`. Впишите имя автора в `label_ru` и заголовок на английском в `label_en`. Дайте ссылку на источник рядом с утверждением в тексте. Для каждого снимка заполните [таблицу авторства](img/CREDITS.md). Если условия использования неясны, дайте ссылку на оригинал.
6. Проверьте сборку и оба README. При изменении входных данных объясните причину, опубликуйте способ получения, обновите соответствующую строку [SHA256SUMS](data/SHA256SUMS) и заново проверьте контрольные числа независимо от тестов.

## Проверка без сети · Offline checks

Из корня проекта, Python 3.10+ без сторонних библиотек. Для двух последних команд нужен Node.js.

```sh
python3 scripts/build.py
python3 scripts/check.py
node --check web/app.js
node --check web/data.js
```

Сборка заново создаёт библиотеку, таблицы расстояний и астрометрии по станциям, семь SVG, экспорты, данные лаборатории и прежнего путеводителя. Включайте результат в тот же коммит. В чистой копии после сборки `git diff --exit-code` не должен показывать изменений. Откройте [index.html](index.html) локально и проверьте русскую и английскую версии, четыре даты, поиск и ссылку на CSV. [Состав данных и проверки](data/README.md).

### Сборка портала и изданий

При правке главы синхронизируйте английскую пару, запустите [сборку сайта](portal/README.md) с Node.js 22.12+ и проверьте мобильное меню, поиск и лабораторию. После изменения версии или книжного текста заново создайте четыре книги и контрольные суммы. Файлы в web и корневые index.html, sw.js формируются при сборке. Исходники интерфейса хранятся в portal/src, стили в web/portal.css.

### Внешние ссылки

`python3 scripts/links.py D01 O05 H01` проверяет выбранные записи. Без аргументов скрипт проверяет весь каталог, включая открытые версии, последовательно с паузами. Сохранить отчёт можно через `python3 scripts/links.py > /tmp/oumuamua-links.csv`. Команда обращается к сторонним сайтам, запускайте её для проверенного списка URL. В обычную сборку она не входит.

Два ответа 404 или 410 требуют поиска нового адреса. Для 403, 429, сбоя TLS или таймаута повторите проверку позднее вручную. Ответ 200 подтверждает доступность страницы. Проверьте также название статьи, версию и возможные исправления.

### Обновления

[Автоматический поиск, отчёт, импорт метаданных DOI](research/monitoring.md) · [Численные эксперименты](analysis/README.md)

Для периодического обзора ищите в [SciX](https://scixplorer.org/), [Crossref](https://search.crossref.org/) и [arXiv](https://arxiv.org/) по именам 1I/2017 U1, A/2017 U1, Oumuamua и ʻOumuamua. Добавляйте astrometry, rotation, radiolysis, outgassing, non-gravitational acceleration и dark comets. Просматривайте новые ссылки на [O05](research/bibliography.md#o05) и [H01](research/bibliography.md#h01), ответы и исправления. Начать можно с [открытых вопросов](research/open-questions.md).

## English guide

Suggest a specific correction with the figure, table or dataset ID and the observation epoch. Separate measurements, upper limits, fitted parameters and hypotheses. Give at least one test and a material limitation for each new model. Preserve source IDs, keep the article and its open version together, include both annotations and check image reuse terms. Edit the source CSV and rebuild the tracked outputs with the commands above. Recheck original inputs and their digests before changing reference numbers. The optional network command `python3 scripts/links.py` checks only the trusted catalogue. Review HTTP errors manually.

See the [portal guide](portal/README.md) for the Node.js build, browser checks, offline test and book export.

## Версии · Releases

Update [VERSION](VERSION) and [CHANGELOG.md](CHANGELOG.md) together, rebuild and check the publication. Use a new annotated tag `vX.Y.Z` on the tested commit. Major versions change the data or command interface incompatibly, minor versions add material, patches correct errors. Do not move a published tag. Cite the exact tag and file path along with the original paper or archive.

Версия проекта относится к материалам и программам. Номер решения JPL, версии статей и идентификаторы наборов данных указываются отдельно.
