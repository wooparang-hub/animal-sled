s = open('index.html', encoding='utf-8').read()
for f in ['peerjs.min.js', 'qrcode.min.js']:
    js = open('../sled/lib/' + f, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="../sled/lib/{f}"></script>'
    assert s.count(tag) == 1, f
    s = s.replace(tag, '<script>' + js + '\n</script>')
open('../../rocketsolo/index.html', 'w', encoding='utf-8').write(s)
