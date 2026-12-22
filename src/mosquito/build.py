# 그림과 라이브러리를 넣어 한 파일로 만들어요: python build.py
import base64, os, re
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + open(m[1], encoding='utf-8').read().replace('</script', '<\\/script') + '\n</script>', s)
s = re.sub(r'img/(\w+)\.(webp|jpg)', lambda m: 'data:image/' + m[2].replace('jpg', 'jpeg') + ';base64,' + base64.b64encode(open(m[0], 'rb').read()).decode(), s)
os.makedirs('../../mosquito', exist_ok=True)
open('../../mosquito/index.html', 'w', encoding='utf-8').write(s)
print('ok', len(s) // 1024, 'KB')
