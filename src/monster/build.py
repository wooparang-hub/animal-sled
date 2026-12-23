import base64, os
s = open('index.html', encoding='utf-8').read()
for path in ['../sled/lib/three.min.js', '../sled/lib/peerjs.min.js', '../sled/lib/qrcode.min.js']:
    js = open(path, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="{path}"></script>'
    assert s.count(tag) == 1, path
    s = s.replace(tag, '<script>' + js + '\n</script>')
# 첫 화면 그림 (있으면 파일 안에 넣어요)
if os.path.exists('cover.jpg'):
    assert s.count('src="cover.jpg"') == 1
    s = s.replace('src="cover.jpg"', 'src="data:image/jpeg;base64,' + base64.b64encode(open('cover.jpg', 'rb').read()).decode() + '"')
assert s.count("'music.mp3'") == 1
s = s.replace("'music.mp3'", "'data:audio/mpeg;base64," + base64.b64encode(open('music.mp3', 'rb').read()).decode() + "'")
os.makedirs('../../monster', exist_ok=True)
open('../../monster/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB')
