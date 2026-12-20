"""Offline reference for version 1.0. Input consists of screened, independent user ratings."""
from datetime import date
from decimal import Decimal, ROUND_HALF_UP


def satisfaction(rows, as_of, platform=None, task=None):
    chosen = {}
    repos = set()
    for row in rows:
        repos.add(row["repo"])
        if len(repos) > 1:
            raise ValueError("Score one repository at a time")
        if row.get("eligible") is not True:
            continue
        if row["source"] not in ("Direct", "GitHub"):
            raise ValueError("Unknown source")
        rating = row.get("rating")
        if type(rating) is not int or not 1 <= rating <= 5:
            raise ValueError("An explicit five-point assessment is required")
        age = (as_of - date.fromisoformat(row["timestamp"][:10])).days
        if not 0 <= age < 90:
            continue
        priority = (row["source"] == "Direct", row["timestamp"], int(row["id"]))
        if row["account"] not in chosen or priority > chosen[row["account"]][0]:
            chosen[row["account"]] = (priority, row, age)
    groups = {"Direct": [], "GitHub": []}
    for _, row, age in chosen.values():
        if platform and row.get("os") != platform or task and row.get("task") != task:
            continue
        groups[row["source"]].append((25 * (row["rating"] - 1), 2 ** (-age / 30)))
    def mean(items):
        if items:
            return sum(v*w for v,w in items) / sum(w for _,w in items)
    d, g = map(mean, groups.values())
    n, m = map(len, groups.values())
    value, kind = None, "unranked"
    if n >= 5:
        value, kind = (d, "direct only") if m < 5 else ((4*d + g)/5, "blended")
    return dict(direct=d, github=g, n_direct=n, n_github=m, kind=kind,
                provisional=5 <= n < 20, overall=None if value is None else
                float(Decimal(str(value)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)))
