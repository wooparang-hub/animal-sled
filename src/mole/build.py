# TV와 폰 화면을 각각 파일 하나로 묶어요 (따로 두면 기기에 남은 옛 js와 섞여 시작 버튼이 멈춰요)
import os, re
for page in ['index.html', 'phone.html']:
    s = open(page, encoding='utf-8').read()
    def inline(m):
        return '<script>' + open(m[1], encoding='utf-8').read().replace('</script', '<\\/script') + '\n</script>'
    s = re.sub(r'<script src="([^"]+)"></script>', inline, s)
    open(os.path.join('../../mole', page), 'w', encoding='utf-8').write(s)
