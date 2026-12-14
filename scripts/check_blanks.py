"""Еженедельная проверка бланков.

Для каждого бланка из blanki-manifest.json заново скачивает форму с base.garant.ru и сравнивает
с файлом в public/blanki/. Для форм, которые на Гаранте опубликованы текстом (гражданство),
сравнивает текст блока с сохранённым отпечатком.

Запуск из корня репозитория:  python3 -I scripts/check_blanks.py [--update]
--update  заменяет изменившиеся файлы новыми версиями.
"""
import hashlib, json, re, subprocess, sys, html as H
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BL = ROOT / 'public' / 'blanki'
STATE = ROOT / 'scripts' / 'inline-fingerprints.json'
update = '--update' in sys.argv

def fetch(url):
    r = subprocess.run(['curl', '-sS', '-f', '--max-time', '60', '-A', 'Mozilla/5.0', url], capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.decode('utf-8', 'ignore').strip())
    return r.stdout

def inline_text(doc, start, end):
    s = fetch(f'https://base.garant.ru/{doc}/').decode('cp1251', 'ignore')
    i = s.find(start); j = s.find(end, i)
    if i < 0 or j < 0:
        raise RuntimeError('блок формы не найден на странице')
    t = re.sub(r'<[^>]+>', ' ', s[i:j])
    return re.sub(r'\s+', ' ', H.unescape(t)).strip()

state = json.loads(STATE.read_text()) if STATE.exists() else {}
changed, errors = [], []
for item in json.loads((ROOT / 'scripts' / 'blanki-manifest.json').read_text()):
    f = item['file']
    try:
        if 'url' in item:
            new = fetch(item['url'])
            old = (BL / f).read_bytes()
            if hashlib.sha256(new).hexdigest() != hashlib.sha256(old).hexdigest():
                changed.append(f)
                if update:
                    (BL / f).write_bytes(new)
        else:
            t = inline_text(**item['inline'])
            h = hashlib.sha256(t.encode()).hexdigest()
            if f in state and state[f] != h:
                changed.append(f + ' (текст формы на Гаранте изменился, пересоздать через garant_pre_to_docx.py)')
            if update or f not in state:
                state[f] = h
    except Exception as e:
        errors.append(f'{f}: {e}')
STATE.write_text(json.dumps(state, ensure_ascii=False, indent=2) + '\n')

print('Изменились:' if changed else 'Изменений в бланках нет.')
for c in changed: print('  -', c)
if errors:
    print('Не удалось проверить:')
    for e in errors: print('  -', e)
sys.exit(1 if errors else 0)
