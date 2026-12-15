"""Rebuild distances.csv using the two archived JPL Horizons responses (no network)."""
import csv
from datetime import datetime, timedelta
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parents[1] / "data" / "orbital"
START = datetime(2017, 8, 1)
AU_KM = 149_597_870.7


def positions(file, name):
    raw = (HERE / file).read_text(encoding="utf-8")
    header, start, rest = raw.partition("$$SOE")
    data, end, _ = rest.partition("$$EOE")
    if not start or not end:
        raise ValueError(f"Missing Horizons data in {file}")
    for flag in (name, "Sun (10)", "AU-D", "GEOMETRIC", "Ecliptic of J2000.0", "JDTDB"):
        if flag not in header:
            raise ValueError(f"Expected {flag} in {file}")
    result = []
    for i, row in enumerate(csv.reader(data.strip().splitlines(), skipinitialspace=True)):
        jd = float(row[0])
        xyz = tuple(map(float, row[2:5]))
        if jd != 2457966.5 + i / 4 or len(xyz) != 3 or not all(map(math.isfinite, xyz)):
            raise ValueError(f"Invalid time step or vector at row {i+1} in {file}")
        result.append(xyz)
    if len(result) != 617:
        raise ValueError("Expected 617 six-hour samples")
    return result


def vectors():
    sbdb = json.loads((HERE / "sbdb-1I.json").read_text(encoding="utf-8"))
    solution = sbdb["orbit"]["orbit_id"]
    body = positions("horizons-1I.txt", f"1I/'Oumuamua (A/2017 U1)        {{source: JPL#{solution}}}")
    earth = positions("horizons-earth.txt", "Earth (399)")
    return body, earth


def main():
    body, earth = vectors()
    results = []
    for i, (b, e) in enumerate(zip(body, earth)):
        stamp = (START + timedelta(hours=i * 6)).isoformat(timespec="minutes")
        solar = math.hypot(*b)
        geo = math.dist(b, e)
        results.append((stamp, f"{solar:.9f}", f"{geo:.9f}", f"{geo * AU_KM / 1e6:.5f}"))
    with (HERE / "distances.csv").open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(["time_tdb", "sun_au", "earth_au", "earth_million_km"])
        writer.writerows(results)
    for name, column in (("Sun", 1), ("Earth", 2)):
        sample = min(results, key=lambda r: float(r[column]))
        print(f"Sampled minimum to {name} at {sample[0]} TDB = {sample[column]} au")
    print("Rows written:", len(results))


if __name__ == "__main__":
    main()
