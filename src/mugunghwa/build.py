import base64
s = open('index.html', encoding='utf-8').read()
for f in ['peerjs.min.js', 'qrcode.min.js']:
    js = open('../sled/lib/' + f, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="../sled/lib/{f}"></script>'
    assert s.count(tag) == 1, f
    s = s.replace(tag, '<script>' + js + '\n</script>')
# 배경 그림도 파일 안에 넣어요 (인터넷 없이 파일 하나로)
assert s.count("BG.src = 'bg.jpg'") == 1
s = s.replace("BG.src = 'bg.jpg'", "BG.src = 'data:image/jpeg;base64," + base64.b64encode(open('bg.jpg', 'rb').read()).decode() + "'")
import os; os.makedirs('../../mugunghwa', exist_ok=True)
open('../../mugunghwa/index.html', 'w', encoding='utf-8').write(s)
