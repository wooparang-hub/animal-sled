# 할아버지 그림 한 장(grandpa.webp)을 휘어 움직이는 48장을 만들어 rps/grandpa.webp 한 장에 모아요.
# 앞 24장은 외치는 얼굴, 뒤 24장은 입 다문 얼굴. 12장이 한 박자예요.
import cv2, numpy as np
from pathlib import Path
from PIL import Image
here = Path(__file__).parent
K, OUT, N = 960 / 1728, 480, 12
src = np.array(Image.open(here / 'grandpa.webp').convert('RGBA'))
src = cv2.resize(cv2.cvtColor(src, cv2.COLOR_RGBA2mRGBA), None, fx=K, fy=K, interpolation=cv2.INTER_AREA)
X0, Y0, S = -30, -70, 1790   # 원본에서 잘라 쓸 네모(왼쪽, 위, 한 변)
gx, gy = np.meshgrid(np.linspace(X0, X0 + S, 960, np.float32), np.linspace(Y0, Y0 + S, 960, np.float32))
gx, gy = gx.astype(np.float32), gy.astype(np.float32)
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
bump = lambda x, y, cx, cy, rx, ry: np.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)
E = 1.0416   # 얼굴 자리는 폭 1659 기준으로 쟀어요
P = lambda x, y: (int(x * E * K * 16), int(y * E * K * 16))
def ell(im, cx, cy, rx, ry, col, th=-1, a0=0, a1=360):
    cv2.ellipse(im, P(cx, cy), P(rx, ry), 0, a0, a1, (*col, 255), th, cv2.LINE_AA, 4)
def frame(p, side, shout, blink):
    lift = np.sin(np.pi * p)
    d = min(abs(p - .15), abs(p - 1.15)); m = max(0, 1 - d / .38) if shout else 0; m = m * m * (3 - 2 * m)
    im = src.copy()
    if m > .05:
        h = 8 + 46 * m
        ell(im, 848, 1204 + h, 80, h, (92, 24, 22)); ell(im, 848, 1204 + h * 1.55, 48, h * .42, (214, 96, 88)); ell(im, 848, 1204 + h, 80, h, (38, 22, 16), 4)
    if blink > .5:
        for cx in (683, 988):
            ell(im, cx, 815, 64, 37, (232, 164, 118)); ell(im, cx, 812, 62, 30, (38, 22, 16), 4, 15, 165)
    # 뒤에서부터 거꾸로: 나올 자리 → 원본 자리
    a = np.deg2rad(5.5 * side * lift); w = 1 - smooth(1180, 1560, gy)
    y = gy + 26 * lift + 22 * lift * w - 8
    x = gx
    cx, cy = 850, 1400; c, s = np.cos(a * w), np.sin(a * w)
    x, y = cx + c * (x - cx) + s * (y - cy), cy - s * (x - cx) + c * (y - cy)
    y = y + 75 * lift * (1 - smooth(150, 620, x)) * smooth(1180, 1400, y)          # 흔드는 쪽 어깨
    y = y - 34 * m * bump(x, y, 883, 1385, 270, 125) + 26 * max(m, lift * .5) * bump(x, y, 865, 719, 344, 73)   # 턱과 눈썹
    f = cv2.remap(im, (x * K).astype(np.float32), (y * K).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    return cv2.cvtColor(cv2.resize(f, (OUT, OUT), interpolation=cv2.INTER_AREA), cv2.COLOR_mRGBA2RGBA)
sheet = np.zeros((OUT * 6, OUT * 8, 4), np.uint8)
for i in range(48):
    k = i % 24; f = frame(k % N / N, 1 if k < N else -1, i < 24, 1 if i >= 24 and k in (17, 18) else 0)
    r, c = divmod(i, 8); sheet[r * OUT:(r + 1) * OUT, c * OUT:(c + 1) * OUT] = f
Image.fromarray(sheet).save(here / '../../rps/grandpa.webp', quality=70, alpha_quality=70, method=6)
