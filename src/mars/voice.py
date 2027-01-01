# 또리 목소리 만들기: pip install supertonic 뒤 python voice.py (ffmpeg, node 필요). 바뀐 말만 다시 만들어요
import json,os,subprocess,hashlib
from concurrent.futures import ThreadPoolExecutor
from supertonic import TTS
S=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./content.js').SAY))"]))
os.makedirs('voice',exist_ok=True);H='voice/made.json';made=json.load(open(H)) if os.path.exists(H) else {}
t=TTS(auto_download=True);st=t.get_voice_style(voice_name='F1')
for k,v in S.items():
    h=hashlib.md5(v.encode()).hexdigest()
    if made.get(k)==h and os.path.exists(f'voice/{k}.mp3'):continue
    w,_=t.synthesize(v,voice_style=st,lang='ko',total_steps=10,speed=1.05);t.save_audio(w,'/tmp/v.wav')
    # 살짝 높여 작은 로봇처럼
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/v.wav','-af','asetrate=44100*1.12,aresample=44100,atempo=0.94,aecho=0.9:0.5:18:0.18,loudnorm=I=-16:TP=-1.5','-ac','1','-ar','24000','-b:a','40k',f'voice/{k}.mp3'],check=True)
    made[k]=h
json.dump(made,open(H,'w'))
