"""Normalize saved OP.GG top synergy pages. Run python lane/partners.py EXPORT_DIR.

Input files are EXPORT_DIR/stats/{champion-slug}-duo, one per pool champion.
Each page lists ten popular ally pairings per role, across all opponents.
"""
import html
import json
from pathlib import Path
import re
import sys

DIST = Path(__file__).resolve().parent / "dist"
ROLES = {"JUNGLE": "jungle", "MID": "mid", "ADC": "bot", "SUPPORT": "support"}
ROW = re.compile(
    r'"play":(\d+),"synergy_position":"([A-Z]+)","win_rate":([\d.]+),'
    r'"pick_rate":[\d.]+,"synergy_champion_name":"([^"]+)"'
)

def read_json(name):
    source = (DIST / name).read_text(encoding="utf-8")
    return json.loads(source.split("=", 1)[1].split(";", 1)[0])

def normalize(export_dir):
    champions = read_json("champs.js")
    stats = read_json("data.js")
    result = {role: {} for role in ROLES.values()}
    for top, info in sorted(stats.items()):
        path = export_dir / "stats" / (info["slug"] + "-duo")
        src = html.unescape(path.read_text(encoding="utf-8")).replace('\\"', '"')
        title = f'<title>{champions[top][0]} Synergy Patch {info["patch"]}:'
        if title not in src or "Emerald+" not in src:
            raise ValueError(f"Unexpected champion, patch or page in {path}")
        for count, code, rate, ally in ROW.findall(src):
            group = result[ROLES[code]].setdefault(top, {})
            if not re.fullmatch(r"[A-Za-z '.-]+", ally) or ally in group:
                raise ValueError(f"Invalid or duplicate ally in {path}")
            if not (0 <= float(rate) <= 1 and int(count) > 0):
                raise ValueError(f"Invalid win rate or count in {path}")
            group[ally] = [round(float(rate) * 100, 2), int(count)]
        if any(len(entries.get(top, {})) != 10 for entries in result.values()):
            raise ValueError(f"Incomplete role data in {path}")
    return result

if __name__ == "__main__":
    records = normalize(Path(sys.argv[1]))
    data = json.dumps(records, sort_keys=True, separators=(",", ":"))
    (DIST / "partners.js").write_text(f"const atlasPartners={data};\n", encoding="utf-8")
    print(sum(len(v) for role in records.values() for v in role.values()), "pairings")
