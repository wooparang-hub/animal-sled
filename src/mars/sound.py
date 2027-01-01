# 로켓과 추락 소리를 만들어요: python sound.py  (numpy, scipy, ffmpeg 필요)
# nasa/*.mp3: NASA가 공개한 진짜 발사 녹음(퍼블릭 도메인). https://archive.org/details/NasaAudioHighlightReels 의 Launch-Sound 가운데
# close=Shuttle-Launch-Close, crackle=Shuttle-Launch-Strong-Popcorn, cabin=Shuttle-Launch-IN-CABIN-FINALIZED, boom=Sonic-Booms
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
R = 44100; rng = np.random.default_rng(7)
band = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=R, output='sos'), x)
noise = lambda n: rng.standard_normal(n)
unit = lambda x: x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
env = lambda n, pts: np.interp(np.arange(n) / R, *zip(*pts))
def wob(n, hz, depth):   # 고르지 않게 출렁이는 세기
    k = int(n / R * hz) + 3
    return 1 + depth * np.interp(np.arange(n), np.arange(k) * R / hz, rng.uniform(-1, 1, k))
def rec(name, n, at=0):   # nasa 폴더의 진짜 녹음. 작은 스피커에서도 들리게 너무 낮은 울림은 줄이고 가운데 소리를 키워요
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(at), '-i', f'nasa/{name}.mp3', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype(float)[:n]
    x = np.pad(x, (0, n - len(x))); x = sosfilt(butter(2, 42, 'high', fs=R, output='sos'), x); return unit(x + .9 * band(x, 160, 1400, 1))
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
FIRE, BOOM = 0.75, 3.28   # 녹음 속에서 불이 붙는 때, 쿵 하는 때(초)
if __name__ == '__main__':
    # 발사: 불붙기 → 굉음 → 하늘로 멀어짐 → 기지 앞에 내려앉기. 때는 games.js의 launch와 똑같이 맞춰요
    n = int(11 * R); go = int(.28 * R) - int(FIRE * R)
    x = np.roll(rec('close', n), go); x[:max(go, 0)] = 0
    x *= env(n, [(0, .8), (4, 1), (5.6, .3), (6.3, 0), (11, 0)]); x += .8 * rec('crackle', n) * env(n, [(0, 0), (1.2, 0), (2.2, 1), (4.2, .9), (6, .08), (6.5, 0)])
    x += rec('close', n, 4) * env(n, [(0, 0), (6.3, 0), (7, .15), (8.6, .75), (9.35, .85), (9.55, 0)]) + .5 * rec('crackle', n) * env(n, [(0, 0), (6.6, 0), (8.6, .6), (9.4, .7), (9.55, 0)])
    x += thump(n, 9.45, 58, .5, 1.3) + .1 * metal(n, 9.5, 310)
    save('launch', room(x, 1.6, .15), 96)
    # 떨어지는 우주선 안: 우주왕복선 안에서 녹음한 소리에 쇠 삐걱거림을 더해요
    n = int(6 * R); x = rec('cabin', n) * env(n, [(0, .5), (3, .9), (6, 1)])
    for a in rng.uniform(.3, 5.7, 14): x += .13 * metal(n, a, rng.uniform(140, 420), .35) + thump(n, a, 90, .12, .4)
    save('fall', room(x, .7, .15), 80)
    # 쿵!: 큰 충격 뒤에 조각이 튀고 돌이 굴러요. 뒤에 깔린 울림은 진짜 음속 돌파 소리
    n = int(3.4 * R); x = thump(n, .01, 75, 1.1, 5) + thump(n, .2, 55, .8, 2.5) + 2 * rec('boom', n, BOOM) * env(n, [(0, 1), (2.6, .5), (3.4, 0)])
    for a in rng.exponential(.55, 22):
        if a < 2.6: x += rng.uniform(.08, .35) * metal(n, a + .05, rng.uniform(220, 1100), .3) * np.exp(-a)
    save('crash', room(x, 2, .4), 72)
    # 땅 파기: 흙과 돌이 와르르
    n = int(1.5 * R); x = thump(n, .01, 80, .3, 1.6) + .6 * unit(band(noise(n), 120, 1500)) * env(n, [(0, .2), (.1, 1), (1.2, .1), (1.5, 0)]) * wob(n, 24, .9)
    for a in rng.uniform(.05, 1.1, 14): x += thump(n, a, rng.uniform(110, 260), .1, .8)
    save('dig', room(x, .5, .2), 64)
