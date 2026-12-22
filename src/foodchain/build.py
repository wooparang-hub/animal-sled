# 여러 파일을 하나로 합쳐요: python build.py
import os, re
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + open(m[1], encoding='utf-8').read().replace('</script', '<\\/script') + '\n</script>', s)
os.makedirs('../../foodchain', exist_ok=True)
open('../../foodchain/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB')
