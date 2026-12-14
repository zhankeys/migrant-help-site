# Usage: python3 -I garant_files.py DOC_ID  -> prints "appendix title | file url" for each appendix that has a file
import re, subprocess, sys
doc = sys.argv[1]
def get(url):
    raw = subprocess.run(['curl','-sS','--max-time','40','-A','Mozilla/5.0',url],capture_output=True).stdout
    for enc in ('cp1251','utf-8'):
        try: return raw.decode(enc)
        except: pass
    return raw.decode('utf-8','ignore')
main = get(f'https://base.garant.ru/{doc}/')
t = re.search(r'<title>(.*?)</title>', main, re.S)
print('#', (t.group(1) if t else '')[:250].replace('&quot;','"'))
pages = sorted(set(re.findall(rf'/{doc}/([0-9a-f]{{32}})/', main)))
for p in pages:
    s = get(f'https://base.garant.ru/{doc}/{p}/')
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    title = (t.group(1) if t else '').replace('&quot;','"')
    title = re.sub(r'\s*\|.*','',title)[:160]
    files = sorted(set(re.findall(r'/files/base/[^"\']+', s)))
    print(p, '|', title, '|', ' '.join('https://base.garant.ru'+f for f in files) or '-')
