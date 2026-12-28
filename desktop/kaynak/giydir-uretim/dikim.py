import numpy as np,triangle as tr,struct,subprocess,sys
from scipy.spatial import ConvexHull
from scipy.spatial.transform import Rotation as R
HH=1.15
B=np.load('body.npz');K=np.load('kemik.npz');BV,BF,WA=B['v'],B['f'],B['wa']
def kollar(a): # kolları a derece yukarı
    P=BV.copy()
    for s,g in(('l',1),('r',-1)):
        o=K[s+'_shoulder'];w=WA*(np.sign(BV[:,0])==g);r=R.from_euler('z',g*a,degrees=True);P=P+w[:,None]*(r.apply(P-o)+o-P)
    return P
SON=8
def kesit(y): # gövde kesiti: yarı en, yarı derinlik, orta z (kolsuz)
    k=BF[(WA[BF]<.5).all(1)];p=[]
    for q in range(3):
        a=BV[k[:,q]];d=BV[k[:,(q+1)%3]];m=(a[:,1]-y)*(d[:,1]-y)<0;t=((y-a[m,1])/(d[m,1]-a[m,1]))[:,None];p.append((a[m]+t*(d[m]-a[m]))[:,[0,2]])
    p=np.vstack(p);return np.abs(p[:,0]).max(),np.ptp(p[:,1])/2,(p[:,1].max()+p[:,1].min())/2
YS=np.arange(60,150,1.);KS=np.array([kesit(y) for y in YS])
def ks(y):return [np.interp(y,YS,KS[:,i]) for i in range(3)]
def bez(*p,n=24):
    p=[np.array(q,float) for q in p];t=np.linspace(0,1,n)[:,None]
    while len(p)>1:p=[a*(1-t)+b*t for a,b in zip(p,p[1:])]
    return p[0]
def ln(*p):return np.array(p,float)
def boy(e):return np.linalg.norm(np.diff(e,axis=0),axis=1).sum()
def bol(e,n):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(e,axis=0),axis=1))];t=np.linspace(0,d[-1],n+1);return np.stack([np.interp(t,d,e[:,i]) for i in(0,1)],1)
def ayna(kenar):return {k:(e*[-1,1])[::-1] for k,e in reversed(list(kenar.items()))}
class Giysi:
    def __init__(s,ad):s.ad=ad;s.P={};s.D=[];s.uz={}
    def parca(s,ad,kenar,yer,sert=1,uvk=(0,0),ters=False,h=HH):s.P[ad]=dict(k=kenar,yer=yer,sert=sert,uvk=uvk,ters=ters,h=h) # kenarlar saat yönünün tersine
    def dik(s,a,ka,b,kb,ters=True):s.D.append((a,ka,b,kb,ters))
    def kur(s):
        # dikilen kenarlar aynı sayıda noktaya bölünür
        par={}
        def bul(x):
            while par.setdefault(x,x)!=x:x=par[x]
            return x
        for a,ka,b,kb,_ in s.D:par[bul((a,ka))]=bul((b,kb))
        L={}
        for a,p in s.P.items():
            for k,e in p['k'].items():L.setdefault(bul((a,k)),[]).append(boy(e)/p['h'])
        n={r:max(1,int(round(max(v)))) for r,v in L.items()}
        X=[];UV=[];PAN=[];TR=[];TU=[];SE=[];kb={};off=0;pi=0
        for a,p in s.P.items():
            pts=[];idx={}
            for k,e in p['k'].items():
                q=bol(e,n[bul((a,k))]);idx[k]=np.arange(len(pts),len(pts)+len(q));pts+=list(q[:-1])
            m=len(pts)
            for k in idx:idx[k]=idx[k]%m
            g=tr.triangulate(dict(vertices=np.array(pts),segments=np.stack([np.arange(m),(np.arange(m)+1)%m],1)),f"pq32a{p['h']**2*.5:.3f}YY")
            v,t=g['vertices'],g['triangles'];d=(v[t[:,1]]-v[t[:,0]]);c=(v[t[:,2]]-v[t[:,0]]);z=d[:,0]*c[:,1]-d[:,1]*c[:,0]<0;t[z]=t[z][:,::-1]
            assert np.allclose(v[:m],pts)
            for k in idx:kb[a,k]=idx[k]+off
            X.append(p['yer'](v));UV.append((v*[1,-1] if p['ters'] else v)+p['uvk'])
            if p['ters']:t=t[:,::-1]
            PAN+=[pi]*len(v);SE+=[p['sert']]*len(v);TR.append(t+off);off+=len(v);pi+=1
        X=np.vstack(X);UV=np.vstack(UV);T=np.vstack(TR);PAN=np.array(PAN);SE=np.array(SE,float)
        u=np.arange(off)
        def f(i):
            while u[i]!=i:i=u[i]
            return i
        for a,ka,b,kb_,ters in s.D:
            p,q=kb[a,ka],kb[b,kb_];q=q[::-1] if ters else q;assert len(p)==len(q)
            for i,j in zip(p,q):
                i,j=f(i),f(j)
                if i!=j:u[max(i,j)]=min(i,j)
        r=np.array([f(i) for i in range(off)]);kok,w=np.unique(r,return_inverse=True)
        N=len(kok);cnt=np.bincount(w);x3=np.stack([np.bincount(w,X[:,i])/cnt for i in range(3)],1)
        s.w,s.uv,s.tri,s.kb,s.pan=w,UV,T,kb,PAN;s.x0=x3;s.n=N
        wp=np.where(cnt>1,-1,0);wp[w]=np.where(cnt[w]>1,-1,PAN);s.wp=wp;s.ser=np.zeros(N);np.maximum.at(s.ser,w,SE)
        s.uvw=np.zeros((N,2));s.uvw[w]=UV;return s
    def coz(s,sure=3.,rs=None,egil=.09,kol=(0,24),rho=.014,hold=None,grow=1.2,kal=.35,mu=.45,esn=None):
        T,w,uv=s.tri,s.w,s.uv;q1=uv[T[:,1]]-uv[T[:,0]];q2=uv[T[:,2]]-uv[T[:,0]];A2=q1[:,0]*q2[:,1]-q1[:,1]*q2[:,0]
        A=np.abs(A2)/2;m=np.zeros(s.n)
        for k in range(3):np.add.at(m,w[T[:,k]],A*rho/3)
        ed={}
        for t in range(len(T)):
            for k in range(3):
                i,j,o=T[t,k],T[t,(k+1)%3],T[t,(k+2)%3];a,b=w[i],w[j];key=(a,b) if a<b else (b,a)
                ed.setdefault(key,[]).append((np.linalg.norm(uv[i]-uv[j]),i,j,o,t))
        E=b'';H=b'';ne=nh=0;ks_=list(ed.items());np.random.default_rng(1).shuffle(ks_)
        for (a,b),l in ks_:
            d=uv[l[0][1]]-uv[l[0][2]];s2=abs(2*d[0]*d[1])/(d@d);sr=max(s.ser[a],s.ser[b])
            E+=struct.pack('iiff',a,b,float(min(q[0] for q in l)),(2e-6+6e-5*s2)/(1 if sr<=1 else 8));ne+=1
            if len(l)==2:
                (L,i,j,o,t1),(L2,i2,j2,o2,t2)=l;le=(L+L2)/2
                def cot(p,q,r):
                    x,y=uv[q]-uv[p],uv[r]-uv[p];return (x@y)/(abs(x[0]*y[1]-x[1]*y[0])+1e-9)
                c1,c2=cot(i,j,o),cot(j,i,o);i3,j3=(i2,j2) if w[i2]==w[i] else (j2,i2);c3,c4=cot(i3,j3,o2),cot(j3,i3,o2)
                k=np.array([c2+c4,c1+c3,-c1-c2,-c3-c4]);se=(s.ser[a]*s.ser[b])**.5
                H+=struct.pack('4i5f',w[i],w[j],w[o],w[o2],*k,(A[t1]+A[t2])/(3*egil*981*se));nh+=1
        fr=[kollar(a) for a in np.arange(kol[1],kol[0]-.1,-2.)] if kol[1]>kol[0] else [kollar(kol[0])]
        rs=rs or HH*.62;ho=np.zeros(s.n)
        if hold:
            for (a,k),v in hold.items():ho[w[s.kb[a,k]]]=v
        rng=np.random.default_rng(3);x=s.x0+rng.normal(0,.03,s.x0.shape)
        with open(s.ad+'.in','wb') as f:
            f.write(struct.pack('8i',len(BV),len(BF),len(fr),s.n,ne,nh,0,0)+struct.pack('8f',kal,grow,sure,rs,mu,0,0,0))
            for p in fr:f.write(p.astype('f4').tobytes())
            f.write(BF.astype('i4').tobytes()+x.astype('f4').tobytes()+(1/np.maximum(m,1e-5)).astype('f4').tobytes()+ho.astype('f4').tobytes()+s.uvw.astype('f4').tobytes()+s.wp.astype('i4').tobytes()+E+H)
        subprocess.run(['./sim',s.ad+'.in',s.ad+'.out'],check=True)
        s.x=np.fromfile(s.ad+'.out','f4').reshape(-1,3);s.bv=fr[-1]
        np.savez(s.ad+'.npz',x=s.x,w=w,uv=uv,tri=T,pan=s.pan,bv=s.bv,bf=BF,olcu=np.array(list(s.olcu.values())),olcuad=list(s.olcu),adlar=list(s.P),**{f'k__{a}__{k}':v for (a,k),v in s.kb.items()});return s
def ell(th,y,ek=0,b=None):
    a,bb,c=ks(y);return np.stack([(a+ek)*np.cos(th),y,c+(bb if b is None else b+0*bb)*np.sin(th)+ek*np.sin(th)],1)
def govde(on,yarim,ymap,ek=1.0):
    # ön/arka beden parçası: x oranı -> açı, y -> yükseklik
    def f(v):
        y=ymap(v[:,1]);u=v[:,0]/np.array([yarim(q) for q in v[:,1]]);u=np.clip(u,-1.02,1.02)
        if on:th=np.pi/2-u*np.pi/2
        else:th=-np.pi/2-u*np.pi/2
        a,_,_=ks(np.minimum(y,128));_,b,c=ks(np.minimum(y,146));top=np.sqrt(np.clip(1-(np.clip(y-138,0,None)/10.5)**2,0.0,1))
        a=np.minimum(a,18);X=(a+ek)*np.cos(th);Z=c+(b+ek)*np.sin(th)*top
        hi=y>128;ux=v[:,0]*(1 if on else -1);k=np.clip((y-128)/8,0,1);X=X*(1-k)+ux*k
        Z=np.where(hi,c+(b+ek)*top*(1 if on else -1)*np.maximum(.02,np.abs(np.sin(th))*(1-k)+k),Z)
        return np.stack([X,y,Z],1)
    return f
def koni(on,r0,fi,y0,egim=.8,bel=None):
    # daire dilimi etek: merkez (0,0) yukarıda, r>=r0
    def f(v):
        r=np.hypot(v[:,0],v[:,1]);al=np.arctan2(v[:,0],-v[:,1]);u=al/(fi/4);th=(np.pi/2-u*np.pi/2) if on else(-np.pi/2-u*np.pi/2)
        L=r-r0;cev=fi*r;rr=np.maximum(cev/2/np.pi*.8,0);dr=rr-fi*r0/2/np.pi*.8;y=y0-np.sqrt(np.maximum(L**2-np.minimum(dr,L*.8)**2,0));a,b,c=ks(np.clip(y,86,140))
        return np.stack([np.maximum(a+1,rr)*np.cos(th),y,c+np.maximum(b+1,rr*.95)*np.sin(th)],1)
    return f
