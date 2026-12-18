import base64, json, os
s = open('index.html', encoding='utf-8').read()
for path in ['../sled/lib/three.min.js', 'lib/GLTFLoader.js', 'lib/SkeletonUtils.js', '../sled/lib/peerjs.min.js', '../sled/lib/qrcode.min.js']:
    js = open(path, encoding='utf-8').read().replace('</script', '<\\/script')
    tag = f'<script src="{path}"></script>'
    assert s.count(tag) == 1, path
    s = s.replace(tag, '<script>' + js + '\n</script>')
# 아이 모형(Kenney Mini Characters, CC0)도 파일 안에 넣어요 (인터넷 없이 파일 하나로)
kids = {}
for k in ['female-a', 'female-b', 'female-c', 'female-d', 'female-e', 'female-f', 'male-a', 'male-b', 'male-c', 'male-d', 'male-e', 'male-f']:
    f = f'kenney/character-{k}.glb'
    if os.path.exists(f):
        kids[k] = 'data:model/gltf-binary;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
assert s.count('/*KID_DATA*/null') == 1
s = s.replace('/*KID_DATA*/null', json.dumps(kids))
# 귀신 목소리도 파일 안에 넣어요
for k in ['normal', 'slow', 'slowfast', 'quick', 'drag', 'stop', 's1', 's2', 's3', 's4', 's5', 'w1', 'w2', 'w3', 'run', 'got', 'miss', 'sit', 'hands', 'jump', 'dance', 'yawn', 'wake', 'boss']:
    tag = f"'voice/v_{k}.mp3'"
    assert s.count(tag) == 1, tag
    s = s.replace(tag, "'data:audio/mpeg;base64," + base64.b64encode(open(f'voice/v_{k}.mp3', 'rb').read()).decode() + "'")
# 첫 화면 그림
assert s.count('src="cover.jpg"') == 1
s = s.replace('src="cover.jpg"', 'src="data:image/jpeg;base64,' + base64.b64encode(open('cover.jpg', 'rb').read()).decode() + '"')
os.makedirs('../../mugunghwa', exist_ok=True)
open('../../mugunghwa/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB, kids:', len(kids))
