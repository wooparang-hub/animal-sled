# 썰매 게임의 three.js(../sled/lib)를 index.html 안에 합쳐서 ../../claw/index.html 한 파일로 만들어요.
# prizes.js(상품)와 net.js(연결)는 claw/ 폴더에 따로 두어요 (선생님이 prizes.js만 고치면 돼요).
import os
s = open('index.html', encoding='utf-8').read()
for f in ['three.min.js']:
    js = open('../sled/lib/' + f, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="../sled/lib/{f}"></script>'
    assert s.count(tag) == 1, f
    s = s.replace(tag, '<script>' + js + '\n</script>')
s = s.replace('src="../../claw/', 'src="')
os.makedirs('../../claw', exist_ok=True)
open('../../claw/index.html', 'w', encoding='utf-8').write(s)
print('claw/index.html', len(s))
