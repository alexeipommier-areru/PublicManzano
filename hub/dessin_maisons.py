#!/usr/bin/env python3
"""Dessine les maisons du hub qui n'existent pas dans le village des agents :
le port (Cap sur Le Havre), le chalet de biathlon (Ligne de Tir) et le chalet de la station (Ski Empire Idle).
Usage : python3 hub/dessin_maisons.py   (depuis la racine du dépôt). Pixel art, un pixel = un carré."""
from PIL import Image
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "houses")

def new(w, h): return Image.new("RGBA", (w, h), (0, 0, 0, 0))
def R(im, c, x, y, w, h):
    if isinstance(c, str):
        if c == "#0000": c = (0, 0, 0, 0)
        else:
            if len(c) == 4: c = "#" + "".join(ch * 2 for ch in c[1:])
            c = tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) + (255,)
    im.paste(c, (x, y, x + w, y + h))
def dark(c, k):
    r = tuple(int(c[i:i+2], 16) for i in (1, 3, 5)); return "#%02x%02x%02x" % tuple(max(0, v - k) for v in r)
def ellipse_fill(im, c, cx, cy, rx, ry):
    for y in range(cy - ry, cy + ry + 1):
        for x in range(cx - rx, cx + rx + 1):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1: R(im, c, x, y, 1, 1)
def roof(im, x, y, w, rows, c1, c2, step=4, band=4):
    """toit en gradins (comme RF dans le village) : la rangée du bas est la plus large"""
    for r in range(rows):
        R(im, c1 if r % 2 else c2, x + (rows - 1 - r) * step // 1 // 1 * 1 // 1 - 0, y + r * band, w - 2 * (rows - 1 - r) * step, band)
SNOW, WOOD, WOOD2, DOOR = "#f3f7fc", "#8a5a33", "#6b4426", "#4a2f18"

def port():
    im = new(150, 112)
    # eau
    R(im, "#2f7fc9", 0, 70, 150, 42); R(im, "#4a95d6", 0, 70, 150, 3)
    for x, y in [(8, 84), (40, 96), (96, 90), (128, 100), (70, 104), (18, 104)]: R(im, "#8cc4ea", x, y, 8, 1)
    # quai en planches
    R(im, WOOD, 0, 60, 150, 14); R(im, "#a56e3d", 0, 60, 150, 2)
    for x in range(0, 150, 10): R(im, WOOD2, x, 62, 1, 12)
    R(im, "#5a3a22", 0, 74, 150, 2)
    for x in (8, 48, 92, 136): R(im, "#5a3a22", x, 76, 4, 18); R(im, "#3f2a18", x, 90, 4, 4)
    # bollards
    for x in (30, 116): R(im, "#333", x, 54, 6, 6); R(im, "#555", x, 54, 6, 2)
    # phare rouge et blanc
    R(im, "#d7382d", 112, 14, 16, 8)
    for i in range(5): R(im, "#f6eed8" if i % 2 == 0 else "#d7382d", 111 - i // 2 * 0, 22 + i * 8, 18, 8)
    R(im, "#8a8d92", 108, 60 - 6, 24, 6)
    R(im, "#333", 110, 8, 20, 6); R(im, "#ffd23f", 114, 10, 12, 4)
    R(im, "#c8352d", 114, 2, 12, 6); R(im, "#333", 119, 0, 2, 2)
    R(im, "#2a3a58", 117, 42, 6, 10); R(im, DOOR, 116, 48, 8, 12)
    # voilier BiWi
    R(im, "#f3f7fc", 54, 10, 3, 52)            # mât
    for i in range(34): R(im, "#f3f7fc", 40 + i // 3 * 0 + (34 - i) // 3 * 0 + (i * 14 // 34), 14 + i, 14 - (i * 14 // 34) + (0), 1)
    R(im, "#d9d2bd", 40, 44, 14, 2)
    for i in range(26): R(im, "#ffd23f", 58, 14 + i, 3 + (i * 14 // 26), 1)   # foc/grand-voile jaune
    R(im, "#e84b4b", 54, 8, 8, 4); R(im, "#a8261f", 54, 8, 8, 1)          # fanion
    R(im, "#1d4f8a", 34, 62, 54, 8); R(im, "#e84b4b", 34, 62, 54, 3)       # coque
    R(im, "#f3f7fc", 34, 65, 54, 1)
    R(im, "#1d4f8a", 30, 60, 6, 3); R(im, "#123a69", 36, 70, 48, 2)
    for x in (44, 56, 68): R(im, "#bfe6ff", x, 66, 4, 3)
    # mouette
    R(im, "#f3f7fc", 10, 30, 3, 1); R(im, "#f3f7fc", 13, 29, 3, 1); R(im, "#f3f7fc", 16, 30, 3, 1)
    # bouée
    ellipse_fill(im, "#e84b4b", 12, 48, 5, 5); ellipse_fill(im, "#0000", 12, 48, 1, 1); R(im, "#f3f7fc", 7, 47, 3, 2); R(im, "#f3f7fc", 14, 47, 3, 2)
    im.save(os.path.join(OUT, "h_port.png"))

def biathlon():
    im = new(120, 124)
    # toit neigeux en gradins
    for r in range(8):
        c = SNOW if r % 2 else "#dbe6f2"; R(im, c, 48 - 4 * r + 0, 6 + 4 * r, 24 + 8 * r, 4)
    R(im, "#b9c9dc", 12, 38, 96, 3)
    # cheminée
    R(im, "#8a5a33", 82, 4, 10, 22); R(im, SNOW, 80, 2, 14, 4)
    # murs en rondins
    R(im, WOOD, 12, 40, 96, 64)
    for y in range(44, 104, 8): R(im, WOOD2, 12, y, 96, 1); R(im, "#a56e3d", 12, y + 1, 96, 1)
    R(im, "#a56e3d", 12, 40, 4, 64); R(im, "#a56e3d", 104, 40, 4, 64)
    for y in range(44, 104, 8): R(im, WOOD, 8, y, 8, 4); R(im, WOOD, 104, y + 4, 8, 4)
    # porte et fenêtres
    R(im, DOOR, 50, 70, 20, 34); R(im, "#6b4a2b", 52, 72, 16, 32); R(im, "#ffd23f", 63, 88, 3, 3)
    for x in (22, 82): R(im, "#5a3a22", x, 56, 16, 16); R(im, "#bfe6ff", x + 2, 58, 12, 12); R(im, "#5a3a22", x + 7, 58, 2, 12)
    # panneau cible en fronton
    ellipse_fill(im, "#fff", 60, 52, 8, 8); ellipse_fill(im, "#d7382d", 60, 52, 6, 6); ellipse_fill(im, "#fff", 60, 52, 4, 4); ellipse_fill(im, "#d7382d", 60, 52, 2, 2)
    # seuil
    R(im, "#cfc9b6", 44, 104, 32, 4); R(im, SNOW, 6, 104, 108, 4)
    # râtelier de carabines + cibles du stand à droite
    R(im, "#5a3a22", 112, 92, 2, 16); R(im, "#333", 109, 84, 8, 10)
    for i in range(5):
        x = 0; 
    # rangée de cinq cibles noires/blanches devant (en bas)
    for i, x in enumerate((8, 28, 48, 68, 88)):
        ellipse_fill(im, "#333", x + 6, 116, 6, 6)
        ellipse_fill(im, "#0a0d12" if i % 2 == 0 else "#fff", x + 6, 116, 5, 5); R(im, "#333", x + 5, 120, 2, 4)
        if i % 2 == 0: ellipse_fill(im, "#fff", x + 6, 116, 1, 1)
    im.save(os.path.join(OUT, "h_biathlon.png"))

def ski():
    im = new(132, 134)
    # pylône de télécabine + câble + cabine rouge
    R(im, "#555", 112, 20, 4, 90); R(im, "#555", 100, 24, 28, 3); R(im, "#333", 108, 106, 12, 4)
    R(im, "#333", 0, 12, 132, 1)
    R(im, "#555", 24, 12, 2, 8); R(im, "#d7382d", 14, 20, 22, 14); R(im, "#f3f7fc", 16, 22, 18, 7); R(im, "#bfe6ff", 17, 23, 16, 5); R(im, "#a8261f", 14, 32, 22, 2)
    # grand toit rouge à damier blanc, neige
    for r in range(7):
        R(im, "#c8341f" if r % 2 else "#a82a18", 62 - 4 * r - 20 + 20, 36 + 0 * r + r * 4 - 0, 1, 1)
    for r in range(8):
        R(im, SNOW if r == 0 else ("#c8341f" if r % 2 else "#a82a18"), 66 - 5 * r - 0, 30 + 4 * r, 8 + 10 * r, 4)
    R(im, SNOW, 18, 58, 90, 4)
    # tour/fronton avec drapeau
    R(im, "#555", 84, 8, 2, 24); R(im, "#e2a72e", 86, 8, 10, 6); R(im, "#c8341f", 86, 14, 10, 3)
    # façade blanche et bois
    R(im, "#efe6d2", 14, 62, 100, 52); R(im, "#c9bda0", 14, 62, 100, 2)
    R(im, "#8a5a33", 14, 98, 100, 16)
    for x in range(16, 112, 6): R(im, "#6b4426", x, 98, 1, 16)
    # panneau « SKI »
    R(im, "#1d2430", 44, 66, 40, 14); R(im, "#e2a72e", 46, 68, 36, 10)
    for x, w in ((50, 4), (60, 4), (70, 4)): R(im, "#1d2430", x, 70, w, 6)
    R(im, "#1d2430", 56, 72, 2, 2); R(im, "#1d2430", 66, 72, 2, 2)
    # porte double + fenêtres
    R(im, "#1d2430", 52, 84, 24, 30); R(im, "#2e7a3c", 54, 86, 10, 28); R(im, "#2e7a3c", 66, 86, 10, 28); R(im, "#e2a72e", 62, 100, 2, 3); R(im, "#e2a72e", 66, 100, 2, 3)
    for x in (20, 90): R(im, "#1d2430", x, 74, 16, 16); R(im, "#bfe6ff", x + 2, 76, 12, 12); R(im, "#1d2430", x + 7, 76, 2, 12)
    # skis plantés et bonhomme de neige
    for i, c in enumerate(("#c8341f", "#1f4f8f", "#e2a72e")):
        R(im, c, 4 + i * 4, 90 - i * 2, 2, 24 + i * 2)
    ellipse_fill(im, SNOW, 122, 106, 6, 6); ellipse_fill(im, SNOW, 122, 97, 4, 4); R(im, "#e8863a", 123, 97, 4, 1); R(im, "#222", 121, 95, 1, 1); R(im, "#222", 124, 95, 1, 1); R(im, "#c8341f", 118, 100, 8, 2)
    R(im, SNOW, 8, 114, 116, 4)
    im.save(os.path.join(OUT, "h_ski.png"))

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); port(); biathlon(); ski(); print("ok")
