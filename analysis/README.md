# Запуск исследований · Numerical reproduction

[Русский](../README.ru.md) · [English](../README.md) · [Данные](../data/README.md) · [TODO](../TODO.md)

## Тетраэдры и поляризация 2I · 2.23

[Данные, обозначения и ограничения](../data/tetra/README.md) · [Сходимость](../data/tetra/stability.csv) · [Доли площади](../data/tetra/bounds.csv)

Из корня проекта можно повторить сравнение с восемью сериями Соболя по сохранённым интенсивностям. Для анализа достаточно NumPy 2.2.6, для графиков и тестов достаточно стандартной библиотеки.

```sh
python analysis/tetra_integral.py
python scripts/tetra_plots.py
git diff --exit-code -- data/tetra docs/plots
python scripts/check.py
```

Для повторного решения задачи рассеяния установите [зависимости](requirements.txt) и подготовьте три файла sil, pa и pe, как для [расчёта 2.21](../data/radii/README.md). Последняя сетка добавляет только промежуточные радиусы. В расчёте по 81 радиусу участвуют обе таблицы.

```sh
export OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1 OMP_NUM_THREADS=1
python analysis/check_dust_tetra.py --work WORK
python analysis/dust_tetra.py --work WORK --cache WORK/tetra --jobs 4
python analysis/dust_tetra.py --work WORK --cache WORK/tetra --jobs 4 --midpoints
python analysis/tetra_integral.py
```

## Два луча FORS2 · 2.22

[Архив, результаты и допущения](../data/fors/README.md) · [Реестр SHA-256](../data/fors/manifest.csv). Для пересчёта из таблиц интенсивностей и фона достаточно стандартной библиотеки Python 3.12. Из корня репозитория выполните

```sh
python3 analysis/fors_stokes.py
python3 scripts/fors_plots.py
git diff --exit-code -- data/fors docs/plots
```

Для повторного измерения пикселей нужны Python 3.12, [зависимости](requirements.txt), curl и gzip с поддержкой Unix compress. WORK обозначает каталог кэша вне проекта. Для повторных запусков при наличии файлов пропустите --download.

```sh
python -m pip install -r analysis/requirements.txt
python analysis/fors_archive.py WORK --download
python analysis/test_fors_beams.py
python analysis/fors_beams.py WORK
python analysis/fors_stokes.py
git diff --exit-code -- data/fors
```

Загрузчик сравнивает SHA-256 ответа архива. Измерительный скрипт проверяет контрольную сумму распакованного FITS. Последние знаки результата подгонки зависят от численных библиотек. При изменении входа сначала сверьте идентификаторы файлов и метаданные, сохраните исходную версию для сравнения.

**English.** Replay from versioned photometry uses only the standard library. For a fresh reduction use the second block, replacing WORK with a cache directory outside the project. The last digits of fitted coordinates may vary across platforms. The ESO night query includes the two detector files per exposure. Only CHIP1 contains the tracked central pair.

## Радиусы и повороты частиц 2I · 2.21

[Данные, ограничения, проверка симметрий](../data/radii/README.md) · [Границы долей](../data/radii/bounds.csv) · [Изменение поляризации](../data/radii/stability.csv)

Для повторения по опубликованным таблицам достаточно Python 3.12 и NumPy 2.2.6. Из корня проекта запустите

```sh
python analysis/test_dust_integral.py
python analysis/test_radii_integral.py
python analysis/radii_integral.py
python scripts/radii_plots.py
git diff --exit-code -- data/radii docs/plots
```

Для полного пересчёта нужны только три файла оптических констант sil, pa, pe из раздела 2.19 и то же окружение. Выберите внешний каталог WORK. Проверьте контрольные суммы до расчёта. Для воспроизведения оставьте 65 длин волн. Внешний кэш позволяет продолжить с последней полностью записанной длины волны.

```sh
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1
python analysis/check_dust_symmetry.py --work WORK
python analysis/check_dust_axis.py --work WORK
python analysis/check_axis_nodes.py --work WORK
python analysis/dust_radii.py --work WORK --cache WORK/radii --jobs 4
python analysis/dust_axis.py --work WORK --cache WORK/axis
python analysis/radii_integral.py
```

**English.** Replay and tests require only NumPy. To recompute the two scattering grids, use the optical constants and environment below. Set WORK to a directory outside the repository. Each solver caches complete wavelengths. Check the input hashes and compare the resulting tables to the tagged version at the precision reported in the chapter.

## Пыль 2I и отклик FORS2 · 2.19

[Отклик FORS2](https://bormaxi8080.github.io/ouamuamua/#compare/validation/fors2) · [Сетка длин волн](https://bormaxi8080.github.io/ouamuamua/#compare/validation/wavelengths) · [Ориентации](https://bormaxi8080.github.io/ouamuamua/#compare/validation/orientations) · [Доля агрегатов](https://bormaxi8080.github.io/ouamuamua/#compare/validation/admixture)

[Методика, формулы и манифесты](../data/bands/README.md). Из корня проекта в Python 3.12 с NumPy 2.2.6 пересчитайте результаты из сохранённых интенсивностей. Проверка границ включает пример, в котором сетка 5%, 20%, 50% пропускает допустимое решение.

```sh
python analysis/test_dust_integral.py
python analysis/dust_integral.py
python scripts/dust_plots.py
git diff --exit-code -- data/bands docs/plots
```

Для обновления исходных данных используйте отдельное окружение с [закреплёнными зависимостями](requirements.txt). В новый каталог WORK загрузите входы в соответствии с тремя манифестами. Размер и содержимое ответов архивов могут меняться. При несовпадении хеша потребуется сопоставить версии. Скрипт не перезаписывает изменившиеся входные файлы.

```sh
python -m pip install -r analysis/requirements.txt h5py==3.16.0 treams==0.4.7 miepython==3.0.2 pypdf==7.4.1
python - <<'PY'
from pathlib import Path
import subprocess,sys
sys.path.insert(0,'analysis')
from calibration_io import rows,check
from aggregate import URL,SHA
from dust_precision import GRAPHITE
folder=Path('WORK')
folder.mkdir(exist_ok=True)
inputs=[(r['file'],r['url'],r['sha256']) for source in ('validation/filters','bands/sources','bands/headers') for r in rows(source+'.csv')]
inputs.append(('sil',URL,SHA))
for key,digest in GRAPHITE.items():
    inputs.append((key,URL.replace('silD03','C'+key+'D03_0.10'),digest))
for name,url,digest in inputs:
    path=folder/name
    if not path.exists():
        subprocess.run(['curl','-fsSL','--retry','2',url,'-o',str(path)],check=True)
    check(path,digest)
PY
python analysis/dust_response.py --work WORK
python analysis/dust_control.py --work WORK
OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1 OMP_NUM_THREADS=1 python analysis/dust_spectrum.py --work WORK --cache CACHE --jobs 4
python analysis/dust_integral.py
```

**English.** The short path uses the saved intensities without network access. For a fresh run, download the manifest inputs and optical constants, verify file hashes, replay the direct comparison and rebuild the coupled scattering grid. Each completed wavelength is cached. The low-order comparison uses 17 wavelengths. Tiny differences in matrix arithmetic across platforms can affect the last digits.

## Отклик SWAN 2.18 · SWAN response

[Таблицы и формулы](../data/swan/README.md) · [Поля звёзд](https://bormaxi8080.github.io/ouamuamua/#compare/validation/uvfield) · [Ошибка прогноза](https://bormaxi8080.github.io/ouamuamua/#compare/validation/swanfit) · [Отклик](https://bormaxi8080.github.io/ouamuamua/#compare/validation/swanhistory) · [Выход воды](https://bormaxi8080.github.io/ouamuamua/#compare/validation/lyalpha)

Из корня проекта в среде Python 3.12 с [закреплёнными зависимостями](requirements.txt) можно повторить расчёт по включённым таблицам без сети.

```sh
python analysis/swan_archive.py
python analysis/swan_profiles.py
python analysis/swan_transfer.py
python scripts/swan_plots.py
git diff --exit-code -- data/swan docs/plots
```

Для обновления ответов ESA PSA, DataCite и VizieR выполните `python analysis/swan_archive.py --fetch WORK`, где WORK — новый каталог. Сначала сравните с [реестром](../data/swan/archive.csv). Время ответа в заголовке VizieR или новые продукты PSA могут изменить хеш. Команда `python analysis/swan_archive.py --work WORK` заменяет снимок каталогов и контрольные суммы в рабочей копии. Отдельно проверьте изменения числа записей и условий доступа.

Для полного пересчёта от пакетов SWAN подготовьте в WORK 45 пар L1 и L2 и таблицы коррекции наведения. Если эти файлы сохранились после предыдущего анализа, скрипт использует их повторно. Для шага со звёздами достаточно включённой таблицы [цветовых поправок](../data/validation/colours.csv).

```sh
python - <<'PY'
import sys
from pathlib import Path
from urllib.request import urlopen
sys.path.insert(0,'analysis')
from calibration_io import rows,check
from swan_pointing import OFFSETS
work = Path('WORK')
work.mkdir(exist_ok=True)
files = [(r['file'], r['url'], r['sha256'])
         for key in ('systematics/sky_files','validation/star_files')
         for r in rows(key+'.csv') if r['file'].startswith(('fsky','swan_'))]
for k,(name,sign) in enumerate([('pos','+'),('neg','-')]):
    url = 'https://swan.projet.latmos.ipsl.fr/resources/swand/idlsave/offset'+sign+'Zidl.dat'
    files.append((name,url,OFFSETS[k]))
for name,url,digest in files:
    path = work/name
    if not path.exists():
        with urlopen(url,timeout=120) as reply:
            path.write_bytes(reply.read())
    check(path,digest)
PY
python analysis/swan_beams.py --work WORK
python analysis/swan_profiles.py
python analysis/swan_transfer.py
python scripts/swan_plots.py
git diff --exit-code -- data/swan docs/plots
```

[Отдельный расчёт по парным экспозициям](phebus_pairs.py) требует таблицу фактических совместных наблюдений. Состав входа и статистика приведены в [методике](../data/swan/README.md). Текущий набор содержит только служебные записи PHEBUS и сценарии на основе опубликованной калибровки.

**English.** The first sequence reproduces the field, response and water comparisons offline. The second rebuilds ray directions from checksum-verified L1, L2 and sensor offsets. The catalogue fetch is optional and writes current replies into a new directory. Compare them with the snapshot before refreshing tables. Paired Lyα photometry requires a separate observational input.

## Метан 3I/ATLAS 2.17 · C86 methane

[Входные данные, источники и допущения](../data/methane/README.md) · [Каналы CH₃D](https://bormaxi8080.github.io/ouamuamua/#compare/validation/ethane) · [Линии H I](https://bormaxi8080.github.io/ouamuamua/#compare/validation/dispersion) · [Проверка D/H](https://bormaxi8080.github.io/ouamuamua/#compare/validation/methane17)

Из корня проекта в Python 3.12 с [зависимостями](requirements.txt) пересчитайте результаты по включённым таблицам без подключения к сети. Третий шаг использует результаты первых двух.

```sh
python analysis/methane_inputs.py
python analysis/methane_reference.py
python analysis/methane_sensitivity.py
git diff --exit-code -- data/methane
```

Чтобы начать с первичных файлов, загрузите [архив](https://zenodo.org/records/23246274/files/data.zip) и два x1d из [реестра](../data/methane/references.csv). В этом варианте оба извлечения проверяют SHA-256 перед чтением. Если STScI заменит файлы результатами новой обработки, сохраните их отдельно и сравните версии конвейера. Блокноты из ZIP не исполняются.

```sh
mkdir -p /tmp/atlas-c86
curl -fL https://zenodo.org/records/23246274/files/data.zip -o /tmp/atlas-c86/data.zip
python - <<'PY'
import csv
from pathlib import Path
from urllib.request import urlretrieve
with open('data/methane/references.csv') as f:
    for row in csv.DictReader(f):
        url = row['url']
        urlretrieve(url, Path('/tmp/atlas-c86') / url.rsplit('/',1)[1])
PY
python analysis/methane_inputs.py --archive /tmp/atlas-c86/data.zip
python analysis/methane_reference.py --work /tmp/atlas-c86
python analysis/methane_sensitivity.py
python scripts/methane_plots.py
git diff --exit-code -- data/methane docs/plots
```

**English.** The offline commands above replay the archived residuals, measure 13 lines per visit and calculate 216 D/H sensitivity cases. The second sequence also rebuilds the input tables from the pinned ZIP and two FITS files. Keep the archived CH₃D wavelength offset in place. The spectra of SMP LMC 58 test relative slopes only.

## Перенос между визитами 2.16 · NIRSpec transfer

[Методика и таблицы](../data/transfer/README.md) · [Проверка на сайте](https://bormaxi8080.github.io/ouamuamua/#compare/validation/crossvisit)

Для повторения из CSV от корня проекта используйте NumPy 2.2.6, SciPy 1.15.3 и Astropy 7.1.1 в Python 3.12. Скрипт сверки отношений требует только стандартной библиотеки.

```sh
python3 analysis/c03_ratios.py
python3 analysis/visit_transfer.py
python3 scripts/visit_plots.py
git diff -- data/transfer docs/plots
```

Для повторного извлечения перед этими командами выполните `python3 analysis/visit_ranges.py WORK` и `python3 analysis/visit_sources.py WORK`. Храните WORK вне репозитория. При изменении версии обработки или SHA-256 остановитесь и проверьте архивные продукты. В сохранённых числах возможно округление на разных реализациях BLAS.

**English.** Run the three commands offline from the repository root. To re-extract, run visit_ranges.py and visit_sources.py with a cache directory first. The first program downloads selected FITS headers and planes. Validate their hashes against [the manifest](../data/transfer/ranges.csv). The second constructs source matrices and spectra. Individual comparisons and their deletion checks are reproduced by visit_transfer.py.

## Общее поле MIRI 2.15 · Shared sky footprint

[Данные и допущения](../data/miri/README.md) · [Карта](https://bormaxi8080.github.io/ouamuamua/#compare/validation/footprint)

В научном окружении с Astropy, SciPy и NumPy воспроизведите расчёты из локальных таблиц.

```sh
python3 analysis/miri_response.py
python3 analysis/miri_overlap.py
python3 analysis/miri_excitation.py
python3 scripts/miri_plots.py
git diff -- data/miri docs/plots
```

Для полного повтора загрузите [три спектра](../data/miri/nebula.csv), [шесть кубов](../data/validation/miri_files.csv) и [список HITRAN под именем hit](../data/systematics/molecules.csv) в WORK. К первым трём командам добавьте `--work WORK`. Сначала проверьте изменения исходных данных и версий обработки.

**English.** The three calculations run offline from the archived CSV files. With `--work WORK` they also extract the reference spectra, MIRI spaxels, matched spectra and radiative branches from verified local inputs.

## Проверка моделей 2.14 · Model validation

[Границы проверок, входные файлы и версии](../data/validation/README.md) · [Сравнить результаты](https://bormaxi8080.github.io/ouamuamua/#compare/validation)

Из корня репозитория в научном окружении выполните команды ниже. Загрузка файлов из архивов нужна только для повторного извлечения. Сначала воспроизведите расчёт на сохранённых таблицах.

```sh
python3 analysis/heldout.py
python3 analysis/registration.py
python3 analysis/star_trials.py
python3 analysis/single_miri.py
python3 analysis/passbands.py
python3 scripts/validation_plots.py
git diff -- data/validation docs/plots
```

Аргумент `--work WORK` указывает на локальные входные файлы. Для первых четырёх скриптов это архивные кубы NRS2, zen86.zip, карты с калибровочными файлами SWAN и кубы MIRI соответственно. Для рассеяния нужны treams, miepython и данные ESO, CALSPEC и Draine. Для обновления сеток PSG запустите `python3 analysis/validation_psg.py WORK --request`. Если ответы изменились, сравните их контрольные суммы с прежними перед обновлением производных файлов.

**English.** The commands above reproduce the fits, aggregation and plots offline from the archived CSV files. Adding `--work WORK` rebuilds inputs from the local files listed in the methods. Only `validation_psg.py WORK --request` submits model parameters to the external service when responses are missing.

## Систематические ошибки 2.13 · Systematic uncertainties

[Методы и ограничения](../data/systematics/README.md) · [Сравнить шесть проверок](https://bormaxi8080.github.io/ouamuamua/#compare/systematics)

В отдельном окружении JWST запускают reduce_g235.py и cube_kernels.py. Для остальных расчётов используется научное окружение с NumPy, SciPy и Astropy. Для рассеяния нужны также miepython и treams. Скрипты kernel_errors.py, template_shifts.py, transport.py и dust_intervals.py без аргументов воспроизводят итоговые таблицы из сохранённых промежуточных данных. Код seasonal_swan.py сверяет исходные файлы с манифестом.

**English.** Keep the JWST reduction environment isolated. The [reproduction guide](../data/systematics/README.md) lists the CRDS context, fixed masks, file checksums, exposures and uncertainties. The four scripts above can rerun the final fits offline. Detector replay and stellar profiles require the original public inputs.

## Проверка погрешностей 2.11 · Uncertainties

[Команды и входные данные](../data/repeat/README.md) · [Шесть интерактивных сравнений](https://bormaxi8080.github.io/ouamuamua/#compare/repeat)

Для обновлённой проекции используйте swan_repeat.py и solar_repeat.py. Ранее опубликованные скрипты SWAN сохраняют старую геометрию для воспроизведения 2.10. Для отдельных кубов JWST запустите dithers.py. Без параметров miri_repeat.py и dust_repeat.py пересчитывают результаты из сохранённых спектров и интенсивностей.

**English.** Use swan_repeat.py and solar_repeat.py for the revised pointing. Earlier scripts retain the old projection for reproducibility. The [input guide](../data/repeat/README.md) includes all five scripts. The final MIRI and dust calculations work offline with the supplied tables.

## Калибровка 2.10 · Calibration

[Методика и команды](../data/calibration/README.md) · [Шесть проверок](https://bormaxi8080.github.io/ouamuamua/#compare/calibration) · [Контрольные суммы](../data/SHA256SUMS)

[Калибровка G235H](reduce_g235.py) требует отдельного окружения и двух тёмных кадров. [Парный расчёт](paired_water.py) без аргументов восстанавливает зональные ошибки и распределение отношения CO₂/H₂O из сохранённых данных. [Влияние каналов и глубина линий](line_checks.py), [геометрия сканирования](swan_pointing.py) и [сходимость для пыли](dust_precision.py) требуют исходных файлов. [Расчёт водорода](scan_response.py) можно повторить с сохранёнными рядами.

**English.** Run the JWST replay in its own environment. The [input guide](../data/calibration/README.md) specifies reference data and checksums. Running paired_water.py and scan_response.py without options reuses the archived tables. Regenerating the site uses only the final CSV files.

## Физика комы 2.9 · Coma physics

[Методика и команды](../data/retrieval/README.md) · [Шесть опытов](https://bormaxi8080.github.io/ouamuamua/#compare/retrieval)

Для сравнения зон и проверки ошибок используйте сохранённые сетки [PSG](psg_grid.py). Для [траекторий водорода](hydrogen.py) достаточно таблиц двух сенсоров, солнечного потока и эфемерид. [Размытие MIRI](observed_psf.py) и [рассеяние на агрегатах](aggregate.py) используют файлы из ссылок в методике. Численные эксперименты запускаются отдельно от сборки сайта.

**English.** The [methods and commands](../data/retrieval/README.md) list additional packages and input files. Reuse the saved spectral grids to avoid extra PSG requests. Rebuilding the books and website uses the committed tables offline.

## Повторный анализ 2.8 · Reanalysis

[Инструкции и версии библиотек](../data/reduction/README.md) · [Интерактивная проверка](https://bormaxi8080.github.io/ouamuamua/#compare/reduction)

Для восстановления спектров используйте отдельную среду JWST и пустой каталог данных. [Калибровка 20 кадров](reduce_nrs2.py) и [попарная подгонка](ring_fit.py) требуют исходников, места для промежуточных файлов и эталонов CRDS. Для проверки опубликованных чисел достаточно стандартной библиотеки Python. Команда `python3 scripts/check.py` пересчитывает суммы по картам и средние в кольце из сохранённых ячеек.

**English.** Use a new directory and the pinned JWST environment for the raw ramps. The [methods](../data/reduction/README.md) include the commands for both environments. The normal site build and tests read only the compact tables.

## Физические модели версии 2.5

Из корня проекта в среде Python 3.12 выполните

```sh
python3 -m pip install -r analysis/requirements.txt
python3 analysis/predict.py
python3 analysis/heat.py
python3 analysis/shine.py
python3 scripts/recoil.py
python3 scripts/physical_plots.py
python3 scripts/check.py
```

[Орбита и каталог MPC](../data/fit/README.md) · [Теплопроводность, газ, сетка и фотометрия](../data/physics/README.md) · [Пересборка сайта и книг](../portal/README.md). После установки расчёт идёт без сети. При обновлении входных данных сверяйте результаты и заново соберите сайт. Варианты прогноза в 2.5 дополняют исходный расчёт 2.4 и не перезаписывают его.

**English.** The four calculations run offline from archived inputs. The first three require the pinned scientific packages. The default build regenerates the gas grid and figures. The orbital, thermal and scattering tables require the explicit commands above.

## Повторить фотометрию версии 2.4

Установите зависимости из [requirements.txt](requirements.txt) для Python 3.12 и используйте curl для загрузки публичных файлов. [Манифесты, диапазоны байтов FLC, допущения и формулы](../data/observations/README.md). Запуск из корня репозитория.

```sh
python3 analysis/archive_inputs.py ../frames hst
python3 analysis/hubble.py ../frames
python3 analysis/archive_inputs.py ../frames acam
python3 analysis/acam.py ../frames
python3 analysis/archive_inputs.py ../frames niri
python3 analysis/niri.py ../frames
python3 analysis/archive_inputs.py ../frames gmos
python3 analysis/gmos_raw.py ../frames
python3 scripts/build.py
python3 scripts/check.py
```

Загрузчик сверяет SHA-256 до записи и при повторном использовании. При обновлении калибровок в архиве сохраните обе версии отдельно и повторите анализ. Большие FITS остаются за пределами Git. Публикацию можно собрать по производным CSV без сети. Допуски тестов не гарантируют побайтного совпадения вычислений с плавающей точкой на разных платформах.

## Просмотр без установки

Скачайте [архив выпуска](https://github.com/bormaxi8080/ouamuamua/archive/refs/tags/v2.23.0.zip), распакуйте целиком и откройте нужный HTML из папки lab. Соседние файлы JS содержат локальные данные. Сервер, ключи и подключение к сети для работы с моделями не нужны.

| Файл | Эксперимент | Что проверить |
|---|---|---|
| [matrix.html](../lab/matrix.html) | [12 объяснений](../docs/matrix.md) | Отберите гипотезы, испытывающие трудности с блеском |
| [flyby.html](../lab/flyby.html) | [Три пролёта](../docs/flyby.md) | Смените камеру, найдите ближайшую к Земле дату и сравните с открытием |
| [spin.html](../lab/spin.html) | [Пять форм](../docs/spin.md) | Измените ориентацию, сохраняя период и фильтр |
| [galaxy.html](../lab/galaxy.html) | [Звёзды Gaia DR2](../docs/backtrack.md) | Сравните две модели поля для home-3 |
| [mission.html](../lab/mission.html) | [Задача Ламберта](../docs/mission.md) | Сравните ветви при одинаковых датах вылета и прибытия |

## Три уровня воспроизведения

1. **Стандартная библиотека Python 3.10+.** Команды `python3 scripts/build.py` и `python3 scripts/check.py` в корне пересобирают каталог, графики, локальные данные и сетку Ламберта из зафиксированных таблиц. Тяжёлые расчёты и внешние запросы отдельно.
2. **Численные исследования.** Используйте Python 3.12 в виртуальном окружении. После установки зависимостей расчёт орбит, звёздных встреч и проверка перелётов не требуют сети. Выходные таблицы перезаписываются. Для сравнения с версией выпуска используйте чистую копию.
3. **Архивные кадры.** Для повторной обработки нужны полные [изображения Gemini](../data/gmos/inputs.csv). Оригинальные FITS хранятся во внешнем кэше. Алгоритм сверяет каждую контрольную сумму. Для просмотра результатов достаточно таблиц и SVG из проекта.

```sh
python3.12 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r analysis/requirements.txt
python3 analysis/fit.py
python3 analysis/robustness.py
python3 analysis/pairs.py
python3 analysis/encounters.py
python3 analysis/validate_mission.py
python3 analysis/gmos.py ../gemini-cache --download
python3 analysis/injection.py ../gemini-cache
python3 analysis/archive_headers.py ../gemini-cache --download
python3 analysis/photometry_audit.py ../gemini-cache
python3 scripts/build.py
python3 scripts/check.py
```

Для [сверки времени](../docs/archives.md) нужны три суммы Gemini/NIRI и заголовки 53 файлов WHT из gband, rband, iband и zband. Скрипт archive_headers.py повторяет зафиксированный список. Сравните [журнал с SHA-256](../data/photometry/manifest.csv) с версией из тега через `git diff`. При повторном запуске без `--download` все файлы читаются из указанной папки. Для сборки самого сайта и книг см. [инструкцию](../portal/README.md).

Базовая сборка включена в [GitHub Actions](../.github/workflows/check.yml). Последние разряды численных решений могут меняться с платформой. Сравнивайте с указанной в главах точностью. Файл [SHA256SUMS](../data/SHA256SUMS) относится к входным таблицам, а не к новым прогонам экспериментов. Причины различий с журналами и ограничения вынесены в [динамику](../docs/refit.md), [фотометрический анализ](../docs/gmos.md) и [галактическую реконструкцию](../docs/backtrack.md).

**English.** Extract the complete archive and open a lab file in a browser. To regenerate the publication from the archived tables, run the two scripts in step 1. For fresh fits and integrations run the optional Python 3.12 commands in the repository root. Install dependencies and fetch the ten GMOS files, three NIRI stacks and 53 ACAM header blocks online. For later runs omit --download. See the [site build](../portal/README.md) for the portal and books. The numerical scripts replace their derived CSVs. Keep baseline outputs for comparison.
