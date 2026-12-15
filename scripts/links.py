"""Optional network review of the curated research catalogue. No downloads saved."""
import argparse
import csv
import ssl
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

from bibliography import ROOT


def probe(url, context):
    if urlsplit(url).scheme != "https":
        raise ValueError("Expected an HTTPS catalogue URL")
    request = Request(url, headers={"User-Agent": "OumuamuaResearch/1.0 (+https://github.com/bormaxi8080/ouamuamua)"})
    try:
        with urlopen(request, timeout=12, context=context) as response:
            return str(response.status)
    except HTTPError as error:
        error.close()
        return str(error.code)
    except (OSError, URLError) as error:
        return type(error).__name__


def verdict(first, second=""):
    if first in {"404", "410"} and second in {"404", "410"}:
        return "check target"
    if (second or first).startswith("2"):
        return "reachable"
    return "review manually"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="Source IDs. Omit to review all sources.")
    args = parser.parse_args()
    context = ssl.create_default_context()
    with (ROOT / "research/sources.csv").open(encoding="utf-8") as stream:
        entries = list(csv.DictReader(stream))
    if set(args.ids) - {row["id"] for row in entries}:
        parser.error("Unknown source ID")
    output = csv.writer(sys.stdout, lineterminator="\n")
    output.writerow(["id", "url", "first", "second", "result"])
    retry = []
    for row in entries:
        if args.ids and row["id"] not in args.ids:
            continue
        for key in ("url", "additional_url"):
            url = row[key]
            if not url:
                continue
            status = probe(url, context)
            if status in {"404", "410"}:
                retry.append((row["id"], url, status))
            else:
                output.writerow([row["id"], url, status, "", verdict(status)])
            time.sleep(1)
    for key, url, status in retry:
        time.sleep(3)
        again = probe(url, context)
        output.writerow([key, url, status, again, verdict(status, again)])


if __name__ == "__main__":
    main()
