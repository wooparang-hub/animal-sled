# 썰매 게임의 lib 폴더 라이브러리를 index.html 안에 합쳐서 ../../chair/index.html 한 파일로 만들어요.
s = open('index.html', encoding='utf-8').read()
for f in ['three.min.js', 'peerjs.min.js', 'qrcode.min.js']:
    js = open('../sled/lib/' + f, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="../sled/lib/{f}"></script>'
    assert s.count(tag) == 1, f
    s = s.replace(tag, '<script>' + js + '\n</script>')
open('../../chair/index.html', 'w', encoding='utf-8').write(s)
print('chair/index.html', len(s))
