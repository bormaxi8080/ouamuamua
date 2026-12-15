# Работа с библиотекой · Library methods

[Каталог](bibliography.md) · [CSV](sources.csv) · [BibTeX](library.bib) · [RIS](library.ris) · [CSL JSON](library.csl.json) · [Граф цитирования DOT](citations.dot) · [Авторы и ORCID](metadata.json)

Первая подборка из 65 записей содержит редакционные аннотации. Расширение v1.1 добавляет 113 тематически отобранных работ. Для них отмечена библиографическая проверка и даны вопросы для чтения по теме. Проверка названия, DOI и издания не подразумевает прочтения полного текста. Индексирование в Crossref само по себе не подтверждает рецензирование. [Проверка 99 адресов](link-review.md) относится к исходной подборке v1.0.

15 декабря 2026 года в [Crossref](https://api.crossref.org/works?query.title=Oumuamua&filter=type:journal-article&rows=200) выполнены запросы по заголовкам Oumuamua, interstellar 2I Borisov, 3I ATLAS interstellar, до 200 результатов на запрос. Отобраны работы по наблюдениям, динамике, происхождению, конкурирующим объяснениям и миссиям. Убраны одноимённые авторы вне астрономии, повторы DOI и известные повторы препринтов. Выдача сервиса меняется. Фиксированный срез хранится в CSV и JSON.

Узлы графа — статьи с DOI. Стрелка A → B означает, что Crossref отдаёт DOI B в списке литературы A. Нет стрелки, если издатель не передал DOI или вторая работа вне подборки. Число стрелок не измеряет достоверность гипотезы. Для локального просмотра в Graphviz выполните `sfdp -Tsvg research/citations.dot -o /tmp/citations.svg`. ORCID присутствует только при наличии в метаданных. Имя первого автора в CSV служит для поиска, полный список авторов журнальных работ доступен в экспорте.

**Import.** Open one of the three exports in your reference manager. Stable IDs link back to the catalogue. Bibliographic screening records carry reading prompts by topic. The directed graph contains only DOI matches within the sample. Raw and derived columns are documented in [Contributing](../CONTRIBUTING.md).
