# Inpriv link-preview cards (1200x630), in the sites' design: dark #0c0c0b, the giant
# see-through code ticker behind, a two-tone headline, one glass object underneath.
# Renders SVG with rsvg-convert. Usage: python3 make.py OUTDIR
import random, subprocess, sys, os
from xml.sax.saxutils import escape as esc

W, H = 1200, 630
BG, TEXT = "#0c0c0b", "#f2f1ed"
TEXT2, TEXT3 = "rgb(242,241,237)", "rgb(242,241,237)"   # used with opacity .62 / .4
FONT = "Adwaita Sans, Inter, SF Pro Display, Segoe UI, sans-serif"
ALPHA = "abcdefghjkmnpqrstuvwxyz23456789"
LOGO = '<path d="M12 2.4 18 11.8H6Z"/><path d="M6 12.2h12L12 21.6Z"/>'

def ticker(seed):
    r = random.Random(seed)
    code = lambda: "".join(r.choice(ALPHA) for _ in range(4))
    rows = []
    for y, x in ((262, -150), (540, 40)):
        rows.append(f'<text x="{x}" y="{y}" font-size="250" font-weight="800" letter-spacing="15" '
                    f'fill="#fff" fill-opacity=".055" xml:space="preserve">{"  ".join(code() for _ in range(4))}</text>')
    return "".join(rows)

def glass(x, y, w, h, r, inner):
    return (f'<g><rect x="{x}" y="{y + 10}" width="{w}" height="{h}" rx="{r}" fill="#000" fill-opacity=".45" filter="url(#soft)"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="url(#body)"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h * .48:.1f}" rx="{r}" fill="url(#gloss)"/>'
            f'<rect x="{x + .75}" y="{y + .75}" width="{w - 1.5}" height="{h - 1.5}" rx="{r - .75}" fill="none" stroke="url(#rim)" stroke-width="1.5"/>'
            f'{inner}</g>')

def label(x, y, s, size=34, weight=600, opacity=1, anchor="middle"):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{TEXT}" fill-opacity="{opacity}" text-anchor="{anchor}">{esc(s)}</text>'

def chips(names, y=392):
    w, gap = 168, 18
    x0 = (W - (len(names) * w + (len(names) - 1) * gap)) / 2
    return "".join(glass(x0 + i * (w + gap), y, w, 92, 30, label(x0 + i * (w + gap) + w / 2, y + 58, n, 32)) for i, n in enumerate(names))

def measure(text, size, weight=600):
    # the real drawn width: render the text alone and trim it
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="120" font-family="{FONT}">'
           f'<text x="10" y="80" font-size="{size}" font-weight="{weight}" fill="#000">{esc(text)}</text></svg>')
    png = subprocess.run(["rsvg-convert", "-b", "white"], input=svg.encode(), capture_output=True, check=True).stdout
    out = subprocess.run(["magick", "png:-", "-trim", "-format", "%w", "info:"], input=png, capture_output=True, check=True).stdout
    return int(out)

def pill(text, y=392, icon="", size=34, pad=44):
    # equal space on both sides: [pad][icon 34 + gap 18][text][pad]
    tw = measure(text, size); iw = 52 if icon else 0
    w = tw + iw + pad * 2; x = (W - w) / 2
    inner = (f'<g transform="translate({x + pad} {y + 46 - 18})" fill="none" stroke="{TEXT}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{icon}</g>' if icon else "")
    return glass(x, y, w, 92, 46, inner + label(x + pad + iw, y + 58, text, size, anchor="start"))

LOCK = '<rect x="2" y="15" width="30" height="21" rx="5"/><path d="M8 15v-5a9 9 0 0 1 18 0v5"/>'
def clock_pill(y=392):
    # the site's session clock: ring, time, and the +5 bubble
    w = 330; x = (W - w) / 2
    ring = f'<circle cx="{x + 56}" cy="{y + 46}" r="17" fill="none" stroke="{TEXT}" stroke-opacity=".2" stroke-width="5"/>' \
           f'<circle cx="{x + 56}" cy="{y + 46}" r="17" fill="none" stroke="{TEXT}" stroke-width="5" stroke-linecap="round" stroke-dasharray="96 200" transform="rotate(-90 {x + 56} {y + 46})"/>'
    bubble = f'<rect x="{x + w - 112}" y="{y + 12}" width="98" height="68" rx="34" fill="#fff" fill-opacity=".1"/>' + label(x + w - 63, y + 58, "+5", 32)
    return glass(x, y, w, 92, 46, ring + label(x + 92, y + 58, "5:00", 38, anchor="start") + bubble)

def card(key, product, domain, line1, line2, thing, seed):
    name = "Inpriv" + (f" {product}" if product else "")
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="{FONT}">
<defs>
  <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity=".035"/></linearGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="rim" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".28"/></linearGradient>
  <filter id="soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
  <radialGradient id="vignette" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="{BG}" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
</defs>
<rect width="{W}" height="{H}" fill="{BG}"/>
{ticker(seed)}
<rect width="{W}" height="{H}" fill="url(#vignette)"/>
<g fill="{TEXT}" transform="translate(68 40) scale(1.6)">{LOGO}</g>
<text x="116" y="71" font-size="27" font-weight="700" letter-spacing="-.8" fill="{TEXT}">{esc(name)}</text>
<text x="{W - 68}" y="69" font-size="19" font-weight="600" fill="{TEXT}" fill-opacity=".42" text-anchor="end">{esc(domain)}</text>
<text x="600" y="246" font-size="72" font-weight="700" letter-spacing="-2.4" fill="{TEXT}" text-anchor="middle">{esc(line1)}</text>
<text x="600" y="326" font-size="72" font-weight="700" letter-spacing="-2.4" fill="{TEXT}" fill-opacity=".4" text-anchor="middle">{esc(line2)}</text>
{thing}
</svg>'''
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    p = os.path.join(out, f"{key}.png")
    subprocess.run(["rsvg-convert", "-w", str(W), "-h", str(H), "-o", p], input=svg.encode(), check=True)
    with open(os.path.join(out, f"{key}.svg"), "w") as f: f.write(svg)
    print(p, os.path.getsize(p) // 1024, "KB")

CARDS = [
    ("landing", "", "inpriv.xyz", "One address to keep.", "One to throw away.", chips(["Mail", "Temp", "ID", "Cloud"]), 1),
    ("id", "ID", "id.inpriv.xyz", "One private account.", "For the whole suite.", chips(["Mail", "Temp", "Cloud"]), 2),
    ("mail", "Mail", "mail.inpriv.xyz", "Your private mailbox.", "Unlocked in your browser.", pill("End-to-end encrypted", icon=LOCK), 3),
    ("temp", "Temp", "temp.inpriv.xyz", "A throwaway address.", "Gone in a day.", pill("k7m2x9@inpriv.xyz"), 4),
    ("cloud", "Cloud", "cloud.inpriv.xyz", "Fast Linux VMs.", "Five minutes, then wiped.", clock_pill(), 5),
]
for c in CARDS:
    if len(sys.argv) < 3 or c[0] in sys.argv[2:]: card(*c)
