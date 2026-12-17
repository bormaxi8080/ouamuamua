# Карта данных · Data guide

[Главная](../README.ru.md) · [English](../README.md) · [Контрольные суммы](SHA256SUMS) · [Блокнот с результатами](../notebooks/checks.ipynb)

| Вопрос | Источник и уровень обработки | Что можно проверить |
|---|---|---|
| Меняет ли выбор ориентаций вывод для тетраэдров 2I? | [Квадратура и проверка поворотов](tetra/README.md) | [Углы](tetra/angles.csv), [радиусы](tetra/steps.csv), [границы долей](tetra/bounds.csv) |
| Как расходятся два луча FORS2? | [Ночь 19–20 марта, стандарты и апертуры](fors/README.md) | [Координаты](fors/positions.csv), [отклик](fors/standards.csv), [фон](fors/scan.csv), [поляризация](fors/growth.csv), [проверки](fors/controls.csv) |
| Что меняют радиусы и повороты пыли 2I? | [Две формы и проверка оси цепочки](radii/README.md) | [Размеры](radii/steps.csv), [серии](radii/series.csv), [направления](radii/angles.csv), [доли](radii/bounds.csv), [устойчивость](radii/stability.csv) |
| Хватает ли длин волн для пыли 2I? | [Оптика FORS2 и рассеяние](bands/README.md) | [Сходимость](bands/stability.csv), [повороты](bands/replicas.csv), [допустимые доли](bands/allowed.csv) |
| Как изменялся отклик SWAN? | [Наблюдения, архивы и методика](swan/README.md) | [Звёзды](swan/comparison.csv), [эпохи](swan/history.csv), [вода](swan/scenarios.csv) |
| Как изменяют D/H вычитание этана и выбор каналов? | [Архив C86 и спектры калибратора](methane/README.md) | [Шкала](methane/slopes.csv), [216 расчётов](methane/sensitivity.csv) |
| Переносятся ли ошибки между визитами? | [28 экспозиций NIRSpec и статья C03](transfer/README.md) | [Отбор каналов](transfer/masks.csv), [парные разности](transfer/pairs.csv), [подгонка воды](transfer/water.csv), [округление](transfer/ratios.csv) |
| Повторяется ли избыток на одном участке комы? | [MIRI, программа 9442 и туманность SMP LMC 058](miri/README.md) | [Маски](miri/tiles.csv), [интегралы](miri/overlap.csv), [ширины](miri/widths.csv), [прогноз](miri/forecast.csv), [перенос](miri/excitation.csv) |
| Переносятся ли оценки на другие данные? | [Проверка моделей](validation/README.md) | [Прогноз шума](validation/differences.csv), [вода](validation/gls.csv), [примеси](validation/offsets.csv), [звёзды](validation/stars.csv), [экспозиции](validation/exposures.csv), [фильтры](validation/polarisation.csv) |
| Как влияют допущения о сигнале и приборе? | [Систематические ошибки](systematics/README.md) | [JWST](systematics/uncertainty.csv), [сдвиги](systematics/shifts.csv), [звёзды](systematics/standards.csv), [перенос](systematics/transfer.csv), [соседние линии](systematics/neighbors.csv), [смеси](systematics/bands.csv) |
| Что меняется при повторных измерениях? | [Погрешности и поправка SWAN](repeat/README.md) | [JWST](repeat/scatter.csv), [SWAN](repeat/schedule.csv), [MIRI](repeat/windows.csv), [пыль](repeat/polar.csv) |
| Насколько устойчивы выводы? | [Калибровки и ошибки](calibration/README.md) | [Пары JWST](calibration/paired.csv), [каналы CH₄](calibration/influence.csv), [MIRI](calibration/depth.csv), [время SWAN до поправки 2.11](calibration/scan.csv), [сходимость](calibration/precision.csv) |
| Как измерить температуру и выход воды? | [JWST, SWAN, GOES и модели рассеяния](retrieval/README.md) | [Карта](retrieval/spaxels.csv), [ковариации](retrieval/covariance.csv), [водород](retrieval/hydrogen.csv), [пыль](retrieval/aggregate.csv) |
| Что меняет повторная обработка? | [20 кадров NRS2 и 48 карт SWAN](reduction/README.md) | [Кольцо](reduction/ring.csv), [небо](reduction/fields.csv), [расход воды](reduction/recovery.csv), [размытие](reduction/transfer.csv), [метан](reduction/weights.csv), [смеси пыли](reduction/mixtures.csv) |
| Как влияют фон и апертура? | [Проверка спектров и моделей](audit/README.md) | [CO](audit/co.csv), [изотопы углерода](audit/carbon.csv), [метан](audit/methane.csv), [вода](audit/water.csv), [поляризация](audit/reflection.csv) |
| Чем различаются три объекта? | [Сравнение эпох и методов](comparison/README.md) | [Пролёты](comparison/orbits.csv), [газ и поляризация](comparison/atlas.csv), [профили MIRI](comparison/miri.csv) |
| Как предсказать положение на снимках Hubble? | [Сопоставление MPC и 16 решений](fit/README.md) | [Прогноз для 30 позиций и разбор порогов](fit/forecast-rows.csv) |
| Хватает ли импульса газа и запаса H₂? | [Условия и код](physics/README.md) | [Отдача](physics/aperture.csv), [нагрев](physics/heating.csv), [запас](physics/inventory.csv) |
| Как предсказать блеск на следующую дату? | [HST и CFHT, таблица O13](physics/belton.csv) | [Прогнозы и моменты](physics/predictions.csv), [ошибки](physics/skill.csv) |
| Как объект двигался относительно Земли и Солнца? | [Два ответа Horizons и параметры SBDB](orbital/README.md) · модель JPL № 16 | [617 пар расстояний](orbital/distances.csv), [проекция орбиты](../figures/orbit.svg), [временные ряды](../figures/distance.svg) |
| Что измерили за одну ночь? | [14 измерений](photometry/bannister.csv), перенесённых из [Bannister et al., таблица 1](https://arxiv.org/pdf/1711.06214#page=5) | [Фотометрия по фильтрам](../figures/photometry.svg) и [пересчёт звёздных величин](../docs/physical-properties.md) |
| Как две модели согласуются с положениями? | [Выгрузка и проверка исходной книги Micheli et al.](astrometry/README.md) · 216 строк, обе модели в одной записи | [Безразмерные остатки](astrometry/residuals.csv), [диаграмма](../figures/residuals.svg), [проверка по 28 кодам MPC](astrometry/stations.csv) и [разница между выборками](../docs/acceleration.md) |

## Как читать таблицы

**Эфемерида.** `time_tdb` — момент в шкале TDB. `sun_au` и `earth_au` — геометрические расстояния в а.е. `earth_million_km` — расстояние до центра Земли в миллионах километров. Это расчёт по трёхмерным векторам, в том числе для эпох до первой зарегистрированной позиции. [Запросы и формулы](orbital/README.md).

**Фотометрия.** `mjd` — модифицированная юлианская дата из таблицы. `instrument` и `filter` задают комбинацию прибора и фильтра. `exposure_s` — экспозиция в секундах, `stack_n` — число кадров. `mag` и `sigma_mag` — звёздная величина и её опубликованная ошибка. Сравнивайте изменения блеска внутри одного фильтра и учитывайте экспозицию. Разные полосы измеряют разные участки спектра. Источник и методика — [O02](../research/bibliography.md#o02).

**Астрометрия.** Время `jd_ut` и флаг `accept` скопированы из файла издателя. Сопоставление по `source_row` сохраняет повторяющиеся эпохи. Код обсерватории `mpc` следует читать как строку. [Определения компонент](astrometry/README.md). Здесь доступны остатки готовых решений. Для новой орбиты нужны исходные углы и модель движения наблюдателей.

Все CSV записаны в UTF-8 с запятой между полями и точкой в десятичных дробях. Хеши 16 входных файлов проверяет [скрипт](../scripts/check.py). При повторной загрузке сверяйте дату, версию и метаданные. Для пересборки используйте [инструкцию](../CONTRIBUTING.md).

**English.** The three groups contain computed geometric distances, published filter photometry and normalized residuals from two existing orbit fits. The time columns have different definitions. Do not join them on unconverted dates. The notebook checks a distance minimum, a flux ratio and residual counts. The repository does not contain raw FITS exposures. See the [archive guide](../docs/archives.md) for programme IDs.

[Повторная подгонка по выписанным отдельно углам](../docs/refit.md) использует собственную модель наблюдений.

## Дополнительные данные лаборатории

| Набор | Метод | Основной результат |
|---|---|---|
| [27 рядов Horizons](flyby/vectors.csv) | [Сравнение пролётов](../docs/flyby.md) | Геометрия движения трёх объектов и планет |
| [Астрометрия](fit/angles.csv) | [Подгонка](../docs/refit.md) | [Шесть решений](fit/solutions.csv) |
| [GMOS](gmos/inputs.csv) | [Обработка десяти кадров](../docs/gmos.md) | [Апертура и фон](gmos/apertures.csv) |
| [Gaia DR2](galaxy/gaia-dr2.csv) | [Два галактических поля](../docs/backtrack.md) | [Распределения по звёздам](galaxy/encounters.csv) |
| [Граничные состояния](mission/endpoints.csv) | [Прямые перелёты](../docs/mission.md) | [Сетка Ламберта](mission/transfers.csv) |
| [28 исключений станций](fit/sensitivity.csv) | [Зависимость от допущений](../docs/robustness.md) | [256 повторных подгонок](fit/nonlinear.csv) |
| [Заголовки GMOS](gmos/headers.csv) | [Искусственные комы](../docs/gmos.md) | [Частота восстановления](gmos/injection.csv) |
| [NIRI и WHT](photometry/manifest.csv) | [Архивный практикум](../docs/archives.md) | [Время и число экспозиций](photometry/bannister.csv) |
| [Сближения по Horizons](flyby/events.csv) | [Интерполяция вокруг минимума](../docs/flyby.md) | 6 эпох по шкале TDB |
| [Gaia DR3](galaxy/gaia-dr3.csv) | [Запрос сопоставления](galaxy/gaia-dr3-query.txt) | [Сравнение с DR2](galaxy/dr3-test.csv) |
| [Сценарии через Юпитер](mission/assists.csv) | [Метод и допущения](../docs/mission.md) | 1 986 решений геометрической задачи |

[Проверка импульса CO и CO₂](physics/README.md) · [180 сценариев](physics/recoil.csv) · [Проверка отбора астрометрии](astrometry/README.md) · [Фотометрия NIRI и время ACAM](photometry/README.md)
