#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): medidores redondos de
luz e água com ponteiros e roletes (dados da demo)."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
FONTE_B = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def fonte(tam, bold=False):
    return ImageFont.truetype(FONTE_B if bold else FONTE, tam)


def medidor(d, cx, cy, valor, maximo, passo, unidade, cor_ponteiro):
    r = 118
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(244, 239, 226),
              outline=(12, 23, 20), width=9)
    v = 0
    while v <= maximo:
        a = math.radians(135 + 270 * v / maximo)
        d.text((cx + 84 * math.cos(a), cy + 84 * math.sin(a)), str(v),
               font=fonte(15), fill=(58, 52, 40), anchor="mm")
        v += passo
    a = math.radians(135 + 270 * min(valor, maximo) / maximo)
    d.line([cx, cy, cx + 86 * math.cos(a), cy + 86 * math.sin(a)],
           fill=cor_ponteiro, width=6)
    d.ellipse([cx - 11, cy - 11, cx + 11, cy + 11], fill=(58, 52, 40))
    d.text((cx, cy + 52), unidade, font=fonte(15), fill=(58, 52, 40), anchor="mm")


def rolete(d, cx, y, texto):
    x = cx - len(texto) * 17
    for i, dig in enumerate(texto):
        cor = (228, 87, 46) if i == len(texto) - 1 else (244, 239, 226)
        d.rounded_rectangle([x + i * 34, y, x + i * 34 + 28, y + 42], 5, fill=(12, 23, 20))
        d.text((x + i * 34 + 14, y + 21), dig, font=fonte(24, True), fill=cor, anchor="mm")


def cena(fracao):
    img = Image.new("RGB", (820, 460), (18, 33, 29))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([30, 22, 790, 438], 20, fill=(29, 51, 44), outline=(46, 74, 64), width=3)
    d.text((410, 50), "ARA 546 · CASA SUSTENTÁVEL", font=fonte(19, True),
           fill=(255, 209, 102), anchor="mm")
    medidor(d, 225, 215, 276 * fracao, 600, 100, "kWh / mês", (199, 62, 29))
    medidor(d, 595, 215, 13.1 * fracao, 40, 10, "m³ / mês", (29, 111, 199))
    rolete(d, 225, 352, "002760")
    rolete(d, 595, 352, "00131")
    d.text((225, 420), "luz R$ 246,14 · bandeira amarela", font=fonte(15),
           fill=(143, 184, 173), anchor="mm")
    d.text((595, 420), "água R$ 105,69 · faixas + esgoto", font=fonte(15),
           fill=(143, 184, 173), anchor="mm")
    return img


def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    cena(1.0).save(os.path.join(assets, "print.png"))
    fracoes = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.0, 1.0, 0.85, 0.95, 1.0]
    quadros = [cena(f) for f in fracoes]
    quadros[0].save(os.path.join(assets, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("print.png e demo.gif gerados em assets/")


if __name__ == "__main__":
    main()
