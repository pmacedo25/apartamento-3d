"""Marca cada JS e CSS local do tour com a versao do conteudo (?v=...).

O GitHub Pages deixa o navegador guardar cada arquivo por alguns minutos. Sem a marca, logo depois
de publicar a pagina podia juntar arquivo novo com arquivo antigo. So muda a marca do que mudou.
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / 'index.html'
LOCAL_ASSET = re.compile(r'(<script src=|<link rel="stylesheet" href=)"(?!https?:)([^"?]+)(?:\?v=\w+)?"')


def version(path):
    # Fim de linha normalizado: a marca e a mesma no Windows e no servidor.
    content = path.read_bytes().replace(b'\r\n', b'\n')
    return hashlib.sha1(content).hexdigest()[:8]


def stamp():
    html = PAGE.read_bytes().decode('utf-8')
    stamped = LOCAL_ASSET.sub(lambda m: f'{m[1]}"{m[2]}?v={version(ROOT / m[2])}"', html)
    if stamped != html:
        PAGE.write_bytes(stamped.encode('utf-8'))
        print('Versoes atualizadas em index.html')


if __name__ == '__main__':
    stamp()
