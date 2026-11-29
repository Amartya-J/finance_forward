"""Regenerate the checked-in web font after adding icons (python -m pip install fonttools)."""
import json
import re
from pathlib import Path
from fontTools import subset

app = Path(__file__).resolve().parents[1]
vendor = next(p / "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons"
              for p in (app, *app.parents)
              if (p / "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons").exists())
full = json.loads((vendor / "glyphmaps/Ionicons.json").read_text())
files = [app / "App.tsx", *(app / "src").rglob("*.tsx"), *(app / "src").rglob("*.ts")]
names = set(re.findall(r"""["']([a-z0-9-]+)["']""", "\n".join(p.read_text() for p in files)))
glyphs = {key: full[key] for key in sorted(names & full.keys())}
target = app / "assets"
(target / "ui-glyphs.json").write_text(json.dumps(glyphs, indent=2) + "\n")
subset.main([str(vendor / "Fonts/Ionicons.ttf"), "--unicodes=" + ",".join(f"U+{v:04X}" for v in glyphs.values()), "--output-file=" + str(target / "ui-icons.ttf")])
print(f"{len(glyphs)} icons, {(target / 'ui-icons.ttf').stat().st_size:,} bytes")
