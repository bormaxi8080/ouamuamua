# Работа с библиотекой · Library methods

[Проверка 17 декабря · Review log](review.md) · [Источники чисел · Claims](claims.json) · [Указатель PDF](fulltext.csv) · [Кандидаты](candidate-review.csv)


[Каталог](bibliography.md) · [CSV](sources.csv) · [BibTeX](library.bib) · [RIS](library.ris) · [CSL JSON](library.csl.json) · [Граф цитирования DOT](citations.dot) · [Авторы и ORCID](metadata.json)

Первая подборка из 65 записей содержит редакционные аннотации. Расширение v1.1 добавляет 113 тематически отобранных работ. С v1.12 для каждой такой работы составлена отдельная двуязычная аннотация. Использованы доступные авторские резюме через OpenAlex, [резюме издателя для C37](https://www.sciencedirect.com/science/article/abs/pii/S003206332100180X) и фрагменты открытых версий. Ссылки на открытые копии из OpenAlex могут вести к препринтам с другими формулировками. Проверка названия, DOI и издания не подразумевает прочтения полного текста. Индексирование в Crossref само по себе не подтверждает рецензирование. [Проверка 99 адресов](link-review.md) относится к исходной подборке v1.0.

15 декабря 2026 года в [Crossref](https://api.crossref.org/works?query.title=Oumuamua&filter=type:journal-article&rows=200) выполнены запросы по заголовкам Oumuamua, interstellar 2I Borisov, 3I ATLAS interstellar, до 200 результатов на запрос. Отобраны работы по наблюдениям, динамике, происхождению, конкурирующим объяснениям и миссиям. Убраны одноимённые авторы вне астрономии, повторы DOI и известные повторы препринтов. Выдача сервиса меняется. Фиксированный срез хранится в CSV и JSON.

Узлы графа — статьи с DOI. Стрелка A → B означает, что Crossref отдаёт DOI B в списке литературы A. Нет стрелки, если издатель не передал DOI или вторая работа вне подборки. Число стрелок не измеряет достоверность гипотезы. Для локального просмотра в Graphviz выполните `sfdp -Tsvg research/citations.dot -o /tmp/citations.svg`. ORCID присутствует только при наличии в метаданных. Имя первого автора в CSV служит для поиска, полный список авторов журнальных работ доступен в экспорте.

**Import.** Open one of the three exports in your reference manager. Stable IDs link back to the catalogue. Bibliographic screening records carry reading prompts by topic. The directed graph contains only DOI matches within the sample. Raw and derived columns are documented in [Contributing](../CONTRIBUTING.md).

## Второй отбор · Second pass

На 15 декабря 2026 года [32 кандидата](runs/2026-12-15/candidates.json) сопоставлены с OpenAlex по DOI. В [таблице решений](selection.csv) десять выбранных журнальных записей C94–C103 проверены дополнительно через Crossref и снабжены аннотациями по резюме. Для остальных указаны задачи проверки. Запись типа article в индексе сама по себе не устанавливает наличие независимой рецензии. Флаг отзыва в OpenAlex не был установлен ни для одной из 145 проверенных записей. Отсутствие флага не исключает исправлений. Полные тексты не распространяются.

The v1.12 selection adds ten journal records checked against Crossref. The 113 earlier entries now have individual reading notes based on author abstracts or selected paper passages. Full methodological review remains open. The [decision table](selection.csv) preserves all 32 candidates including software, datasets and preprints.

## Проверка доступности полного текста · PDF access

[Манифест 113 работ](access.csv) фиксирует открытые PDF на 15 декабря 2026 года. Получено 105 файлов, ещё восемь записей представлены резюме. Для каждого полученного документа проверены извлечение текста со страниц и пересечение слов заголовка длиной от четырёх латинских букв или цифр с первой страницей. Доля совпадений служит индикатором для сверки. Версия препринта может отличаться от журнальной. Столбец basis указывает основу аннотации. Открытые файлы могут меняться, поэтому для сверки указаны SHA-256. Автоматическая проверка пригодности файла не заменяет научного рецензирования работы.

The manifest records 105 searchable PDF files and eight abstract-only records. The first-page overlap is the fraction of unique title tokens of four or more ASCII alphanumeric characters found on the first page. Checksums identify the versions fetched. The files are held outside the repository. Availability and text extraction do not imply an expert reading of every page.

## Аудит 15 декабря 2026 года, UTC

Проверены 191 запись и 164 уникальных DOI в выделенном поле. [Таблица OpenAlex](doi-status.csv) содержит 164 точных совпадения по DOI, включая 161 запись типа article, два письма и обзор. В 27 строках у проекта отдельное поле DOI пусто. Среди них есть документы и ссылки на идентификаторы наборов данных. Они не проходили проверку статей. У 164 работ не установлен флаг отзыва. Это ограниченный срез метаданных. Он не позволяет заключить, что у работ нет исправлений.

По модели доступа OpenAlex получены 52 gold, 52 bronze, 40 green, 13 hybrid и 7 closed. Это классификация сервиса на дату запроса. Отметка closed не исключает копии на сайте автора. Доступный для чтения текст может оставаться защищённым. См. [проверку файлов](access.csv) и [условия повторного использования](../RIGHTS.md).

В [срезе Crossref](crossref-status.csv) после удаления разметки, нормализации Unicode, регистра и пунктуации совпали все 164 заголовка. При расхождении года сверили выходные сведения журналов. У [H10](https://doi.org/10.1016/j.newast.2021.101730), [O19](https://doi.org/10.1016/j.actaastro.2018.10.046), [C19](https://doi.org/10.1016/j.actaastro.2020.11.038) и [C25](https://doi.org/10.1016/j.asr.2021.06.052) год OpenAlex на единицу меньше года выпуска. В каталоге сохранили год печатного выпуска по Crossref. Наличие онлайн-публикации в более раннем году требует отдельного подтверждения.

В поле relation.correction у [C43](bibliography.md#c43) нашли [авторскую поправку](https://doi.org/10.1038/s41550-021-01367-3). Eric Villard получил дополнительную аффилиацию ESO. Научные результаты эта поправка не меняет. Отдельной работой в счётчике её не считали. У прочих записей просмотренные поля не дали таких сигналов. В пакетном запросе проверяются update-to и связи relation. Сайты издателей, Crossmark и последующие дискуссии нужно проверять дополнительно. Например, пересмотр предела CO из [O06](bibliography.md#o06) обнаруживается в тексте [H18](bibliography.md#h18). [Проверка импульса](../data/physics/README.md).

В каталог добавлены [C104](bibliography.md#c104), [C105](bibliography.md#c105) и [C106](bibliography.md#c106). Их списки литературы добавили 38 связей. Перепроверка старых записей выявила ещё 32 ссылки на новые узлы. Итого 1 994 направленные связи в выборке. Цитирование в обе стороны возможно при обмене препринтами и обновлениях метаданных. По направлению ребра нельзя восстанавливать порядок открытия.

**English.** The catalogue now includes 191 records. Both Crossref and OpenAlex matched all 164 article DOIs. One linked correction affected an author affiliation. Four years differ from OpenAlex and retain the Crossref print year. This is a bibliographic audit, with individual scientific checks documented in the research chapters. Full methodological review of every paper remains open.
