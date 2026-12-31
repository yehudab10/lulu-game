# small voices of chapter 6 that are nobody's lines: a roomful of good nights (6.3), a tiny hello out of a dangling receiver (6.2), "Come in!" out of small windows (6.4).   python turn-voices.py <folder with the takes> <out folder>
import sys; from soundkit import *; import soundkit as K; T,K.O=sys.argv[1],sys.argv[2]; os.makedirs(K.O,exist_ok=True)
def take(n): x,sr=sf.read(f'{T}/{n}.wav'); x=librosa.resample(x,orig_sr=sr,target_sr=SR); on=np.where(abs(x)>abs(x).max()*.03)[0]; x=x[max(0,on[0]-s(.02)):on[-1]+s(.06)]; return x/np.sqrt(np.mean(x[abs(x)>abs(x).max()*.05]**2))
# ── the baby's asleep, so nobody calls out; the first answer her, the others answer them, two are at the door already ──
G=[('con~5',.10,1.,7000),('gus~2',.34,.85,6500),('wom~2',.62,.55,4200),('kam~1',.95,.70,5200),('a5~5',1.18,.50,3800),('guy~2',1.52,.62,4600),('w5~1',1.75,.38,3000),('t5~5',2.20,.42,3000),('guyb~6',2.62,.30,2200)]
X=np.zeros(s(5))
for n,t,g,b in G: v,k=n.split('~'); y=take(f'gnn{v}.trial~{k}'); put(X,room(low(y,b),.5,.12+.3*(1-g),300,3500,seed=int(b)),t,g)
X=high(X,140); on=np.where(abs(X)>abs(X).max()*.01)[0]; K.out('goodnights-room',X[:on[-1]],-7,.3,64)
# ── out of the receiver: a line, a small round thing in the middle, and the hallway; two files, so the scene sets the pause ──
y=take('helt5.trial~2'); e=np.convolve(y**2,np.ones(s(.03))/s(.03),'same'); m=s(.25)+int(np.argmin(e[s(.25):-s(.25)]))
for i,z in enumerate((y[:m],y[m:])): on=np.where(abs(z)>abs(z).max()*.03)[0]; z=np.tanh(band(z[on[0]:on[-1]],620,2900,3)*1.4); z+=.35*band(z,1500,2100,1); K.out(f'receiver-hello-{i+1}',room(cut(z,0,len(z)/SR,.008,.04),.35,.12,500,3000),-15,.06)
# ── out of a window as big as a stamp ──
for i,n in enumerate(('cint5.trial~3','cinguyb.trial~2','cins5.trial~6')): z=band(pitch(take(n),1.12),420,2300,2); K.out(f'come-in-{i+1}',room(cut(z,0,len(z)/SR,.02,.06),.3,.22,400,2400),-18,.08)
