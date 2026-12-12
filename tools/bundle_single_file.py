"""Gera apartamento-3d-compartilhavel.html com todo o CSS e JS local embutido.

A lista de arquivos vem do proprio index.html: arquivo novo entra no bundle
assim que for referenciado la.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'apartamento-3d-compartilhavel.html'

SCRIPT_TAG = re.compile(r'<script src="(?!https?:)([^"]+)"></script>')
STYLE_TAG = re.compile(r'<link rel="stylesheet" href="(?!https?:)([^"]+)">')


def read(relative_path):
    return (ROOT / relative_path).read_text(encoding='utf-8-sig')


def inline_script(match):
    return f'<script>\n{read(match.group(1))}\n</script>'


def inline_style(match):
    return f'<style>\n{read(match.group(1))}\n</style>'


def build():
    html = read('index.html')
    html = STYLE_TAG.sub(inline_style, html)
    html = SCRIPT_TAG.sub(inline_script, html)
    OUTPUT.write_text(html, encoding='utf-8')
    print(f'Gerado: {OUTPUT} ({OUTPUT.stat().st_size / 1024:.1f} KB)')


if __name__ == '__main__':
    build()
