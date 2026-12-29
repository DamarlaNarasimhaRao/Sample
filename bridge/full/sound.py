import numpy as np, wave, sys
from scipy.signal import butter, sosfilt
R=44100; D=45; N=D*R; t=np.arange(N)/R; rng=np.random.default_rng(7); mix=np.zeros(N)
band=lambda x,a,b: sosfilt(butter(2,[a,b],'bandpass',fs=R,output='sos'),x)
noise=lambda n: rng.standard_normal(n)
def put(x,at,g=1.0):
    i=int(at*R); x=x[:max(0,N-i)]; mix[i:i+len(x)]+=x*g
env=lambda n,a,r: np.minimum(1,np.minimum(np.arange(n)/(a*R),(n-np.arange(n))/(r*R)))
def tone(at,dur,f,g,decay=None,a=.01,r=.05):
    n=int(dur*R); x=np.sin(2*np.pi*f*t[:n])*env(n,a,r); put(x*(np.exp(-t[:n]*decay) if decay else 1),at,g)
def clack(at,g):
    for d in (0,.085,.22,.305):
        n=int(.07*R); put((band(noise(n),700,3500)*.6+np.sin(2*np.pi*110*t[:n])*1.3)*np.exp(-t[:n]*55),at+d,g)
def horn(at,dur,g):
    n=int(dur*R); put(np.tanh(sum(np.sin(2*np.pi*f*t[:n]*k)/k for f in (277,330) for k in range(1,8)))*env(n,.05,.25),at,g)
def whoosh(at,dur,g):
    n=int(dur*R); put(band(noise(n),300,4000)*np.sin(np.pi*np.arange(n)/n)**2,at,g)
put(band(noise(N),150,700)*(1+.4*np.sin(t*1.3)),0,.028)
rum=lambda n: band(noise(n),30,170)*3+band(noise(n),300,1800)*.4
n=int(5*R); put(rum(n)*env(n,.1,.5),0,.13)
for s in np.arange(.2,4.8,.62): clack(s,.24)
horn(.4,.8,.13)
for s in (5,11,16,22,28,34,37): whoosh(s-.25,.5,.13)
for f,at in ((1180,5.2),(1975,5.2),(1180,8.6)): tone(at,.9,f,.05,6)
for f,d in ((330,0),(440,.13),(660,.26)): tone(11.1+d,.35,f,.13,10)
for i in range(14): tone(16.6+i*.37,.12,500+i*55,.05,25)
for s in (17,18.1,19.4): tone(s,.35,3900,.02,8)
n=int(4.6*R); put(band(noise(n),2500,7000)*env(n,1,1)*(1+np.sin(2*np.pi*9*t[:n]))/2,22.2,.02)
n=int(.9*R); put((np.sin(2*np.pi*1500*t[:n]+6*np.sin(2*np.pi*13*t[:n])))*env(n,.1,.4),26.4,.05)
n=int(5.5*R); put(np.sin(2*np.pi*55*t[:n]+2*np.sin(2*np.pi*3*t[:n]))*env(n,1,.6),28,.09)
n=int(2.2*R); put((np.sin(2*np.pi*(180*t[:n]+25*t[:n]**2)+9*np.sin(2*np.pi*23*t[:n]))+.5*band(noise(n),900,3000))*env(n,.2,.4),29.5,.09)
tone(31,.6,70,.5,6)
for s in np.arange(34.2,36.8,.55): tone(s,.08,4200,.025,30); tone(s+.11,.08,4200,.02,30)
for s in np.arange(37.2,40.7,.47): tone(s,.12,190,.14,30)
n=int(4*R); put(rum(n)*env(n,.5,.6),41,.14)
for s in np.arange(41.3,44.3,.55): clack(s,.18)
horn(41.6,1.2,.13)
for f in (196,247,294,392):
    n=int(3*R); put(np.sin(2*np.pi*f*t[:n])*env(n,.9,1.2),42,.04)
mix*=env(N,.02,.3); mix/=max(1,np.abs(mix).max()/.95)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
