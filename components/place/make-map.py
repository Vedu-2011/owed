# Builds components/place/ca-counties.json from the U.S. Census Bureau cartographic boundary file
# cb_2023_us_county_20m (public domain; https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html).
# Run: PYTHONPATH=<pyshp dir> python3 make-map.py <path to cb_2023_us_county_20m (no extension)>
import json, math, sys
import shapefile

r = shapefile.Reader(sys.argv[1])
rows = []
for sr in r.iterShapeRecords():
    d = sr.record.as_dict()
    if d["STATEFP"] != "06":
        continue
    rows.append((d["NAME"], sr.shape))
allpts = [p for _, s in rows for p in s.points]
k = math.cos(math.radians(37.2))  # keeps California from looking stretched
minx, maxx = min(p[0] for p in allpts), max(p[0] for p in allpts)
miny, maxy = min(p[1] for p in allpts), max(p[1] for p in allpts)
scale = 600 / ((maxy - miny))
def xy(p): return ((p[0] - minx) * k * scale, (maxy - p[1]) * scale)
out = []
for name, s in sorted(rows):
    parts = list(s.parts) + [len(s.points)]
    d = ""
    for a, b in zip(parts, parts[1:]):
        pts = [xy(p) for p in s.points[a:b]]
        d += "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z"
    out.append({"name": name, "slug": name.lower().replace(" ", "-").replace(".", "") + "-county", "d": d})
w = (maxx - minx) * k * scale
json.dump({"source": "U.S. Census Bureau cartographic boundary file cb_2023_us_county_20m (public domain)",
           "viewBox": f"0 0 {w:.0f} 600", "counties": out}, open("ca-counties.json", "w"), separators=(",", ":"))
print(len(out), "counties")
