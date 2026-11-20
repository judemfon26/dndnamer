# Pinterest promotion — dndnamer.com

Account: **Vanteez** (Pinterest business, shared with the Etsy printables).
Board: **D&D Character Names**. Pins live in `pins/`, copy in `pins/COPY_v2.json`.

## The one number that matters

Not impressions. **Outbound clicks.** On 2026-10-23 the account's 30-day figures were
25.98k impressions / 661 engagements / **8 outbound clicks**, and every pin sorted by
outbound clicks read `0 (<0.1%)` — while the v1 elf pin alone had 4,741 impressions and
was the #2 pin on the whole account. Reach was never the problem.

**Cause:** v1 pins printed all 18 finished names at legible size. The pin fully answered
the need it created, so there was nothing left to click for.

## Pin design rules (v2)

1. Never show more than **four** finished names.
2. Always state the real number being withheld, and **sample it** — don't assert it.
   `node -e "...generateSet..."` over 20k draws; round the distinct count DOWN.
3. Give a reason the pin physically cannot satisfy: the viewer's own initial, the
   meaning, the pronunciation, the generator itself.
4. Land on a **letter page** where possible — GSC shows every top-clicked page on this
   site is a letter page. That tier is the traffic engine.
5. Keep the Cinzel/parchment typography. It earned the impressions; only the CTA was broken.

## Cadence

Pinterest throttles bulk posting and a 12-pin dump from one account reads as spam.
**2–3 pins per week, spaced.** The point is a steady drip, not a launch.

Queue is in `pins/COPY_v2.json`. Published so far:
- [x] v2-initial-elf, -tiefling, -orc, -dwarf, -drow, -halfling (2026-10-23)
- [x] v2-tease-elf (2026-10-30, pin 897905244478738710)
- [x] v2-tease-tiefling (2026-10-30, pin 897905244478738737)
- [x] v2-tease-halfling (2026-11-06, pin 897905244478936197)
- [x] v2-tease-drow (2026-11-06, pin 897905244478936227)
- [x] v2-tease-orc (2026-11-10, pin 897905244479056050)
- [x] v2-tease-dwarf (2026-11-10, pin 897905244479056087)

Queue is now EMPTY (2026-11-10). Next run: do not make new pins — run the Review below
(v2-initial pins hit ~30 days on 2026-11-22).

Review snapshot (2026-11-13, last 30d, sorted by outbound clicks; account total 16 clicks / 20.22k impr):
- v1 "18 X Names": ~7.8k impr / 8 clicks (~0.1%) — elf 5,481/3, tiefling 1,083/3, orc 1,013/2, dragonborn 260/0
- v2-initial "Find It By Your Own Initial": ~335 impr / 6 clicks (~1.8%) — elf 155/5 (3.2%), tiefling 94/1, orc 32/0, drow 30/0, halfling 24/0, dwarf <4
- v2-tease "Sound Like They Belong to a Culture": ~250 impr / 0 clicks — elf 195/0, tiefling 55/0, rest <4
Verdict: the initial hook converts ~18x better than v1; tease hook earns nothing. Bottleneck is now
distribution (v2 gets ~4% of v1's reach), not the hook. Samples are tiny — final read 2026-11-22.

Review snapshot (2026-11-20, last 30d 10/21–11/20, sorted by outbound clicks; account 22 clicks / 18.3k impr, 21 of the 22 are D&D):
- v1 "18 X Names": ~7.4k impr / 6 clicks (~0.08%) — elf 4,828/2, orc 1,346/2, tiefling 998/2, dragonborn 239/0
- v2-initial: ~660 impr / 15 clicks (~2.3%) — elf 379/14 (3.7%), tiefling 147/1, drow 46/0, halfling 43/0, orc 41/0, dwarf tiny/0
- v2-tease: ~815 impr / 0 clicks — elf 398/0, tiefling 381/0, halfling 19, drow 17, rest tiny
Verdict: v2 is NOT at zero — the initial hook is ~30x v1's click rate, but almost all of it is the elf pin.
The tease hook is dead (0 clicks on ~800 impr): never make another tease pin. Channel is small
(~20 clicks/month) — keep it only as a cheap drip of initial-format pins for high-search races; don't scale it.

Note (2026-11-06): `file_upload` only reads session-allowed folders — copy the png to
`/tmp/dndnamer-pins/` first, then upload from there.

## Publishing one pin

1. `https://www.pinterest.com/pin-builder/` — it hydrates slowly, wait ~20s and poll
   `document.querySelectorAll('input').length` until non-zero. It sometimes fails to
   hydrate entirely (React #418); reload rather than waiting it out.
2. `find "File upload"` → `file_upload` with the png path (the input is hidden; the
   drop-zone button is NOT a file input).
3. Fill title → description → destination link → alt text. **Use refs, not coordinates** —
   the layout shifts when the title wraps to a third line and coordinate clicks then put
   the URL into the alt-text field.
4. Verify with javascript before publishing:
   `Array.from(document.querySelectorAll('input,textarea')).filter(e=>e.placeholder).map(...)`
5. Check the board reads **D&D Character Names** (it defaults to whatever was used last,
   which is usually an Etsy board).

## Review

Re-check `analytics.pinterest.com/overview` sorted by **Outbound clicks**, not impressions.
If v2 pins are still at 0 outbound clicks after ~30 days with comparable impressions, the
hook is not the problem either — stop making pins and reconsider the channel.
