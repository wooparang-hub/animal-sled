# 여러 파일을 하나로 합쳐요: python build.py
import base64, os, re
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + open(m[1], encoding='utf-8').read().replace('</script', '<\\/script') + '\n</script>', s)
assert s.count("'song.mp3'") == 1
s = s.replace("'song.mp3'", "'data:audio/mpeg;base64," + base64.b64encode(open('song.mp3', 'rb').read()).decode() + "'")
os.makedirs('../../dinorun', exist_ok=True)
open('../../dinorun/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB')
