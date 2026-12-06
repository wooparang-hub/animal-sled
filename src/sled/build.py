# lib 폴더의 라이브러리를 index.html 안에 합쳐서 ../../sled/index.html 한 파일로 만들어요.
s = open('index.html', encoding='utf-8').read()
for f in ['three.min.js', 'peerjs.min.js', 'qrcode.min.js']:
    js = open('lib/' + f, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="lib/{f}"></script>'
    assert s.count(tag) == 1, f
    s = s.replace(tag, '<script>' + js + '\n</script>')
open('../../sled/index.html', 'w', encoding='utf-8').write(s)
print('sled/index.html', len(s))
