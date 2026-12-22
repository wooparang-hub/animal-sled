import os
s = open('index.html', encoding='utf-8').read()
for path in ['../sled/lib/three.min.js', '../sled/lib/peerjs.min.js', '../sled/lib/qrcode.min.js', 'world.js', 'game.js']:
    js = open(path, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="{path}"></script>'
    assert s.count(tag) == 1, path
    s = s.replace(tag, '<script>' + js + '\n</script>')
os.makedirs('../../hide', exist_ok=True)
open('../../hide/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB')
