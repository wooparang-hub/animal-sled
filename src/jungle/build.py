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
# 기본 배경 음악도 파일 안에 넣어요
if os.path.exists('music.mp3'):
    assert s.count("DEF_MUS = 'music.mp3'") == 1
    s = s.replace("DEF_MUS = 'music.mp3'", "DEF_MUS = 'data:audio/mpeg;base64," + base64.b64encode(open('music.mp3', 'rb').read()).decode() + "'")
os.makedirs('../../jungle', exist_ok=True)
open('../../jungle/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB')
