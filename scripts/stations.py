"""Describe the sensitivity of fixed residuals to omitting one MPC code at a time."""
import csv
import math

from measurements import read, DATA


def summary(rows, fit):
    pairs = [(float(r[fit + "_ra"]), float(r[fit + "_dec"])) for r in rows]
    rms = math.sqrt(math.fsum(x*x + y*y for x, y in pairs) / (2 * len(pairs)))
    outside = sum(max(abs(x), abs(y)) > 3 for x, y in pairs)
    return f"{rms:.6f}", outside


def main():
    accepted = [r for r in read("astrometry/residuals.csv") if r["accept"] == "1"]
    codes = sorted({r["mpc"] for r in accepted})
    with (DATA / "astrometry/stations.csv").open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(["omitted_mpc", "omitted_rows", "remaining_rows", "ab_rms",
                         "ab_above_3sigma", "cd_rms", "cd_above_3sigma"])
        for code in ["none", *codes]:
            keep = [r for r in accepted if r["mpc"] != code]
            writer.writerow([code, len(accepted) - len(keep), len(keep),
                             *summary(keep, "ab"), *summary(keep, "cd")])


if __name__ == "__main__":
    main()
