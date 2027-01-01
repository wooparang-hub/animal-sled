# 로켓과 추락 소리를 만들어요: python sound.py  (numpy, scipy, ffmpeg 필요)
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
R = 44100; rng = np.random.default_rng(7)
band = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=R, output='sos'), x)
noise = lambda n: rng.standard_normal(n)
unit = lambda x: x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
env = lambda n, pts: np.interp(np.arange(n) / R, *zip(*pts))
def wob(n, hz, depth):   # 불꽃이 불규칙하게 출렁이는 세기
    k = int(n / R * hz) + 3
    return 1 + depth * np.interp(np.arange(n), np.arange(k) * R / hz, rng.uniform(-1, 1, k))
def crackle(n, per):   # 진짜 로켓의 "파바바박": 짧고 센 충격파가 쉴 새 없이 터져요
    x = np.zeros(n); L = 420; t = np.arange(L) / L; w = (1 - 2.2 * t) * np.exp(-3 * t)
    for i in rng.integers(0, n - L, int(n / R * per)): x[i:i + L] += w * rng.pareto(2.6)
    return band(x, 90, 3200)
def engine(n, power):   # power: 0~1. 셀수록 낮은 울림과 터지는 소리가 커져요
    low = unit(band(noise(n), 28, 95)) * wob(n, 9, .45); mid = unit(band(noise(n), 95, 420)) * wob(n, 17, .5)
    high = unit(band(noise(n), 420, 1700, 1)) * wob(n, 30, .5)
    return power * (low * .9 + mid * .75 + high * .2 * power + unit(np.clip(crackle(n, 190), -9, 9)) * .55 * power)
def room(x, sec=1.6, wet=.3):
    n = int(sec * R); ir = band(noise(n) * np.exp(-np.arange(n) / R * 5 / sec), 50, 2200); ir /= np.sqrt(np.sum(ir ** 2))
    return x + wet * fftconvolve(x, ir)[:len(x)]
def thump(n, at, f=70, d=.5, v=3):
    t = np.arange(n) / R - at; e = np.where(t > 0, np.exp(-np.clip(t, 0, None) / d * 4), 0); t = np.clip(t, 0, None)
    return v * e * np.sin(2 * np.pi * (f * .45 * t + f * .55 * .09 * (1 - np.exp(-t / .09)))) + v * .8 * unit(band(noise(n), 60, 900)) * np.where(t > 0, np.exp(-t * 11), 0)
def metal(n, at, f, d=.5):   # 쇠가 부딪히는 소리: 서로 안 맞는 여러 높이가 함께 울려요
    t = np.clip(np.arange(n) / R - at, 0, None); on = np.arange(n) / R > at
    return on * sum(np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (3 + 2 * k) / d) / k for k in (1, 1.51, 2.37, 3.19, 4.43))
def save(name, x, kb=72):
    x = np.tanh(x / np.percentile(np.abs(x), 99.7) * 1.15) * .9; f = int(.03 * R); x[-f:] *= np.linspace(1, 0, f); x[:200] *= np.linspace(0, 1, 200)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', f'{kb}k', f'sound/{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
if __name__ == '__main__':
    # 발사: 불붙기 → 굉음 → 하늘로 멀어짐 → 기지 앞에 내려앉기. 때는 games.js의 launch와 똑같이 맞춰요
    n = int(11 * R)
    x = engine(n, env(n, [(0, 0), (.25, .05), (.5, .5), (1.6, .85), (2.6, 1), (4, .8), (5.6, .22), (6.3, .05), (6.9, .12), (8.6, .62), (9.35, .7), (9.55, 0), (11, 0)]))
    x += thump(n, .28, 62, .7, 2.2) + thump(n, 9.45, 58, .5, 1.8) + .12 * metal(n, 9.5, 310)
    save('launch', room(x))
    # 떨어지는 우주선 안: 점점 세게 흔들리고 쇠가 삐걱거려요
    n = int(6 * R); x = engine(n, env(n, [(0, .15), (4, .8), (6, 1)])) * (1 + .35 * np.sin(2 * np.pi * 11 * np.arange(n) / R))
    for a in rng.uniform(.3, 5.7, 16): x += .16 * metal(n, a, rng.uniform(140, 420), .35) + thump(n, a, 90, .12, .5)
    save('fall', room(x, .7, .25), 64)
    # 쿵!: 큰 충격 뒤에 조각이 튀고 돌이 굴러요
    n = int(3.4 * R); x = thump(n, .01, 75, 1.1, 5) + thump(n, .2, 55, .8, 2.5) + engine(n, env(n, [(0, 1.3), (.5, .6), (1.8, .1), (3.2, 0), (3.4, 0)])) * .8
    for a in rng.exponential(.55, 22): 
        if a < 2.6: x += rng.uniform(.08, .35) * metal(n, a + .05, rng.uniform(220, 1100), .3) * np.exp(-a)
    save('crash', room(x, 2, .4), 72)
    # 땅 파기: 흙과 돌이 와르르
    n = int(1.5 * R); x = thump(n, .01, 80, .3, 1.6) + .6 * unit(band(noise(n), 120, 1500)) * env(n, [(0, .2), (.1, 1), (1.2, .1), (1.5, 0)]) * wob(n, 24, .9)
    for a in rng.uniform(.05, 1.1, 14): x += thump(n, a, rng.uniform(110, 260), .1, .8)
    save('dig', room(x, .5, .2), 64)
