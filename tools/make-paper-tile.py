#!/usr/bin/env python3
"""Writes assets/img/paper-tile.webp: the paper of Part I, the same rag paper the cards are written on.

    python3 tools/make-paper-tile.py        # needs numpy and Pillow

It follows the layers of the game's card paper (bnb-godot assets/cards/paper/make_paper.py): the yellowed base
tone, large soft clouds where the paper yellowed unevenly, small clouds for the fibre, per-pixel grain, and a
few rust spots of foxing, stronger in blue than in red so they go brown. The card's own browned edge, fold and
cut edge are left out: this is a sheet without edges, made to repeat. Every layer is periodic (filtered in
the frequency domain, spots drawn on a torus), so the tile has no seam. Deterministic from SEED.
"""
from pathlib import Path

import numpy as np
from PIL import Image

SEED = 1739
SIZE = 1024
TONE = (224, 210, 178)  # make_paper.py's yellowed rag paper
OUT = Path(__file__).resolve().parent.parent / "assets" / "img" / "paper-tile.webp"

rng = np.random.default_rng(SEED)
fy = np.fft.fftfreq(SIZE)[:, None]
fx = np.fft.fftfreq(SIZE)[None, :]
f2 = fx * fx + fy * fy


def clouds(cell, amp):
    """Periodic soft noise with blobs of about `cell` pixels, spanning about ±amp/2."""
    white = rng.normal(0, 1, (SIZE, SIZE))
    soft = np.real(np.fft.ifft2(np.fft.fft2(white) * np.exp(-f2 / (2 * (0.35 / cell) ** 2))))
    soft = (soft - soft.mean()) / (soft.std() * 4 + 1e-9)  # about ±0.5 at two sigma
    return np.clip(soft, -0.5, 0.5) * amp


base = np.ones((SIZE, SIZE, 3)) * np.array(TONE, float)
base += clouds(300, 20)[..., None]          # the paper yellowed unevenly
base += clouds(110, 8)[..., None] * np.array([0.9, 1.0, 1.2])
base += clouds(10, 7)[..., None]            # the fibre
base += rng.normal(0, 3.4, (SIZE, SIZE))[..., None]  # grain

# foxing: rust spots, drawn with wrap-around so a spot at the edge continues on the other side
yy, xx = np.mgrid[0:SIZE, 0:SIZE]
for _ in range(14):
    cx, cy = rng.uniform(0, SIZE, 2)
    r = rng.uniform(2.5, 11)
    dx = np.minimum(np.abs(xx - cx), SIZE - np.abs(xx - cx))
    dy = np.minimum(np.abs(yy - cy), SIZE - np.abs(yy - cy))
    spot = np.exp(-(dx * dx + dy * dy) / (r * r)) * rng.uniform(12, 30)
    base -= spot[..., None] * np.array([0.55, 0.9, 1.35])

img = Image.fromarray(np.clip(base, 0, 255).astype("uint8"), "RGB")
img.save(OUT, quality=90, method=6)
mean = tuple(int(v) for v in np.asarray(img, float).reshape(-1, 3).mean(0))
print(f"wrote {OUT.name}: {OUT.stat().st_size // 1024} KB, mean colour #{mean[0]:02x}{mean[1]:02x}{mean[2]:02x}")
