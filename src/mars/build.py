# 화면, 그림, 목소리를 파일 하나로 합쳐요: python build.py
import os, re, glob, json, base64
b = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
name = lambda p: os.path.splitext(os.path.basename(p))[0]
s = open('index.html', encoding='utf-8').read()
assets = 'const IMG=' + json.dumps({name(p): 'data:image/webp;base64,' + b(p) for p in sorted(glob.glob('img/*.webp'))}) + ',VO=' + json.dumps({name(p): b(p) for p in sorted(glob.glob('voice/*.mp3'))}) + ',SO=' + json.dumps({name(p): b(p) for p in sorted(glob.glob('sound/*.mp3'))}) + ';'
s = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + (assets if m[1] == 'assets' else open(m[1], encoding='utf-8').read().replace('</script', '<\\/script')) + '\n</script>', s)
open('../../mars/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB')
