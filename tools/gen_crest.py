"""Generate the French-style heraldic crest for the Rosso Org scene.

Writes an SVG fragment (with ${CYAN} etc. left as TS template placeholders)
into scene.ts between the crest marker and the smoke marker.
"""
import math
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

SCENE, FONT = sys.argv[1], sys.argv[2]


PREC = 1


def f(v):
    if PREC == 0:
        r = round(v * 2) / 2
        return str(int(r)) if r == int(r) else f'{r:.1f}'
    s = f'{v:.1f}'
    return s[:-2] if s.endswith('.0') else s


def pt(p):
    return f'{f(p[0])} {f(p[1])}'


# ---------- smooth closed outline through points (Catmull-Rom) ----------
def smooth(points, sharp=(), closed=True):
    n = len(points)
    P = points
    out = [f'M{pt(P[0])}']
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = P[i - 1] if (closed or i > 0) else P[i]
        p1 = P[i]
        p2 = P[(i + 1) % n]
        p3 = P[(i + 2) % n] if (closed or i + 2 < n) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        if i in sharp:
            c1 = p1
        if (i + 1) % n in sharp:
            c2 = p2
        out.append(f'C{pt(c1)} {pt(c2)} {pt(p2)}')
    if closed:
        out.append('Z')
    return ' '.join(out)


# ---------- lettering from Cinzel outlines ----------
font = TTFont(FONT)
gs = font.getGlyphSet()
cmap = font.getBestCmap()
hmtx = font['hmtx']
upm = font['head'].unitsPerEm
cap = font['OS/2'].sCapHeight or 700


def glyph(ch, x0, y0, s, ang=0.0):
    pen = SVGPathPen(gs, ntos=f)
    ca, sa = math.cos(ang), math.sin(ang)
    tp = TransformPen(pen, (s * ca, s * sa, s * sa, -s * ca, x0, y0))
    gs[cmap[ord(ch)]].draw(tp)
    return pen.getCommands()


def adv(ch):
    return hmtx[cmap[ord(ch)]][0]


def text_line(txt, cx, baseline, cap_h, track=0.08):
    s = cap_h / cap
    widths = [adv(c) * s + (track * upm * s if i < len(txt) - 1 else 0) for i, c in enumerate(txt)]
    x = cx - sum(widths) / 2
    ds = []
    for c, w in zip(txt, widths):
        if c != ' ':
            ds.append(glyph(c, x, baseline, s))
        x += w
    return ' '.join(ds)


def text_arc(txt, cx, ybase, curve, cap_h, track=0.1):
    """Text along y = ybase + curve * (W^2 - dx^2) style smile arc, centred on cx."""
    s = cap_h / cap
    widths = [adv(c) * s + (track * upm * s if i < len(txt) - 1 else 0) for i, c in enumerate(txt)]
    total = sum(widths)
    x = cx - total / 2
    ds = []
    for c, w in zip(txt, widths):
        mid = x + w / 2
        dx = mid - cx
        ang = math.atan(-2 * curve * dx)
        y = ybase - curve * dx * dx
        gx = mid - (adv(c) * s / 2) * math.cos(ang)
        gy = y - (adv(c) * s / 2) * math.sin(ang)
        if c != ' ':
            ds.append(glyph(c, gx, gy, s, ang))
        x += w
    return ' '.join(ds)


# ---------- fleur-de-lis (unit: base at 0,0, about 30 tall) ----------
FLEUR = (
    'M0 -30 C6 -22 9 -14 7 -6 C6 -2 3 0 0 2 C-3 0 -6 -2 -7 -6 C-9 -14 -6 -22 0 -30 Z '
    'M4 -1 C10 -8 13 -18 20 -20 C25 -21 28 -16 25 -11 C24 -9 21 -10 22 -12 C22 -15 19 -16 17 -13 C14 -9 11 -3 7 1 Z '
    'M-4 -1 C-10 -8 -13 -18 -20 -20 C-25 -21 -28 -16 -25 -11 C-24 -9 -21 -10 -22 -12 C-22 -15 -19 -16 -17 -13 C-14 -9 -11 -3 -7 1 Z '
    'M-9 1 H9 V4.5 H-9 Z '
    'M-3 4.5 L0 11 L3 4.5 Z '
    'M-4 4.5 C-8 5 -11 9 -9 12 C-7 10 -5 8 -2 5.5 Z M4 4.5 C8 5 11 9 9 12 C7 10 5 8 2 5.5 Z'
)


def fleur(x, y, sc, fill, stroke):
    return (f'<path transform="translate({f(x)} {f(y)}) scale({sc})" d="{FLEUR}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{f(0.9 / sc)}" stroke-linejoin="round"/>')


# ---------- lion rampant (local box 0..200 x 0..320, facing right) ----------
BODY = [
    (112, 40), (128, 34), (142, 38), (150, 45), (162, 47), (168, 53), (164, 60),  # 0-6 head to upper lip
    (152, 65), (161, 71), (152, 80),                                            # 7-9 mouth, lower jaw, chin
    (140, 86),                                                                  # 10 throat
    (147, 92), (164, 85), (178, 78), (189, 71), (195, 79), (187, 90), (171, 97), (153, 107),  # 11-18 upper foreleg
    (148, 114),                                                                 # 19 chest
    (154, 120), (172, 122), (188, 122), (195, 131), (187, 140), (168, 139), (150, 141),  # 20-26 lower foreleg
    (142, 158), (132, 180), (134, 196),                                         # 27-29 belly, waist, groin
    (146, 206), (160, 222), (163, 242), (172, 261), (186, 266), (192, 276), (177, 282), (158, 271), (146, 249), (136, 231),  # 30-39 raised hind leg
    (124, 229),                                                                 # 40
    (122, 252), (124, 285), (139, 298), (141, 309), (104, 310), (100, 296), (98, 270), (90, 246), (80, 220), (80, 196),  # 41-50 planted leg
    (86, 168), (94, 138), (98, 110), (100, 80), (104, 56), (108, 45),          # 51-56 back
]
BODY_SHARP = {6, 7, 9, 14, 15, 16, 22, 23, 24, 34, 35, 36, 43, 44, 45}


def lock(bx, by, deg, L, w, bend=-45, hook=-90):
    steps = 5
    th = math.radians(deg)
    pts = [(bx, by)]
    widths = [w]
    x, y = bx, by
    for i in range(1, steps + 1):
        th = math.radians(deg + bend * i / steps)
        x += (L / steps) * math.cos(th)
        y += (L / steps) * math.sin(th)
        pts.append((x, y))
        widths.append(w * (1 - 0.78 * i / steps))
    for i in range(1, 3):
        th += math.radians(hook / 2)
        x += L * 0.13 * math.cos(th)
        y += L * 0.13 * math.sin(th)
        pts.append((x, y))
        widths.append(w * 0.22 * (1 - i / 2.2))
    left, right = [], []
    for i, pnt in enumerate(pts):
        a = pts[max(i - 1, 0)]
        b = pts[min(i + 1, len(pts) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln
        left.append((pnt[0] + nx * widths[i] / 2, pnt[1] + ny * widths[i] / 2))
        right.append((pnt[0] - nx * widths[i] / 2, pnt[1] - ny * widths[i] / 2))
    ring = left + [pts[-1]] + right[::-1]
    shape = smooth(ring, sharp={0, len(left), len(ring) - 1})
    mid = pts[1:steps]
    line = smooth([(q[0] + (left[i + 1][0] - q[0]) * 0.25, q[1] + (left[i + 1][1] - q[1]) * 0.25) for i, q in enumerate(mid)], closed=False)
    return shape, line


MANE = [  # x, y, direction (deg, 0 = right, 90 = down), length, width, bend
    (100, 136, 124, 26, 13, -40), (96, 120, 140, 32, 15, -45), (93, 104, 150, 34, 15, -45),
    (92, 88, 160, 34, 15, -45), (94, 72, 170, 34, 15, -45), (97, 56, 182, 32, 15, -45),
    (103, 43, -158, 32, 15, -45), (113, 34, -134, 30, 14, -45), (125, 30, -112, 26, 13, -45),
    (104, 118, 134, 24, 12, -40), (102, 102, 146, 26, 12, -42), (102, 86, 158, 27, 12, -42),
    (104, 70, 170, 27, 12, -42), (108, 56, -176, 25, 12, -42), (115, 45, -150, 24, 12, -42),
    (126, 39, -126, 20, 11, -40),
]
HEAD = [(112, 40), (128, 34), (142, 38), (150, 45), (162, 47), (168, 53), (164, 60), (152, 65), (161, 71),
        (152, 80), (140, 86), (128, 80), (117, 68), (110, 54)]
HEAD_SHARP = {6, 7, 9}
EAR = 'M117 41 C116 31 122 24 129 27 C133 31 131 38 126 42 Z'

TAIL_C = [(84, 198), (62, 190), (47, 171), (45, 149), (53, 129), (49, 110), (40, 98)]
TUFT = [(40, 98, -96, 20, 10, -50), (40, 98, -136, 22, 11, -50), (40, 98, 176, 20, 10, -50)]


def tail_shape():
    # offset a centreline into a tapering ribbon
    pts = TAIL_C
    left, right = [], []
    for i, p in enumerate(pts):
        a = pts[max(i - 1, 0)]
        b = pts[min(i + 1, len(pts) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        ln = math.hypot(dx, dy)
        nx, ny = -dy / ln, dx / ln
        w = 4.2 - 2.4 * i / (len(pts) - 1)
        left.append((p[0] + nx * w, p[1] + ny * w))
        right.append((p[0] - nx * w, p[1] - ny * w))
    ring = left + right[::-1]
    return smooth(ring, sharp={0, len(ring) - 1, len(left) - 1, len(left)})


def claw(x, y, deg, L=8):
    a = math.radians(deg)
    d = (math.cos(a), math.sin(a))
    n = (-d[1], d[0])
    b1 = (x + n[0] * 1.8, y + n[1] * 1.8)
    b2 = (x - n[0] * 1.8, y - n[1] * 1.8)
    tip = (x + d[0] * L + n[0] * 2.5, y + d[1] * L + n[1] * 2.5)
    c = (x + d[0] * L * 0.6 - n[0] * 0.5, y + d[1] * L * 0.6 - n[1] * 0.5)
    return f'M{pt(b1)} Q{pt((x + d[0] * L * 0.7 + n[0] * 2.5, y + d[1] * L * 0.7 + n[1] * 2.5))} {pt(tip)} Q{pt(c)} {pt(b2)} Z'


CLAWS = [(190, 73, -35), (195, 80, -2), (189, 89, 32), (190, 124, -28), (195, 132, 4), (189, 139, 36),
         (189, 268, -18), (192, 277, 10), (183, 282, 42), (139, 299, -8), (141, 307, 18)]

DETAILS = [
    'M108 104 C116 112 126 118 138 118',            # shoulder
    'M100 150 C108 160 112 172 113 186',            # flank
    'M118 138 C124 141 130 141 135 139', 'M116 148 C122 151 128 151 133 149', 'M117 158 C122 161 127 161 131 159',  # ribs
    'M94 208 C104 213 114 222 121 236',             # thigh
    'M149 223 C152 231 152 238 150 245',            # raised knee
    'M136 214 C142 218 146 224 147 230',
    'M176 82 C178 86 178 90 176 93', 'M178 124 C180 128 180 132 178 136',  # wrists
    'M168 265 C171 268 172 272 171 276', 'M126 288 C130 292 134 295 138 296',  # ankles
]


def lion():
    global PREC
    PREC = 0
    mane_shapes, mane_lines = [], []
    for b in MANE:
        s, l = lock(*b)
        mane_shapes.append(s)
        mane_lines.append(l)
    tuft_shapes, tuft_lines = [], []
    for b in TUFT:
        s, l = lock(*b)
        tuft_shapes.append(s)
        tuft_lines.append(l)
    tongue = 'M152 66 C160 63 168 63 177 66 C173 69 170 72 173 77 C165 76 158 72 152 68 Z'
    teeth = 'M157 61 L159 65 L161 61 Z M162 70 L163 67 L165 70 Z'
    eye = 'M140 47 Q146 42 152 46 Q146 50 140 47 Z'
    parts = [
        f'<path d="{tail_shape()}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1.4" stroke-linejoin="round"/>',
        f'<path d="{" ".join(tuft_shapes)}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1.1" stroke-linejoin="round"/>',
        f'<path d="{" ".join(tuft_lines)}" fill="none" stroke="${{PINK}}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>',
        f'<path d="{smooth(BODY, BODY_SHARP)}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1.6" stroke-linejoin="round"/>',
        f'<path d="{" ".join(DETAILS)}" fill="none" stroke="${{PINK}}" stroke-width="0.8" opacity="0.65" stroke-linecap="round"/>',
    ]
    for shp, ln in zip(mane_shapes, mane_lines):
        parts.append(f'<path d="{shp}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1.1" stroke-linejoin="round"/>')
        parts.append(f'<path d="{ln}" fill="none" stroke="${{PINK}}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>')
    parts += [
        f'<path d="{EAR}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1.2"/>',
        f'<path d="{smooth(HEAD, HEAD_SHARP)}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1.5" stroke-linejoin="round"/>',
        f'<path d="M136 42 Q146 36 155 42 M161 50 Q165 49 166 53 M150 56 Q156 58 160 57 M138 60 C142 66 146 72 150 77" fill="none" stroke="${{PINK}}" stroke-width="0.8" opacity="0.7" stroke-linecap="round"/>',
        f'<path d="{tongue}" fill="${{CYAN}}"/>',
        f'<path d="{teeth}" fill="#f4f4f6" opacity="0.85"/>',
        f'<path d="{eye}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1"/><circle cx="147" cy="46.5" r="1.6" fill="${{CYAN}}"/>',
        f'<path d="{" ".join(claw(*c) for c in CLAWS)}" fill="${{CYAN}}"/>',
    ]
    PREC = 1
    return '\n        '.join(parts)


# ---------- shield, chevrons, coronet, ribbon ----------
SHIELD = 'M40 40 H360 V346 Q360 392 314 392 H224 C210 392 202 400 200 414 C198 400 190 392 176 392 H86 Q40 392 40 346 Z'
SHIELD_IN = 'M48 48 H352 V344 Q352 384 312 384 H222 C210 384 203 391 200 403 C197 391 190 384 178 384 H88 Q48 384 48 344 Z'


def chevron(apex, d=26, k=0.72, L=20, R=380):
    a = (200, apex)
    l = (L, apex + k * (200 - L))
    r = (R, apex + k * (R - 200))
    return f'M{pt(l)} L{pt(a)} L{pt(r)} L{pt((r[0], r[1] + d))} L{pt((200, apex + d))} L{pt((l[0], l[1] + d))} Z'


def protea(cx, cy):
    out = []
    for a in [-58, -38, -19, 0, 19, 38, 58]:
        r = math.radians(a)
        L = 30 if abs(a) < 30 else 24
        tip = (cx + L * math.sin(r), cy - L * math.cos(r))
        w = math.radians(a + 90)
        m = (cx + L * 0.55 * math.sin(r), cy - L * 0.55 * math.cos(r))
        b1 = (m[0] + 6 * math.sin(w), m[1] - 6 * math.cos(w))
        b2 = (m[0] - 6 * math.sin(w), m[1] + 6 * math.cos(w))
        out.append(f'M{pt((cx, cy))} Q{pt(b1)} {pt(tip)} Q{pt(b2)} {pt((cx, cy))} Z')
    centre = f'M{f(cx - 9)} {f(cy - 14)} C{f(cx - 7)} {f(cy - 24)} {f(cx + 7)} {f(cy - 24)} {f(cx + 9)} {f(cy - 14)} C{f(cx + 6)} {f(cy - 9)} {f(cx - 6)} {f(cy - 9)} {f(cx - 9)} {f(cy - 14)} Z'
    leaves = f'M{f(cx)} {f(cy)} C{f(cx - 10)} {f(cy + 4)} {f(cx - 20)} {f(cy + 4)} {f(cx - 28)} {f(cy - 2)} C{f(cx - 18)} {f(cy + 8)} {f(cx - 8)} {f(cy + 8)} {f(cx)} {f(cy + 2)} Z ' \
             f'M{f(cx)} {f(cy)} C{f(cx + 10)} {f(cy + 4)} {f(cx + 20)} {f(cy + 4)} {f(cx + 28)} {f(cy - 2)} C{f(cx + 18)} {f(cy + 8)} {f(cx + 8)} {f(cy + 8)} {f(cx)} {f(cy + 2)} Z'
    return (f'<path d="{leaves}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1"/>'
            f'<path d="{" ".join(out)}" fill="url(#k-gules)" stroke="${{PINK}}" stroke-width="1.1" stroke-linejoin="round"/>'
            f'<path d="{centre}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1"/>')


def coronet():
    band = 'M118 16 Q200 32 282 16 L282 31 Q200 47 118 31 Z'
    band_line = 'M120 19.5 Q200 35.5 280 19.5 M120 27.5 Q200 43.5 280 27.5'

    def edge(x):
        t = (x - 118) / 164
        return 16 + 32 * t * (1 - t)

    jewels = []
    for i, x in enumerate([140, 170, 200, 230, 260]):
        y = edge(x) + 7.5
        if i % 2 == 0:
            jewels.append(f'<ellipse cx="{x}" cy="{f(y)}" rx="{4.2 if x == 200 else 3.4}" ry="2.8" fill="${{CYAN}}" stroke="${{PINK}}" stroke-width="0.6"/>')
        else:
            jewels.append(f'<path d="M{x} {f(y - 3.5)} L{x + 3.2} {f(y)} L{x} {f(y + 3.5)} L{x - 3.2} {f(y)} Z" fill="#f4f4f6" opacity="0.85"/>')
    tops = [fleur(200, edge(200), 1.3, '#0d0d0f', '${PINK}'), fleur(150, edge(150), 1.0, '#0d0d0f', '${PINK}'),
            fleur(250, edge(250), 1.0, '#0d0d0f', '${PINK}')]
    pearls = []
    for x, r in [(175, 3.6), (225, 3.6), (126, 3), (274, 3)]:
        y = edge(x)
        pearls.append(f'<path d="M{x} {f(y)} V{f(y - 12)}" stroke="${{PINK}}" stroke-width="1.2"/>'
                      f'<circle cx="{x}" cy="{f(y - 12 - r)}" r="{r}" fill="#f4f4f6" opacity="0.85"/>')
    return (''.join(tops) + ''.join(pearls) +
            f'<path d="{band}" fill="#0d0d0f" stroke="${{PINK}}" stroke-width="1.3"/>'
            f'<path d="{band_line}" fill="none" stroke="${{PINK}}" stroke-width="0.6" opacity="0.6"/>' + ''.join(jewels))


def ribbon():
    c = 0.0006
    W = 150
    y0 = 430
    h = 30

    def top(x):
        dx = x - 200
        return y0 + c * (W * W - dx * dx)

    xs = [50 + i * 10 for i in range(31)]
    up = [(x, top(x)) for x in xs]
    lo = [(x, top(x) + h) for x in xs[::-1]]
    band = 'M' + ' L'.join(pt(p) for p in up + lo) + ' Z'
    yt = top(50)
    lt = f'M62 {f(yt + 10)} L16 {f(yt + 16)} L32 {f(yt + 16 + h / 2)} L16 {f(yt + 16 + h)} L62 {f(yt + 10 + h)} Z'
    rt = f'M338 {f(yt + 10)} L384 {f(yt + 16)} L368 {f(yt + 16 + h / 2)} L384 {f(yt + 16 + h)} L338 {f(yt + 10 + h)} Z'
    folds = f'M50 {f(yt + h)} L62 {f(yt + 10 + h)} L62 {f(yt + h)} Z M350 {f(yt + h)} L338 {f(yt + 10 + h)} L338 {f(yt + h)} Z'
    inner = 'M' + ' L'.join(pt((x, y + 3.5)) for x, y in up) + ' M' + ' L'.join(pt((x, y - 3.5)) for x, y in lo)
    words = text_arc('CAPE · 1688', 200, y0 + c * W * W + h / 2 + 7, c, 14, 0.12)
    return (f'<path d="{lt} {rt}" fill="url(#k-gules)" stroke="${{CYAN}}" stroke-width="1.3" stroke-linejoin="round"/>'
            f'<path d="{folds}" fill="#050505" stroke="${{CYAN}}" stroke-width="1"/>'
            f'<path d="{band}" fill="#160607" stroke="${{CYAN}}" stroke-width="1.5" stroke-linejoin="round"/>'
            f'<path d="{inner}" fill="none" stroke="${{CYAN}}" stroke-width="0.6" opacity="0.6"/>'
            f'<path d="{words}" fill="#f4f4f6" opacity="0.92"/>')


def compartment():
    return ('<path d="M-210 442 H610" stroke="${PINK}" stroke-width="1.2" opacity="0.7"/>'
            '<path d="M-196 447 H596" stroke="${CYAN}" stroke-width="0.7" opacity="0.6"/>'
            '<path d="M-210 442 C-224 442 -230 432 -222 426 C-216 422 -208 428 -214 432" fill="none" stroke="${PINK}" stroke-width="1.2" opacity="0.7"/>'
            '<path d="M610 442 C624 442 630 432 622 426 C616 422 608 428 614 432" fill="none" stroke="${PINK}" stroke-width="1.2" opacity="0.7"/>')


name = text_line('DU PLESSIS', 200, 91, 26, 0.1)
lion_g = lion()

block = f'''<!-- crest behind everything -->
<svg x="0" y="0" width="100%" height="100%" viewBox="-514 -247 1700 1060" preserveAspectRatio="xMidYMid meet">
  <defs>
    <clipPath id="k-shield"><path d="{SHIELD}"/></clipPath>
    <pattern id="k-gules" width="3.4" height="8" patternUnits="userSpaceOnUse">
      <rect width="3.4" height="8" fill="#140405"/>
      <rect x="1.2" width="1" height="8" fill="${{CYAN}}"/>
    </pattern>
  </defs>
  <g class="crest">
    <path d="{SHIELD}" fill="${{VIOLET}}" opacity="0.3" filter="url(#k-smoke)"/>
    {compartment()}
    <!-- shield -->
    <path d="{SHIELD}" fill="url(#k-weave)"/>
    <g clip-path="url(#k-shield)">
      <path d="{chevron(150)} {chevron(214)}" fill="url(#k-gules)" stroke="${{CYAN}}" stroke-width="1.4" stroke-linejoin="miter"/>
      <!-- the third brother, in silver -->
      <path d="{chevron(278)}" fill="${{PINK}}" fill-opacity="0.22" stroke="${{PINK}}" stroke-width="1.4" stroke-linejoin="miter"/>
      {protea(200, 372)}
      <rect x="30" y="30" width="340" height="82" fill="#0b0b0d"/>
    </g>
    <path d="M48 112 H352" stroke="${{PINK}}" stroke-width="1.2"/>
    <path d="M48 117 H352" stroke="${{CYAN}}" stroke-width="0.8"/>
    <path d="{name}" fill="#f4f4f6" opacity="0.95"/>
    <path d="{SHIELD}" fill="none" stroke="${{CYAN}}" stroke-width="2.6"/>
    <path d="{SHIELD_IN}" fill="none" stroke="${{PINK}}" stroke-width="0.9" opacity="0.8"/>
    <!-- lion supporters, armed and langued gules -->
    <g transform="translate(-196 52) scale(1.25)">
        {lion_g}
    </g>
    <g transform="translate(596 52) scale(-1.25 1.25)">
        {lion_g}
    </g>
    <!-- coronet -->
    <g transform="translate(200 40) scale(1.3) translate(-200 -40)">
    {coronet()}
    </g>
    <!-- motto ribbon -->
    {ribbon()}
  </g>
</svg>
'''

s = open(SCENE).read()
start = s.index('<!-- crest behind everything -->')
end = s.index('<!-- smoke rising from the root -->')
s = s[:start] + block + s[end:]
assert '`' not in block
open(SCENE, 'w').write(s)
print('crest chars', len(block), 'cap', cap, 'upm', upm)
