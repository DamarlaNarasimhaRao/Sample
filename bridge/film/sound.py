import numpy as np, wave, sys
from scipy.signal import butter, sosfilt
R=44100; D=10; N=D*R; t=np.arange(N)/R; rng=np.random.default_rng(5); mix=np.zeros(N)
band=lambda x,a,b: sosfilt(butter(2,[a,b],'bandpass',fs=R,output='sos'),x)
noise=lambda n: rng.standard_normal(n)
def put(x,at,g=1.0):
    i=int(at*R); x=x[:max(0,N-i)]; mix[i:i+len(x)]+=x*g
env=lambda n,a,r: np.minimum(1,np.minimum(np.arange(n)/(a*R),(n-np.arange(n))/(r*R)))
put(band(noise(N),150,800)*np.interp(t,[0,3,6.6,8,10],[.5,.5,.5,1.4,1.7])*(1+.4*np.sin(t*1.9)),0,.05)
put((band(noise(N),30,170)*3+band(noise(N),300,1800)*.4)*np.interp(t,[0,2,3,3.3,10],[.8,.5,.1,.03,.02]),0,.16)
s=.1; gap=.34
while s<2.7:
    for d in (0,.08):
        n=int(.07*R); put((band(noise(n),700,3500)*.6+np.sin(2*np.pi*110*t[:n])*1.3)*np.exp(-t[:n]*55),s+d,.22)
    s+=gap; gap*=1.18
n=int(1.0*R); put(np.tanh(sum(np.sin(2*np.pi*f*t[:n]*k)/k for f in (277,330) for k in range(1,8)))*env(n,.04,.2),.25,.17)
n=int(1.1*R); put((np.sin(2*np.pi*2650*t[:n]+3*np.sin(2*np.pi*31*t[:n]))+.6*band(noise(n),2500,6000))*env(n,.2,.5),1.9,.07)
for at in (3.05,4.7):
    n=int(.9*R); put(sum(np.sin(2*np.pi*f*t[:n]) for f in (1180,1975,3120))*np.exp(-t[:n]*6),at,.06)
for d,f in ((0,330),(.14,440),(.28,660)):
    n=int(.3*R); put(np.sin(2*np.pi*f*t[:n])*np.exp(-t[:n]*10),5.15+d,.12)
n=int(.8*R); put(band(noise(n),300,4000)*np.sin(np.pi*np.arange(n)/n)**2,6.35,.25)
for f in (196,247,294):
    n=int(2.6*R); put(np.sin(2*np.pi*f*t[:n])*env(n,.8,1.0),7.4,.05)
mix*=env(N,.02,.15); mix/=max(1,np.abs(mix).max()/.95)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
