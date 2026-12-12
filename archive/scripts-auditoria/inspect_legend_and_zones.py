# -*- coding: utf-8 -*-
import fitz

doc = fitz.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf')
p0 = doc[0]

print("=== ALL TEXT WITH LEGENDA ===")
for b in p0.get_text("blocks"):
    if b[1] >= 500:
        txt = b[4].strip().replace('\n', ' | ')
        print(f"[{b[0]:.1f}, {b[1]:.1f}, {b[2]:.1f}, {b[3]:.1f}] -> {txt}")
