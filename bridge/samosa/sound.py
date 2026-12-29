import numpy as np, wave, sys, json
from scipy.signal import butter, sosfilt
R=44100; F=json.load(open('film.json'))['frames']; B=json.load(open('timing.json')); C=json.load(open('caps.json'))
N=int(F/30*R); t=np.arange(N)/R; rng=np.random.default_rng(11); mix=np.zeros(N)
T=lambda f:f/30; S=lambda n:T(B[n][0]); E=lambda n:T(B[n][1])
band=lambda x,a,b: sosfilt(butter(2,[a,b],'bandpass',fs=R,output='sos'),x)
noise=lambda n: rng.standard_normal(n)
def put(x,at,g=1.0):
    i=int(at*R); x=x[:max(0,N-i)]; mix[i:i+len(x)]+=x*g
env=lambda n,a,r: np.minimum(1,np.minimum(np.arange(n)/(a*R),(n-np.arange(n))/(r*R)))
def tone(at,f,dur,g,decay=8,bend=0):
    n=int(dur*R); ph=2*np.pi*(f*t[:n]+bend*t[:n]**2/2); put((np.sin(ph)+.3*np.sin(2*ph))*np.exp(-t[:n]*decay)*env(n,.004,.02),at,g)
def whoosh(at,dur=.35,g=.12):
    n=int(dur*R); put(band(noise(n),300,4000)*np.sin(np.pi*np.arange(n)/n)**2,at,g)
def pop(at,g=.16): tone(at,420,.14,g,22,2600)
def boing(at,g=.14):
    n=int(.5*R); put(np.sin(2*np.pi*(190*t[:n]+60*t[:n]**2)+7*np.sin(2*np.pi*14*t[:n])*np.exp(-t[:n]*4))*np.exp(-t[:n]*5),at,g)
def thud(at,g=.3): tone(at,75,.4,g,9); n=int(.08*R); put(band(noise(n),200,1500)*np.exp(-t[:n]*50),at,g*.5)
def ding(at,g=.09):
    for f in (1320,1980): tone(at,f,.9,g,5)
# light comedy tune: plucked bass and a little melody, silent in the suspense
BPM=112; beat=60/BPM; bass=[131,196,165,196,147,220,175,220]; mel=[523,0,659,587,523,0,392,440]
stops=[(S('silent'),E('silent')),(S('react')-.1,S('react')+1.6)]
i=0; x=0.0
while x<N/R:
    if not any(a<=x<b for a,b in stops):
        tone(x,bass[i%8],.45,.07,8)
        if mel[i%8]: tone(x+beat/2,mel[i%8],.25,.025,14)
        n=int(.04*R); put(band(noise(n),5000,9000)*np.exp(-t[:n]*90),x+beat/2,.03)
    x+=beat; i+=1
put(band(noise(N),150,900),0,.012)
for c in C: tone(c['f0']/30,880,.05,.018,60)
for n in B:
    if n!='hook': whoosh(S(n)-.15,.3,.07)
for s in np.arange(.05,1.45,.16): thud(s,.1)
pop(S('hook')+2.2); pop(T(B['boast'][0]+55)); boing(T(B['tease'][0]+70)); pop(S('pocket')+.27); boing(S('pocket')+1.75)
for k in range(9): tone(S('pocket')+1.9+k*.09,2400+200*(k%3),.06,.03,30)
ding(S('dress')+1.35); whoosh(S('dress')+.1,.3,.12); thud(S('dress')+2.1,.2)
for k in range(3): pop(S('serve')+.7+k*.25,.1)
for k in range(6):
    n=int(.12*R); put(band(noise(n),900,4500)*np.exp(-t[:n]*30),S('eat')+.15+k*.36,.13)
ding(S('eat')+1.0,.05)
for k in range(12): thud(S('silent')+.2+k*.33,.07+k*.012)
thud(S('silent')+2.07,.3); ding(S('silent')+2.95,.06)
for k in (0,.5): 
    for j in range(8): tone(S('call')+.05+k+j*.045,1400 if j%2 else 1750,.05,.06,10)
for n in ('insp1','insp2','insp3'): thud(S(n)+.05,.35)
for k,f in enumerate((392,370,349,262)): tone(S('react')+.15+k*.3,f,.55 if k==3 else .28,.13,3,-25 if k==3 else 0)
thud(S('react')+1.93,.2); tone(S('react')+1.93,2600,.25,.09,18)
for k in range(5):
    n=int(.13*R); put(band(noise(n),350,1600)*np.exp(-t[:n]*25),S('react')+2.2+k*.3,.28)
whoosh(S('flee')+.25,1.0,.3)
for k in range(16): thud(S('flee')+.35+k*.14,.12)
tone(S('flee')+.3,300,.7,.12,3,1400)
n=int((N/R-(E('flee')-1.3))*R); sir=np.interp((t[:n]*1.6)%1,[0,.45,.55,1],[650,650,900,900]); put(np.tanh(np.sin(2*np.pi*np.cumsum(sir)/R)*2)*env(n,.5,.6),E('flee')-1.3,.07)
ding(S('end')+.25,.12); ding(S('end')+.5,.09)
mix*=env(N,.02,.3); mix/=max(1,np.abs(mix).max()/.95)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
