import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.main import app

schema = app.openapi()
lines = []
for path, ops in schema.get("paths", {}).items():
    for method in ops:
        lines.append(f"{method.upper():6} {path}")
for line in sorted(lines):
    print(line)
print(f"\nTOTAL: {len(lines)}")
