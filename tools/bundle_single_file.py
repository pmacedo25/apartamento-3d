"""Gera os HTML de arquivo unico (tour, prototipos e a pagina que troca entre eles), com o CSS e o JS local embutidos.

A lista de arquivos vem do proprio HTML de origem: arquivo novo entra no bundle
assim que for referenciado la.
"""
import json
import pathlib
import re

from stamp_versions import stamp

ROOT = pathlib.Path(__file__).resolve().parent.parent
# (pagina de origem, arquivo gerado)
BUNDLES = (
    ('index.html', 'apartamento-3d-compartilhavel.html'),
    ('prototipos/cozinha/index.html', 'prototipos/cozinha/cozinha-arquivo-unico.html'),
    ('prototipos/sala/index.html', 'prototipos/sala/sala-arquivo-unico.html'),
    ('prototipos/lavabo/index.html', 'prototipos/lavabo/lavabo-arquivo-unico.html'),
    ('prototipos/banho-master/index.html', 'prototipos/banho-master/banho-master-arquivo-unico.html'),
    ('prototipos/suite-master/index.html', 'prototipos/suite-master/suite-master-arquivo-unico.html'),
    ('prototipos/suite-2/index.html', 'prototipos/suite-2/suite-2-arquivo-unico.html'),
    ('prototipos/banho-2/index.html', 'prototipos/banho-2/banho-2-arquivo-unico.html'),
)
# Pagina com os botoes de ambiente: embute os prototipos listados em AMBIENTES.
SHELL = ('prototipos/index.html', 'prototipos/prototipo-apartamento.html')
AMBIENTES = 'prototipos/ambientes.js'
PAGE_ENTRY = re.compile(r'(\w+): "([^"]+/index\.html)"')

SCRIPT_TAG = re.compile(r'<script src="(?!https?:)([^"]+)"></script>')
SCRIPT_BLOCK = re.compile(r'<script>\n(.*?)\n</script>', re.DOTALL)
STYLE_TAG = re.compile(r'<link rel="stylesheet" href="(?!https?:)([^"]+)">')


def build(source_name, output_name):
    source = ROOT / source_name

    def read(relative_path):
        file_path = relative_path.split('?')[0]  # sem a marca de versao
        return (source.parent / file_path).read_text(encoding='utf-8-sig')

    html = read(source.name)
    html = STYLE_TAG.sub(lambda match: f'<style>\n{read(match.group(1))}\n</style>', html)
    html = SCRIPT_TAG.sub(lambda match: f'<script>\n{read(match.group(1))}\n</script>', html)
    output = ROOT / output_name
    output.write_text(html, encoding='utf-8')
    print(f'Gerado: {output} ({output.stat().st_size / 1024:.1f} KB)')
    return output


def share_scripts(html):
    """Script repetido entre prototipos (Three.js e afins) vai uma vez so; a pagina guarda uma marca."""
    blocks = [set(SCRIPT_BLOCK.findall(page)) for page in html.values()]
    shared = sorted(code for code in set().union(*blocks) if sum(code in found for found in blocks) > 1)
    for index, code in enumerate(shared):
        for room in html:
            html[room] = html[room].replace(f'<script>\n{code}\n</script>', f'@@script:{index}@@')
    return shared


def embed(value):
    # "</" escapado para o texto embutido nao fechar o <script> da propria pagina.
    return json.dumps(value).replace('</', '<\\/')


def build_shell():
    """Arquivo unico nao abre outras paginas: cada prototipo vai dentro dele como texto."""
    bundled = dict(BUNDLES)
    pages = PAGE_ENTRY.findall((ROOT / AMBIENTES).read_text(encoding='utf-8'))
    html = {
        room: (ROOT / bundled[f'prototipos/{page}']).read_text(encoding='utf-8')
        for room, page in pages
    }
    shared = share_scripts(html)
    output = build(*SHELL)
    page = output.read_text(encoding='utf-8')
    marker = '<nav id="ambientes"'
    script = (f'<script>window.PROTOTYPE_SHARED = {embed(shared)};'
              f'window.PROTOTYPE_HTML = {embed(html)};</script>\n  ')
    output.write_text(page.replace(marker, script + marker, 1), encoding='utf-8')
    print(f'Embutidos: {", ".join(html)} ({output.stat().st_size / 1024:.1f} KB)')


if __name__ == '__main__':
    stamp()
    for source_name, output_name in BUNDLES:
        build(source_name, output_name)
    build_shell()
