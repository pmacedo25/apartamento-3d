"""Gera os HTML de arquivo unico (tour, prototipos e a pagina que troca entre eles), com o CSS e o JS local embutidos.

A lista de arquivos vem do proprio HTML de origem: arquivo novo entra no bundle
assim que for referenciado la.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
# (pagina de origem, arquivo gerado)
BUNDLES = (
    ('index.html', 'apartamento-3d-compartilhavel.html'),
    ('prototipos/cozinha/index.html', 'prototipos/cozinha/cozinha-arquivo-unico.html'),
    ('prototipos/sala/index.html', 'prototipos/sala/sala-arquivo-unico.html'),
)
# Pagina com os botoes de ambiente: embute os prototipos listados em AMBIENTES.
SHELL = ('prototipos/index.html', 'prototipos/prototipo-apartamento.html')
AMBIENTES = 'prototipos/ambientes.js'
PAGE_ENTRY = re.compile(r'(\w+): "([^"]+/index\.html)"')

SCRIPT_TAG = re.compile(r'<script src="(?!https?:)([^"]+)"></script>')
STYLE_TAG = re.compile(r'<link rel="stylesheet" href="(?!https?:)([^"]+)">')


def build(source_name, output_name):
    source = ROOT / source_name

    def read(relative_path):
        return (source.parent / relative_path).read_text(encoding='utf-8-sig')

    html = read(source.name)
    html = STYLE_TAG.sub(lambda match: f'<style>\n{read(match.group(1))}\n</style>', html)
    html = SCRIPT_TAG.sub(lambda match: f'<script>\n{read(match.group(1))}\n</script>', html)
    output = ROOT / output_name
    output.write_text(html, encoding='utf-8')
    print(f'Gerado: {output} ({output.stat().st_size / 1024:.1f} KB)')
    return output


def build_shell():
    """Arquivo unico nao abre outras paginas: cada prototipo vai dentro dele como texto."""
    bundled = dict(BUNDLES)
    pages = PAGE_ENTRY.findall((ROOT / AMBIENTES).read_text(encoding='utf-8'))
    html = {
        room: (ROOT / bundled[f'prototipos/{page}']).read_text(encoding='utf-8')
        for room, page in pages
    }
    # "</" escapado para o texto embutido nao fechar o <script> da propria pagina.
    payload = json.dumps(html).replace('</', '<\\/')
    output = build(*SHELL)
    page = output.read_text(encoding='utf-8')
    marker = '<nav id="ambientes"'
    script = f'<script>window.PROTOTYPE_HTML = {payload};</script>\n  '
    output.write_text(page.replace(marker, script + marker, 1), encoding='utf-8')
    print(f'Embutidos: {", ".join(html)} ({output.stat().st_size / 1024:.1f} KB)')


if __name__ == '__main__':
    for source_name, output_name in BUNDLES:
        build(source_name, output_name)
    build_shell()
