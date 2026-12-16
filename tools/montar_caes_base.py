#!/usr/bin/env python3
"""
MONTAR CÃES (folha base): pega uma grade 5x3 com os 15 quadros de um cachorro (fundo branco) e grava
assets/characters/<nome>_anim.png no mesmo formato da folha antiga (15 células de 133x123, fundo transparente,
pés na base da célula), para trocar o desenho sem mexer no código.
Uso: python3 tools/montar_caes_base.py <grade.png> <rottweiler|beagle|pastor>
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import processar_arte as pa
import montar_grade as mg

CW, CH, N, COLS = 133, 123, 15, 5
ALVO_LARG = 104          # largura do cachorro parado na folha antiga

def main():
    arq, nome = sys.argv[1], sys.argv[2]
    im = Image.open(arq).convert("RGB")
    cw, ch = im.width / COLS, im.height / 3
    cortes = []
    for k in range(N):
        r, c = divmod(k, COLS)
        q = im.crop((round(c * cw) + 3, round(r * ch) + 3, round((c + 1) * cw) - 3, round((r + 1) * ch) - 3))
        cortes.append((q, mg.caixa(q)))
    e0 = ALVO_LARG / (cortes[0][1][2] - cortes[0][1][0])
    folha = Image.new("RGBA", (CW * N, CH), (0, 0, 0, 0))
    for i, (q, b) in enumerate(cortes):
        p = q.crop(b)
        e = min(e0, (CW - 4) / p.width, (CH - 2) / p.height)
        p = p.resize((max(1, round(p.width * e)), max(1, round(p.height * e))), Image.LANCZOS)
        cel = Image.new("RGB", (CW, CH), (255, 255, 255))
        cel.paste(p, (max(0, min(CW - p.width, CW // 2 - p.width // 2)), CH - p.height))
        folha.paste(pa.tirar_fundo(cel), (i * CW, 0))
    saida = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "characters", nome + "_anim.png")
    folha.save(saida); print("gravado", saida, folha.size)

if __name__ == "__main__":
    main()
