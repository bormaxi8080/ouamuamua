"""Produce offline English experiments from the same controls and calculations as Russian."""
from pathlib import Path
import csv
import json
import re

ROOT=Path(__file__).resolve().parents[1]
LAB=ROOT/'lab'
LABELS="""Скорости при разных сроках перелёта|Speeds by flight duration
Проекция вращающегося тела|Projected spinning body
Изменение блеска со временем|Brightness over time
Траектории звезды и Солнца|Stellar and solar tracks
Агрегат|Aggregate
Азимут|Azimuth
Библиотека|Library
Блеск|Brightness
Блик|Glint
В пути|Flight years
Венера|Venus
Вид|View
Вид с полюса → экватор|Pole → equator
Восточная долгота|East longitude
Все|All
Вслед за телом|Follow
Выживание|Survival
Вытянутое тело|Prolate
Гипотеза|Hypothesis
Дата старта|Departure
Диск|Disc
Длинная|Long
Дней/с|Days/s
Другие эпохи|Other encounters
Дуга|Arc
Задача Ламберта|Lambert problem
Звезда|Star
Земля|Earth
К сближению|Closest approach
Какие данные различают гипотезы|Which observations discriminate between models
Камера|Camera
Короткая|Short
Манёвр у Юпитера|Jupiter impulse
Марс|Mars
Маршрут|Route
Масштаб|Zoom
Меркурий|Mercury
Методика|Methods
Миллионы лет назад|Myr ago
Минимум|Lowest
Минимум до центра Солнца|Closest solar distance
Модели и источники|Models and references
Модель|Model
Можно ли догнать|Can we catch
Момент|Time
Наклон|Inclination
Начальная фаза|Initial phase
Небо с Земли|Sky from Earth
Нептун|Neptune
Неровный фрагмент|Irregular
Нулевой начальный поток. Измените фазу или наклон для нормировки.|Zero initial flux. Adjust the phase or tilt.
Нутационный угол|Nutation angle
Объект|Object
От Солнца|Sun-centred
Открытие|Discovery
Относительно|Relative to
Оценка|Rating
Очень близкий проход. Тепловая нагрузка не оценена.|Close solar pass. Thermal safety unknown.
Пауза|Pause
Пересечение Солнца. Траектория физически невозможна.|Solar crossing. This trajectory is impossible.
Плоскость|Plane
По следам межзвёздного объекта|Tracing the interstellar visitor
Положение для наблюдателя|Observer position
Полоса|Passband
Прецессия|Precession
Проверить|Test
Пуск|Play
Пыль|Dust
Радиус зоны|Zone radius
Сатурн|Saturn
Сброс вида|Reset
Скорость истечения|Exhaust speed
Содержание|Contents
Солнце|Sun
Сравнить с|Compare with
Строк|Rows
Техническая реализуемость не проверена.|Feasibility has not been established.
Тип|Type
Тонкий лист|Thin sheet
Траектории на фоне эклиптики|Orbits and ecliptic
Три пролёта|Three flybys
У Земли|Nearest Earth
У Солнца|Perihelion
Уравнения Эйлера|Euler equations
Уран|Uranus
Ускорение|Acceleration
Фазовый угол|Phase angle
Форма и кривая блеска|Shape and light curve
Формулы и ограничения|Method and limits
Фотометрия|Photometry
Широта|Latitude
Эпоха|Epoch
Юпитер|Jupiter
а.е.|au
вид|aspect
встреча|flyby
г.|yr
д|d
изм.|points
км/с. Альтернативная модель даёт|km/s. Alternate field
км/с|km/s
км²/с²|km²/s²
км|km
медиана минимума|median closest distance
механизм|mechanism
мин|min
млн лет назад|Myr ago
на сетке|on grid
наблюдательный класс|observational class
наклон|tilt
пк|pc
поток|flux
проверка данных|data check
происхождение|origin
расстояние|distance
сетка|grid
состав|composition
ч|h
эклиптика|ecliptic"""

PARAGRAPHS={
    'flyby':['Drag to turn the view. Rings are in au. Markers on other arcs show the same offset in days from their own perihelion dates. Planet positions refer to the selected year.',
             'The sky view shows geometric ecliptic directions. Sizes are illustrative. Buttons use daily samples.',
             'Approximate coordinates with light time and aberration for the chosen date. The map remains geometric.'],
    'matrix':['+ compatible under assumptions · ! physical tension · ? insufficient data · — no prediction. These editorial assessments cannot be added or interpreted as probabilities.'],
    'galaxy':['Teal shows 1I, gold the chosen star and grey the Sun. The nominal projection uses 50,000-year samples and may miss the closest point. The readouts give conditional encounter statistics.'],
    'mission':['Choose a departure date, flight time and arc from Earth to the predicted position of 1I. Curves compare different arrival times for the same departure.',
               'Teal shows Earth departure excess and gold the encounter speed in km/s. Red ticks denote solar crossings. Click the chart to select a duration in years.',
               'Dates are rounded to the ephemeris grid. Total propulsion and braking requirements are excluded.',
               'Two-arc geometric estimate with an instantaneous burn.'],
    'spin':['Teal shows twelve model hours. Gold markers are measurements from Bannister and colleagues in one passband, relative to its first point. Red indicates the current time. Click to select a minute.',
            'Default rotation uses a symmetric top and diffuse scattering. Euler mode takes the initial rate tilt and constant body-axis torque. Angles and periods are illustrative.']
}


def localize(name):
    html=(LAB/f'{name}.html').read_text().replace('<html lang="ru"','<html lang="en"')
    # Translate metadata without changing the Russian alternate link.
    html=html.replace('интерактивная лаборатория атласа ʻOumuamua. Изучайте межзвёздные объекты, данные наблюдений и модели.',
                      'interactive astronomy experiment on interstellar objects, data and models from the OSINTech ʻOumuamua atlas.')
    html=html.replace('"inLanguage": "ru"', '"inLanguage": "en"')
    html=re.sub(f'(?<!hreflang="ru" href=")https://oumuamua[.]osintech[.]dev/lab/{name}[.]html',
                f'https://oumuamua.osintech.dev/lab/{name}-en.html', html)
    js=(LAB/f'{name}.js').read_text()
    labels=dict(row.split('|') for row in LABELS.splitlines())
    if name=='matrix':
        def card(match):
            num=match[1]
            ru=(ROOT/f'docs/models/{num}.md').read_text().splitlines()[0][2:]
            title=(ROOT/f'docs/en/models/{num}.md').read_text().splitlines()[0]
            labels[ru]=title[2:]
            parts=(ROOT/f'docs/en/models/{num}.md').read_text().split('\n\n')
            body=''.join('<p>'+parts[k]+'</p>' for k in [3,5,7])
            refs=match[2].split('Материалы · ')[-1].split('</a>')[0]
            return (f'<article id="m{num}" hidden><h2>{title[2:]}</h2>{body}'
                    f'<a target="_top" href="../index.html#read/models/{num}">References · {refs}</a></article>')
        html=re.sub(r'<article id="m(\d+)" hidden>(.*?)</article>',card,html)
    paras=iter(PARAGRAPHS[name])
    html=re.sub(r'<p>(?=[А-Я])[^<]+',lambda m:'<p>'+next(paras)+' ',html)
    html=html.replace('Момент <input type="range" id="torque"','Torque <input type="range" id="torque"')
    html=html.replace(f'src="{name}.js"',f'src="{name}-en.js"')
    for key in sorted(labels,key=len,reverse=True):
        html=html.replace(key,labels[key])
        js=js.replace(key,labels[key])
    if re.search('[а-яА-ЯёЁ]',html+js):
        raise ValueError((name,re.findall('[а-яА-ЯёЁ]+',html+js)[:10]))
    (LAB/f'{name}-en.html').write_text(html)
    (LAB/f'{name}-en.js').write_text(js)


def main():
    def records(name):
        with (ROOT/'data'/name).open() as f:
            return list(csv.DictReader(f))
    comparison={r['dr2']:r for r in records('galaxy/dr3-test.csv')}
    events=records('flyby/events.csv')
    (LAB/'revision.js').write_text('const revision='+json.dumps(comparison)+';\nconst events1I='+json.dumps(events)+';\n')
    for name in PARAGRAPHS:
        localize(name)


if __name__=='__main__':
    main()
