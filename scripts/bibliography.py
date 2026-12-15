"""Render the annotated catalogue. Python 3.10+, standard library only."""
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SECTIONS = {
    'D': 'Discovery records, images & archives · Документы, изображения и архивы',
    'O': 'Observations & interpretation · Наблюдения и их интерпретация',
    'H': 'Hypotheses & tests · Гипотезы и ограничения',
    'C': 'Comparisons & context · Сравнение и контекст',
}


def render():
    with (ROOT / 'research/sources.csv').open(encoding='utf-8', newline='') as f:
        records = list(csv.DictReader(f))
    out = ['# Research library · Библиотека исследований', '',
           '[English](../README.md) · [Русский](../README.ru.md) · [CSV](sources.csv) · [Exports and selection / Экспорт и отбор](README.md) · [Link audit / Проверка адресов](link-review.md)', '',
           f"{len(records)} records · {sum(bool(r['doi']) for r in records)} article DOI records · "
           f"Last review {max(r['reviewed'] for r in records)}", '',
           'Begin with D03 and D06, then read O03, O05, O06 and the CO revision in H18. For the hydrogen debate read H01–H05 together.', '',
           'Код обозначает одну работу или один ресурс. Открытая версия и журнальная статья объединены. '
           'Для обновляемых сервисов год может отсутствовать. Дата проверки не означает доступ к полному тексту. '
           'Названия журнальных статей и DOI сверены с Crossref. Для материалов arXiv указан год выбранной версии.', '']
    for key, title in SECTIONS.items():
        out += ['## ' + title, '']
        for r in records:
            if not r['id'].startswith(key):
                continue
            label = r['label_en']
            details = [r['kind_ru'], r['year'], r['venue_crossref'], r['topic_ru']]
            out += ['### ' + r['id'], '', f"[{label}]({r['url']})", '',
                    ' · '.join(filter(None, details)), '']
            if r['doi']:
                out += [f"**{r['label_ru']}** · DOI `{r['doi']}`", '']
            elif label != r['label_ru']:
                out += [f"**{r['label_ru']}**", '']
            out += [r['use_ru'], '', r['note_en'], '']
            if r['additional_url']:
                out += [f"[Open version / Открытая версия]({r['additional_url']})", '']
    return '\n'.join(out).rstrip() + '\n'


if __name__ == '__main__':
    (ROOT / 'research/bibliography.md').write_text(render(), encoding='utf-8')
