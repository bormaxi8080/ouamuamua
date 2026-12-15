# Source audit · Micheli et al. (2018)

[Интерпретация](../../docs/acceleration.md) · [Статья и Fig. 2](https://doi.org/10.1038/s41586-018-0254-4) · [Таблица издателя](<https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-018-0254-4/MediaObjects/41586_2018_254_MOESM2_ESM.xlsx>) · [Производная таблица](residuals.csv)

The residuals are in **MOESM2**, tabs **ab** and **cd**. Verify the headers before use. The [other workbook](<https://static-content.springer.com/esm/art%3A10.1038%2Fs41586-018-0254-4/MediaObjects/41586_2018_254_MOESM1_ESM.xlsx>) contains comet names, A1, e and q. Link text on the article page can be misleading.

**SHA-256 MOESM2** · `7ce4d594c743e72da805cec0f3f94eca6ad99524fd16a8ff7dd73659864dd91b` · downloaded 2026-12-15.

Из корня проекта выполните `python3 scripts/extract_residuals.py --download` для повторной загрузки либо передайте локальный путь к файлу вместо флага. [Конвертер](../../scripts/extract_residuals.py) проверяет хеш, заголовки и совпадение эпох, наблюдаемых координат и ошибок между листами. Сначала сверьте изменения с источником, если хеш не совпадает. Для обычной сборки сеть не нужна.

- **source_row** — номер строки Excel. Объединение по одной дате ненадёжно, в таблице встречается повтор эпохи.
- **accept** — флаг из приложения. В CSV все 216 строк. В график входят 209 строк с единицей, включая 30 для HST. У статьи и SBDB другое число принятых позиций. [Подробности](../../docs/acceleration.md).
- **jd_ut** — исходный JD UT. Не смешивать с TDB таблицы Horizons. **mpc** — код обсерватории, хранить как строку.
- **ab_ra, ab_dec, cd_ra, cd_dec** — остатки RES_RA / SIG_RA и RES_DE / SIG_DE. Безразмерные, округлены до семи знаков после запятой. Поправка cos δ уже включена в столбцы прямого восхождения.

В [таблице по кодам MPC](stations.csv) значение `none` соответствует полной выборке. В остальных строках `omitted_mpc` задаёт единственный исключённый код. `omitted_rows` и `remaining_rows` — размеры исключённой и оставшейся групп. Для каждой модели столбцы `*_rms` и `*_above_3sigma` содержат среднеквадратичное отклонение и число позиций за порогом. Пересчёт выполняет `python3 scripts/stations.py`.

Запустите `python3 scripts/measurements.py`. При проверке порога используется максимум двух абсолютных нормированных компонент одной позиции. При расчёте RMS берётся корень из среднего квадрата по всем компонентам. Это анализ опубликованных остатков, без самостоятельной подгонки орбиты.
