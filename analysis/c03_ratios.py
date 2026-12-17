"""Audit the printed precision of Roth et al., ApJL 1005 L5, Table 1 and §4.1."""
from decimal import Decimal as D
from calibration_io import ROOT, save

# Inputs are printed central values. The last digit gives a rounding unit, not an error bar.
SOURCES = [('rates', '15.9', '15.5'), ('shares', '41.6', '40.6'), ('text', '42.4', '44.4')]


def audit():
    half = D('.05')
    for source, carbon, water in SOURCES:
        c, w = D(carbon), D(water)
        yield [source, c, w, *(format(v, '.10f') for v in
            (c/w, (c-half)/(w+half), (c+half)/(w-half)))]


if __name__ == '__main__':
    save('ratios.csv', 'source carbon water ratio low high', audit(), ROOT/'data/transfer')
