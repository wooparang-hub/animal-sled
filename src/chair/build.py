import base64
s = open('index.html', encoding='utf-8').read()
for f in ['peerjs.min.js', 'qrcode.min.js']:
    js = open('../sled/lib/' + f, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="../sled/lib/{f}"></script>'
    assert s.count(tag) == 1, f
    s = s.replace(tag, '<script>' + js + '\n</script>')
assert s.count("'song.mp3'") == 1
s = s.replace("'song.mp3'", "'data:audio/mpeg;base64," + base64.b64encode(open('song.mp3', 'rb').read()).decode() + "'")
open('../../chair/index.html', 'w', encoding='utf-8').write(s)
