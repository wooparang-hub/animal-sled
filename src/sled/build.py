# lib 폴더의 라이브러리를 index.html 안에 합쳐서 ../../sled/index.html 한 파일로 만들어요.
import base64, glob, json, os, unicodedata
s = open('index.html', encoding='utf-8').read()
for f in ['three.min.js', 'peerjs.min.js', 'qrcode.min.js']:
    js = open('lib/' + f, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="lib/{f}"></script>'
    assert s.count(tag) == 1, f
    s = s.replace(tag, '<script>' + js + '\n</script>')
pics = {unicodedata.normalize('NFC', os.path.basename(f)[:-5]): 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob('organ/*.webp'))}
assert len(pics) == 25 and s.count('{/*organ*/}') == 1
s = s.replace('{/*organ*/}', json.dumps(pics, ensure_ascii=False))
open('../../sled/index.html', 'w', encoding='utf-8').write(s)
print('sled/index.html', len(s))
