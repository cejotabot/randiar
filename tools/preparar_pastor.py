#!/usr/bin/env python3
"""
PREPARAR PASTOR: monta assets/novos/pastor_anim2.png (23 quadros) a partir da linha "pastor_anim.png" do atlas
grande (prancha 1672x940 em que a linha 3 é o Pastor). Essa linha só tem 21 poses desenhadas e em outra ordem
que a folha 2 dos outros cães; aqui cada pose é encaixada no papel certo (alguns quadros repetem).
Uso: python3 tools/preparar_pastor.py <atlas.png> [--contato]
"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import preparar_pranchas as pp

# x de cada pose (1..21) na linha; y 157..222 (fora das linhas de borda da prancha)
POSES = [(178,248),(248,318),(320,417),(418,495),(496,573),(574,647),(648,724),(724,796),(796,866),(866,933),
         (933,1001),(1001,1067),(1068,1127),(1128,1192),(1193,1250),(1255,1328),(1334,1397),(1398,1480),(1480,1537),
         (1537,1603),(1603,1668)]
# papel (ordem da folha 2: dash, escorregada, super carga, super golpe, mordida cima, mordida baixo, comemorar, pulo duplo, desmaiado)
ORDEM = [4,3, 5,6, 7,9, 8,10,11, 16,15,13, 17,19,12, 14,15,14,16, 18,19, 20,21]

def main():
    im = Image.open(sys.argv[1]).convert("RGB")
    faixa = im.crop((0, 157, im.width, 222))
    quadros = [faixa.crop((a, 0, b, faixa.height)) for a, b in POSES]
    folha = pp.montar_folha(quadros, "pastor_anim2", "cao", ordem=[n - 1 for n in ORDEM])
    saida = os.path.join(pp.SAIDA, "pastor_anim2.png")
    folha.save(saida)
    print("gravado", saida, folha.size)
    if "--contato" in sys.argv:
        folha.resize((folha.width // 6, folha.height // 6), Image.LANCZOS).save(os.path.join(pp.SAIDA, "_conferir_pastor.png"))

if __name__ == "__main__":
    main()
