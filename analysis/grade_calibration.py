"""Grade a complete pilot log locally against the frozen private reference."""
import argparse
import hashlib
import json
import re
from pathlib import Path

REFERENCE = "6cf9930f964cdd8add2989fe09eabbefdae7544c48f76b7b49319b4bfb0aa1ab"

def score(expected, actual):
    if len(expected) != len(actual):
        raise ValueError("Mismatched sample lengths")
    pairs = list(zip(expected, actual))
    joint = [(a, b) for a, b in pairs if a and b]
    fp = sum(not a and bool(b) for a, b in pairs)
    excluded = expected.count(0)
    return {
        "false positives among exclusions": (fp, excluded),
        "precision": (len(joint), len(joint) + fp),
        "recall": (len(joint), len(expected) - excluded),
        "within one": (sum(abs(a-b) <= 1 for a,b in joint), len(joint)),
        "exact": (sum(a == b for a,b in joint), len(joint)),
    }

def parse(log):
    rows = [tuple(map(int, row)) for row in re.findall(
        r'PILOT_RESULT (\d+) ([0-5]) (\d+) (\d+)\s*$', log, re.M)]
    if [r[0] for r in rows] != list(range(1, 101)):
        raise ValueError("Expected one complete, ordered pilot")
    return [r[1] for r in rows], (2*rows[-1][2]+10*rows[-1][3])/1e6

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("reference", type=Path)
    parser.add_argument("log", type=Path)
    args = parser.parse_args()
    data = args.reference.read_bytes()
    if hashlib.sha256(data).hexdigest() != REFERENCE:
        raise SystemExit("Incorrect reference")
    labels = json.loads(data)
    actual, cost = parse(args.log.read_text())
    print(f"Estimated cost ${cost:.6f}")
    for name,(x,n) in score([row[0] for row in labels], actual).items():
        print(name, f"{x}/{n}", f"{x/n:.1%}" if n else "undefined")
    print("Only two reference opinions. Insufficient for rating validation or scan approval.")
    for i,((a,_,url),b) in enumerate(zip(labels,actual),1):
        if a != b:
            print(i, "reference", a, "Sol", b, url)
