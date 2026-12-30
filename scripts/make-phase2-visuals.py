#!/usr/bin/env python3
"""
Generate Phase 2 visual assets for dndnamer.com:
1. 15 brand-matched 1200x630 JPG Open Graph cards (Phase 2 hubs + 10 new generators)
2. High-res 1800x1200 publication PNG chart for /data-report/ & Reddit r/dataisbeautiful
"""
import json
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OG_DIR = ROOT / "public" / "og"
DR_DIR = ROOT / "public" / "data-report"
STATS_PATH = ROOT / "dist" / "data-report" / "stats.json"

FONT_SERIF_BOLD = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"
FONT_SERIF = "/System/Library/Fonts/Supplemental/Georgia.ttf"
FONT_SANS = "/System/Library/Fonts/HelveticaNeue.ttc"


def load_font(path, size, index=0):
    try:
        return ImageFont.truetype(path, size, index=index)
    except Exception:
        return ImageFont.load_default()


def draw_d20_badge(draw, cx, cy, r, accent="#E0651F"):
    pts = []
    for i in range(6):
        ang = math.radians(-90 + i * 60)
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    draw.polygon(pts, fill=accent)
    # Subtle facet triangle for crisp d20 cue
    f_font = load_font(FONT_SERIF_BOLD, int(r * 0.56))
    bbox = draw.textbbox((0, 0), "20", font=f_font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text((cx - tw / 2 - bbox[0], cy - th / 2 - bbox[1] - r * 0.04), "20", font=f_font, fill="#FFFFFF")


def make_og_card(filename, lines, subtitle="Real conventions · meanings · save bank", eyebrow="DnD Namer"):
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), "#17172A")
    draw = ImageDraw.Draw(img)

    # Subtle vertical slate gradient matching existing OG cards
    for y in range(H):
        t = y / H
        r = int(20 + 18 * t)
        g = int(20 + 16 * t)
        b = int(38 + 20 * t)
        draw.line([(0, y), (W, y)], fill=(r, g, b))

    f_eyebrow = load_font(FONT_SERIF_BOLD, 44)
    f_title = load_font(FONT_SERIF_BOLD, 88 if len(lines) <= 2 and max(len(l) for l in lines) <= 18 else 76)
    f_sub = load_font(FONT_SANS, 34, index=0)
    f_domain = load_font(FONT_SERIF_BOLD, 34)

    draw.text((80, 112), eyebrow, font=f_eyebrow, fill="#F4C16B")

    y = 205 if len(lines) == 2 else 185
    lh = 98 if f_title.size >= 84 else 86
    for line in lines:
        draw.text((80, y), line, font=f_title, fill="#FFFFFF")
        y += lh

    draw.text((80, 456), subtitle, font=f_sub, fill="#C5C8DC")
    draw.text((80, 522), "dndnamer.com", font=f_domain, fill="#F4C16B")

    draw_d20_badge(draw, 1028, 198, 106)

    OG_DIR.mkdir(parents=True, exist_ok=True)
    out = OG_DIR / filename
    img.save(out, "JPEG", quality=92, optimize=True)
    return out


def make_data_report_png():
    with open(STATS_PATH, "r", encoding="utf-8") as f:
        dr = json.load(f)

    rows = dr["rows"]
    totals = dr["totals"]
    n_analysed = totals["namesAnalysed"]
    n_trad = dr["generators"]
    mean_v = totals["avgVowelPct"]

    # Sort by vowel share descending; take top 9 lyrical + bottom 9 harsh
    by_v = sorted(rows, key=lambda r: r["vowelPct"], reverse=True)
    top9 = by_v[:9]
    bot9 = list(reversed(by_v[-9:]))

    W, H = 1800, 1200
    img = Image.new("RGB", (W, H), "#F7F3EC")
    draw = ImageDraw.Draw(img)

    # Top header banner
    draw.rectangle([0, 0, W, 178], fill="#17172A")
    f_eyebrow = load_font(FONT_SANS, 24, index=1)
    f_h1 = load_font(FONT_SERIF_BOLD, 54)
    f_sub = load_font(FONT_SANS, 25, index=0)
    f_sec = load_font(FONT_SERIF_BOLD, 28)
    f_lbl = load_font(FONT_SANS, 22, index=1)
    f_val = load_font(FONT_SANS, 21, index=1)
    f_small = load_font(FONT_SANS, 19, index=0)
    f_kpi = load_font(FONT_SERIF_BOLD, 42)
    f_kpi_lbl = load_font(FONT_SANS, 18, index=1)

    draw.text((64, 28), "DND NAMER PHONETICS DATASET · CC BY 4.0", font=f_eyebrow, fill="#F4C16B")
    draw.text((64, 60), "The Sound of Fantasy Names", font=f_h1, fill="#FFFFFF")
    draw.text(
        (64, 128),
        f"Vowel share, endings & speakability across {n_analysed:,} generated names in {n_trad} traditions",
        font=f_sub,
        fill="#C9CCE0",
    )
    draw_d20_badge(draw, W - 110, 89, 54)

    # KPI strip
    kpis = [
        (f"{n_analysed:,}", "NAMES MEASURED"),
        (f"{n_trad}", "NAMING TRADITIONS"),
        (f"{totals['avgLen']:.1f} chars", "AVG NAME LENGTH"),
        (f"{totals['avgSyllables']:.1f} syl", "AVG SYLLABLES"),
        (f"{mean_v:.1f}%", "MEAN VOWEL SHARE"),
    ]
    kx0, kw, gap = 64, 316, 23
    for i, (val, lbl) in enumerate(kpis):
        x = kx0 + i * (kw + gap)
        draw.rounded_rectangle([x, 204, x + kw, 304], radius=14, fill="#FFFDF8", outline="#E0D8C8", width=2)
        draw.text((x + 22, 218), val, font=f_kpi, fill="#B45309")
        draw.text((x + 22, 272), lbl, font=f_kpi_lbl, fill="#6B6258")

    # Left panel: Vowel Share Spectrum (Top 9 Lyrical vs Bottom 9 Harsh)
    lx, ly, lw, lh = 64, 332, 1020, 770
    draw.rounded_rectangle([lx, ly, lx + lw, ly + lh], radius=18, fill="#FFFDF8", outline="#E0D8C8", width=2)
    draw.text((lx + 28, ly + 22), "Vowel Share Spectrum: Lyrical vs. Consonant-Heavy Traditions", font=f_sec, fill="#262220")
    draw.text((lx + 28, ly + 58), "Share of A/E/I/O/U letters across 400 names per tradition (dashed line = 89-tradition mean)", font=f_small, fill="#6B6258")

    chart_x0 = lx + 220
    chart_x1 = lx + lw - 90
    chart_w = chart_x1 - chart_x0
    max_pct = 60.0

    # Grid lines + Mean line
    for tick in [0, 15, 30, 45, 60]:
        tx = chart_x0 + int(chart_w * (tick / max_pct))
        draw.line([(tx, ly + 96), (tx, ly + lh - 46)], fill="#ECE6DA", width=1)
        draw.text((tx - 14, ly + lh - 38), f"{tick}%", font=f_small, fill="#8A8175")

    # Dashed mean line (drawn BEFORE bars/labels, with subtle light stroke so labels never collide)
    mx = chart_x0 + int(chart_w * (mean_v / max_pct))
    for dy in range(ly + 114, ly + lh - 48, 12):
        draw.line([(mx, dy), (mx, min(dy + 6, ly + lh - 48))], fill="#C68B59", width=2)
    draw.text((mx + 6, ly + 92), f"Mean {mean_v:.1f}%", font=f_small, fill="#92400E")

    combined = [(r, "#D97706") for r in top9] + [None] + [(r, "#5B21B6") for r in bot9]
    row_y = ly + 124
    row_h = 31
    for item in combined:
        if item is None:
            draw.line([(lx + 28, row_y + 4), (lx + lw - 28, row_y + 4)], fill="#E4DDD0", width=2)
            # Clear background pill behind sub-caption so dashed line doesn't cut through text
            draw.rectangle([chart_x0, row_y + 8, chart_x0 + 460, row_y + 30], fill="#FFFDF8")
            draw.text((chart_x0 + 2, row_y + 8), "Most consonant-heavy (hard, martial, monstrous)", font=f_small, fill="#5B21B6")
            row_y += 34
            continue
        r, col = item
        bw = int(chart_w * (r["vowelPct"] / max_pct))
        # Right-align label
        lb = draw.textbbox((0, 0), r["label"], font=f_lbl)
        tw = lb[2] - lb[0]
        draw.text((chart_x0 - 16 - tw, row_y + 2), r["label"], font=f_lbl, fill="#262220")
        draw.rounded_rectangle([chart_x0, row_y + 3, chart_x0 + bw, row_y + 24], radius=6, fill=col)
        val_txt = f"{r['vowelPct']:.1f}%"
        vb = draw.textbbox((0, 0), val_txt, font=f_val)
        draw.rectangle([chart_x0 + bw + 6, row_y + 1, chart_x0 + bw + 14 + (vb[2] - vb[0]), row_y + 25], fill="#FFFDF8")
        draw.text((chart_x0 + bw + 10, row_y + 2), val_txt, font=f_val, fill=col)
        row_y += row_h

    # Right top panel: Classic D&D Party Compared
    rx, ry, rw, rh1 = 1110, 332, 626, 355
    draw.rounded_rectangle([rx, ry, rx + rw, ry + rh1], radius=18, fill="#FFFDF8", outline="#E0D8C8", width=2)
    draw.text((rx + 26, ry + 22), "The Classic D&D Party, Measured", font=f_sec, fill="#262220")
    draw.text((rx + 26, ry + 56), "Average length, vowel music & top signature ending", font=f_small, fill="#6B6258")

    by_key = {r["key"]: r for r in rows}
    party_keys = ["elf", "halfling", "tiefling", "dwarf", "orc", "dragonborn"]
    py = ry + 96
    draw.text((rx + 26, py), "TRADITION", font=f_kpi_lbl, fill="#8A8175")
    draw.text((rx + 205, py), "LETTERS", font=f_kpi_lbl, fill="#8A8175")
    draw.text((rx + 325, py), "VOWELS", font=f_kpi_lbl, fill="#8A8175")
    draw.text((rx + 455, py), "TOP ENDING", font=f_kpi_lbl, fill="#8A8175")
    py += 26
    draw.line([(rx + 24, py), (rx + rw - 24, py)], fill="#E4DDD0", width=2)
    py += 10
    for pk in party_keys:
        r = by_key[pk]
        draw.text((rx + 26, py), r["label"], font=f_lbl, fill="#262220")
        draw.text((rx + 212, py), f"{r['avgLen']:.1f}", font=f_val, fill="#57504A")
        vcol = "#B45309" if r["vowelPct"] >= 40 else "#5B21B6"
        draw.text((rx + 325, py), f"{r['vowelPct']:.1f}%", font=f_val, fill=vcol)
        draw.text((rx + 455, py), f"{r['topEnding']} ({r['topEndingPct']:.0f}%)", font=f_val, fill="#262220")
        py += 35

    # Right bottom panel: Most Concentrated Signature Endings
    ry2, rh2 = 712, 390
    draw.rounded_rectangle([rx, ry2, rx + rw, ry2 + rh2], radius=18, fill="#FFFDF8", outline="#E0D8C8", width=2)
    draw.text((rx + 26, ry2 + 22), "Most Concentrated Signature Endings", font=f_sec, fill="#262220")
    draw.text((rx + 26, ry2 + 56), "Share of names ending in the single most common 2-letter coda", font=f_small, fill="#6B6258")

    top_ends = sorted(rows, key=lambda r: r["topEndingPct"], reverse=True)[:7]
    ey = ry2 + 102
    ex0 = rx + 210
    ew = rw - 295
    for r in top_ends:
        lbl_txt = f"{r['label']} ({r['topEnding']})"
        lb = draw.textbbox((0, 0), lbl_txt, font=f_lbl)
        tw = lb[2] - lb[0]
        draw.text((ex0 - 14 - tw, ey + 2), lbl_txt, font=f_lbl, fill="#262220")
        bw = int(ew * (r["topEndingPct"] / 70.0))
        draw.rounded_rectangle([ex0, ey + 4, ex0 + bw, ey + 26], radius=6, fill="#0D9488")
        draw.text((ex0 + bw + 10, ey + 2), f"{r['topEndingPct']:.1f}%", font=f_val, fill="#0F766E")
        ey += 38

    # Footer bar
    draw.text(
        (64, H - 56),
        "Source: DnD Namer Phonetics Study (https://dndnamer.com/data-report/) · Open dataset (CSV & JSON) under CC BY 4.0",
        font=f_small,
        fill="#57504A",
    )
    draw.text(
        (W - 340, H - 56),
        "Methodology: 400 names/tradition",
        font=f_small,
        fill="#8A8175",
    )

    DR_DIR.mkdir(parents=True, exist_ok=True)
    out = DR_DIR / "sound-of-fantasy-names-chart.png"
    img.save(out, "PNG", optimize=True)
    return out


def main():
    og_specs = [
        ("data-report.jpg", ["The Sound of", "Fantasy Names"], "33,437 names measured across 89 traditions · CC BY 4.0"),
        ("foundry.jpg", ["Foundry VTT", "Name Module"], "89 traditions · 100% offline · Actors, Journals & chat"),
        ("discord.jpg", ["Discord Bot", "for Tabletop RPGs"], "89 traditions · /name, /npc, /tavern & server name bank"),
        ("api.jpg", ["Free Fantasy", "Name JSON API"], "Static JSON pools · 89 traditions · no key, no signup"),
        ("embed.jpg", ["Embed a Fantasy", "Name Generator"], "One script tag · zero ads · auto-resizing widget"),
        ("human-name-generator.jpg", ["Human Name", "Generator"], "Medieval, noble & frontier conventions · save bank"),
        ("high-elf-name-generator.jpg", ["High Elf Name", "Generator"], "Arcane Sindarin & ceremonial cadence · save bank"),
        ("wood-elf-name-generator.jpg", ["Wood Elf Name", "Generator"], "Sylvan phonetics & forest surnames · save bank"),
        ("rogue-name-generator.jpg", ["Rogue Name", "Generator"], "Short alias cadence & thieves' cant epithets"),
        ("cleric-name-generator.jpg", ["Cleric Name", "Generator"], "Sacred theophoric roots & temple titles"),
        ("druid-name-generator.jpg", ["Druid Name", "Generator"], "Celtic nature roots & circle epithets"),
        ("deity-name-generator.jpg", ["Deity & God", "Name Generator"], "Mythic pantheon & divine domain conventions"),
        ("magic-item-name-generator.jpg", ["Magic Item", "Name Generator"], "Artifact blades, relics & cursed gear conventions"),
        ("world-name-generator.jpg", ["Fantasy World", "Name Generator"], "Realms, continents & mythic region conventions"),
        ("shop-name-generator.jpg", ["Fantasy Shop", "Name Generator"], "Apothecaries, smithies & arcane emporium signs"),
    ]
    for fn, lines, sub in og_specs:
        out = make_og_card(fn, lines, sub)
        print("OG:", out.name, out.stat().st_size)

    chart = make_data_report_png()
    print("CHART:", chart.name, chart.stat().st_size)


if __name__ == "__main__":
    main()
