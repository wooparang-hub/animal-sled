import os
read = lambda p: open(p, encoding='utf-8').read()
# 장소는 숨바꼭질(hide/world.js), 귀신은 무궁화(mugunghwa)에서 그대로 가져와요
m = read('../mugunghwa/index.html')
a, b = m.index('const GHOST_LOOK'), m.index('// 이름표\nfunction nameSprite')
ghost = 'const Ghost = (() => {\nconst rnd = (a, b) => a + Math.random() * (b - a);\n' + m[a:b] + '\nreturn {make:makeGhost, T:GHOST_T};\n})();'
s = read('index.html')
for path in ['../sled/lib/three.min.js', '../sled/lib/peerjs.min.js', '../sled/lib/qrcode.min.js', '../hide/world.js', 'ghost', 'net.js', 'puzzles.js', 'game.js']:
    js = (ghost if path == 'ghost' else read(path)).replace('</script', '<\\/script')
    tag = f'<script src="{path}"></script>'
    assert s.count(tag) == 1, path
    s = s.replace(tag, '<script>' + js + '\n</script>')
os.makedirs('../../escape', exist_ok=True)
open('../../escape/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB')
