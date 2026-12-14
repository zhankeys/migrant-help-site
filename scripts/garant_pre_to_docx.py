# Usage: python3 garant_pre_to_docx.py HTML START_MARK END_MARK OUT.docx "Source line"
# Converts a Garant HTML fragment (paragraphs + <pre> blocks) into a DOCX keeping pre blocks in monospace.
import re, sys, html as H
from docx import Document
from docx.shared import Pt, Cm
src, start, end, out, note = sys.argv[1:6]
s = open(src, encoding='utf-8').read()
i = s.find(start); j = s.find(end, i + len(start)) if end != '-' else len(s)
assert i >= 0 and j > i, 'markers not found'
# back up to the start of the element containing the start marker
frag = s[s.rfind('<', 0, i):j]
frag = frag[:frag.rfind('<')] if end != '-' else frag
doc = Document()
for sec in doc.sections:
    sec.left_margin = sec.right_margin = Cm(1.5); sec.top_margin = sec.bottom_margin = Cm(1.5)
def add(text, mono=False):
    p = doc.add_paragraph(); p.paragraph_format.space_after = Pt(0 if mono else 4)
    r = p.add_run(text); r.font.size = Pt(8 if mono else 10)
    if mono: r.font.name = 'Courier New'
for m in re.finditer(r'<pre[^>]*>(.*?)</pre>|<p[^>]*>(.*?)</p>', frag, re.S):
    if m.group(1) is not None:
        txt = H.unescape(re.sub(r'<[^>]+>', '', m.group(1)))
        for line in txt.split('\n'): add(line.rstrip(), mono=True)
    else:
        txt = H.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br\s*\/?>', ' ', m.group(2)))).strip()
        if txt: add(re.sub(r'\s+', ' ', txt))
add(''); add(note)
doc.save(out)
print('ok', out)
