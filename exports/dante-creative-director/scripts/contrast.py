#!/usr/bin/env python3
"""WCAG 2.x contrast checker for brand palettes.

Usage:
  python3 contrast.py "#1B1F3B" "#F7F3EE"            # one pair
  python3 contrast.py --palette Ink=#1B1F3B Paper=#F7F3EE Coral=#E4572E   # every pair

Prints the ratio and the WCAG AA verdict: body text needs 4.5:1, large text
(>=24px bold or >=32px regular, roughly 18pt bold / 24pt) needs 3:1.
"""
import itertools, sys

def _lin(c):
    c /= 255
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

def luminance(hex_color):
    h = hex_color.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    if len(h) != 6:
        raise ValueError(f"not a hex color: {hex_color}")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return 0.2126 * _lin(r) + 0.7152 * _lin(g) + 0.0722 * _lin(b)

def ratio(a, b):
    la, lb = luminance(a), luminance(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

def verdict(r):
    if r >= 7: return "AAA body text"
    if r >= 4.5: return "AA body text"
    if r >= 3: return "large text / graphics only"
    return "fails: not for text"

def main(argv):
    if len(argv) >= 2 and argv[0] == "--palette":
        colors = dict(arg.split("=", 1) for arg in argv[1:])
        for (n1, c1), (n2, c2) in itertools.combinations(colors.items(), 2):
            r = ratio(c1, c2)
            print(f"{n1} {c1} vs {n2} {c2}: {r:.2f}:1  {verdict(r)}")
    elif len(argv) == 2:
        r = ratio(argv[0], argv[1])
        print(f"{argv[0]} vs {argv[1]}: {r:.2f}:1  {verdict(r)}")
    else:
        print(__doc__)
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
