# -*- coding: utf-8 -*-
import fitz
import json

doc = fitz.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf')

print("="*60)
print("AUDIT PAGE 5: SUÍTE 1")
print("="*60)
p5 = doc[5]
for b in p5.get_text("blocks"):
    txt = b[4].strip().replace('\n', ' | ')
    if txt:
        print(f"[{b[0]:.1f}, {b[1]:.1f}, {b[2]:.1f}, {b[3]:.1f}] -> {txt}")

print("\n" + "="*60)
print("AUDIT PAGE 10: BANHO SUÍTE 1")
print("="*60)
p10 = doc[10]
for b in p10.get_text("blocks"):
    txt = b[4].strip().replace('\n', ' | ')
    if txt:
        print(f"[{b[0]:.1f}, {b[1]:.1f}, {b[2]:.1f}, {b[3]:.1f}] -> {txt}")

print("\n" + "="*60)
print("AUDIT PAGE 0: SUÍTE 1, BANHO 1 & TERRAÇO TÉCNICO REGION")
print("="*60)
p0 = doc[0]
# Region: X roughly from 350 to 560, Y from 220 to 520
for b in p0.get_text("blocks"):
    if b[0] >= 350 and b[1] >= 200 and b[3] <= 520:
        txt = b[4].strip().replace('\n', ' | ')
        print(f"[{b[0]:.1f}, {b[1]:.1f}, {b[2]:.1f}, {b[3]:.1f}] -> {txt}")
