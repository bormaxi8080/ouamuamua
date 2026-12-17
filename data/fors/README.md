# 2I/Борисов · Два луча FORS2

[Наблюдения в статье](https://www.nature.com/articles/s41467-021-22000-x#Tab1) · [Методика авторов, формулы 3–7 и рисунок 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC8009915/) · [Стандарты ESO](https://www.eso.org/sci/facilities/paranal/instruments/fors/tools/FORS_Std.html) · [Поляриметрия ESO](https://www.eso.org/sci/facilities/paranal/instruments/fors/inst/pola.html) · [Оптические веса](../bands/README.md) · [Модели пыли](../radii/README.md)

## Поиск в архиве

[Запрос ESO TAP](https://archive.eso.org/tap_obs/sync?REQUEST=doQuery&LANG=ADQL&FORMAT=csv&QUERY=select%20%2A%20from%20dbo.raw%20where%20instrument%3D%27FORS2%27%20and%20mjd_obs%3E%3D58927.5%20and%20mjd_obs%3C58928.5%20order%20by%20mjd_obs%2Cdp_id) охватывает период с 12 UTC 19 марта до 12 UTC 20 марта 2020 года, правая граница исключена. В [журнале](night.csv) 786 файлов. Один файл относится к одной матрице. Столбец run показывает, какие файлы загружены для этого исследования. Среди 80 файлов стандартов в режиме POLARIMETRY взяты все 40 с фильтрами v_HIGH и R_SPECIAL. Для кометы выбраны 32 файла программы 104.20TY.004. Для оценки смещения на первой матрице добавлены два набора по 20 кадров нулевой экспозиции с тем же режимом 200Kps/2ports/low_gain и объединением пикселей 2 × 2. Это дневные наборы до и после наблюдений. В журнале есть обычные сумеречные плоские поля V, но нет соответствующих R или пары поляриметрических плоских полей.

| Серия | Цель | Фильтр | Начало первой экспозиции UTC | Углы | Использование |
|---|---|---|---|---:|---|
| 2IV | 2I | v_HIGH | 03:02:33 | 8 | Комета |
| 2IR | 2I | R_SPECIAL | 03:27:01 | 8 | Комета |
| short1, short2 | Vela1 95 | v_HIGH | 04:12:44 и 04:19:15 | по 2 | Обе серии обрываются до смены лучей на 45° |
| VelaV, VelaR | Vela1 95 | V и R | 04:21:38 и 04:24:56 | по 4 | Поляризованный стандарт |
| WDV, WDR | WD 1620-391 | V и R | 08:35:32 и 08:39:03 | по 4 | Стандарт малой поляризации |

В [парах матриц](frames.csv) для каждой экспозиции совпадают DATE-OBS, угол пластинки, позиционный угол и фильтр. Проверены заголовки обоих файлов. Программа стандартов 60.A-9203(E). chip1 обозначает CCID20-14-5-3 (Thor), chip2 — CCID20-14-5-6 (Belenos). Обе используют COLL_SR и WOLL_34. Шаг по заголовку равен 2 × 0,126″. Координаты xref, y1, y2 задают начало отсчёта оптики в FITS. Их нельзя автоматически принимать за центры изображений после разделения лучей.

[Реестр входов](manifest.csv) содержит ссылки на полный журнал и 112 исходных файлов ESO, объём в байтах, SHA-256 транспортного файла и отдельно распакованного FITS. В [реестре смещения](bias.csv) gain дан в электронах на ADU, ron в электронах. В каталоге проекта хранятся результаты измерений и идентификаторы. Права на исходные наблюдения сохраняются за их владельцами.

## Воспроизведение архива

[Код отбора](../../analysis/fors_archive.py) · [Зависимости](../../analysis/requirements.txt). Python 3.12, curl и gzip с поддержкой Unix compress. Каталог WORK выбирается вне репозитория.

```sh
python -m pip install -r analysis/requirements.txt
python analysis/fors_archive.py WORK --download
git diff --exit-code -- data/fors
```

Без параметра --download используется локальный кэш. При изменении контрольной суммы загрузчик останавливается. В ответе TAP могут измениться служебные поля. В таком случае сравните состав и порядок файлов с night.csv до обновления реестра.

Based on observations collected at the European Southern Observatory under ESO programmes 104.20TY.004 and 60.A-9203(E), including calibration data obtained from the ESO Science Archive Facility. The selection spans one UTC noon-to-noon interval. Both detector files were inspected for each polarimetric exposure. The two incomplete Vela sequences remain in the inventory for provenance.
