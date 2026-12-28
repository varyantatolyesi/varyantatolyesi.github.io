import json,numpy as np
from body import *
from scipy.spatial.transform import Rotation as R
sk=json.load(open(D+'rigs/default.mhskel'));W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
par={k:v['parent'] for k,v in sk['bones'].items()}
def below(r):
    o=set()
    for k in par:
        p=k
        while p:
            if p==r:o.add(k);break
            p=par[p]
    return o
def wsum(names):
    w=np.zeros(len(V));t=np.zeros(len(V))
    for k,l in W.items():
        for i,x in l:
            t[i]+=x
            if k in names:w[i]+=x
    return w/np.maximum(t,1e-9)
wA={s:wsum(below('upperarm01.'+s)) for s in'LR'};wF={s:wsum(below('lowerarm01.'+s)) for s in'LR'}
wL={s:wsum(below('upperleg01.'+s)) for s in'LR'};wFt={s:wsum(below('foot.'+s)) for s in'LR'}
M={k:(T(f'measure/measure-{k}-incr'),T(f'measure/measure-{k}-decr')) for k in('bust-circ','waist-circ','hips-circ','underbust-circ')}
def make(c):
    P=b.copy()
    for k,x in c.items():P+=abs(x)*M[k][0 if x>0 else 1]
    return norm(P)
def rot(P,w,o,r):return P+w[:,None]*(r.apply(P-o)+o-P)
def pose(P,arm=24,leg=4.2,fore=-19):
    for s,g in(('L',1),('R',-1)):
        o=jp(P,s.lower()+'-elbow');P=rot(P,wF[s],o,R.from_euler('x',fore*-1,degrees=True))
        o=jp(P,s.lower()+'-shoulder');P=rot(P,wA[s],o,R.from_euler('z',-g*arm,degrees=True))
        o=jp(P,s.lower()+'-upper-leg');P=rot(P,wL[s],o,R.from_euler('z',-g*leg,degrees=True))
        o=jp(P,s.lower()+'-ankle');P=rot(P,wFt[s],o,R.from_euler('z',g*leg,degrees=True))
    P=P-[0,P[used][:,1].min(),0];return P
def olc(P):
    # kolları dışarıda bırakarak göğüs, bel, basen
    A=wA['L']+wA['R']>.5;k=~A[tri].any(1)
    import body;eski=body.tri;body.tri=tri[k];Q=P
    try:return _olc(Q)
    finally:body.tri=eski
def _olc(Q):
    B=max(girth(Q,y,25)[0] for y in np.arange(120,132,1.));w=[(girth(Q,y,25)[0],y) for y in np.arange(104,118,1.)];H=[(girth(Q,y,25)[0],y) for y in np.arange(82,95,1.)]
    return B,min(w),max(H)
if __name__=='__main__':
    c={'bust-circ':0.,'waist-circ':0.,'hips-circ':0.}
    for it in range(16):
        P=pose(make(c));B,w,H=olc(P);print([round(x,2) for x in c.values()],round(B,1),w,H)
        for k,m,t in(('bust-circ',B,88),('waist-circ',w[0],68),('hips-circ',H[0],95)):c[k]=float(np.clip(c[k]+(t-m)*.03,-1.5,1.5))
    U=np.array(used);ix=-np.ones(len(V),int);ix[U]=range(len(U))
    # vitrin mankeni: yüz ve göğüs ucu yumuşatılır
    from scipy.sparse import coo_matrix,diags
    X=P[U];FF=ix[tri];n=len(X);e=np.vstack([FF[:,[0,1]],FF[:,[1,2]],FF[:,[2,0]]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n));A=((A+A.T)>0).astype(float).tocsr();A=diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
    br=(np.abs(X[:,1]-X[X[:,2].argmax()*0+0,1])>1e9)
    hd=np.clip((X[:,1]-152)/5,0,1)*np.clip((X[:,2]+2)/4,0,1);bu=((X[:,1]>116)&(X[:,1]<136)&(X[:,2]>5)&((wA['L']+wA['R'])[U]<.3)).astype(float)
    for k in range(5):X=X+((A@X)-X)*(bu*.45)[:,None]
    P[U]=X
    np.savez('body.npz',v=P[U],f=ix[tri],wa=(wA['L']+wA['R'])[U],wh=wsum(below('neck01'))[U])
    for n in('l-shoulder','l-elbow','l-hand','l-upper-leg','l-knee','l-ankle','neck','l-clavicle'):print(n,np.round(jp(P,n),1))

    # yüzey uzunlukları: omuz başından bele ön ve arka
    from scipy.spatial import ConvexHull
    A=(wA['L']+wA['R'])>.5;kk=tri[~A[tri].any(1)]
    for x in(6.5,9.):
        pts=[]
        for q in range(3):
            a=P[kk[:,q]];d=P[kk[:,(q+1)%3]];m=(a[:,0]-x)*(d[:,0]-x)<0;t=((x-a[m,0])/(d[m,0]-a[m,0]))[:,None];pts.append((a[m]+t*(d[m]-a[m]))[:,1:])
        p=np.vstack(pts);yt=p[:,0].max();zt=p[p[:,0].argmax(),1]
        for ad,sg in(('ön',1),('arka',-1)):
            r=p[(p[:,0]>=w[1])&((p[:,1]-zt)*sg>=-.5)];h=r[ConvexHull(r).vertices];h=h[np.argsort(-h[:,0])];o=[]
            for y in np.arange(yt,w[1],-1):
                c=r[np.abs(r[:,0]-y)<1.2];o.append((y,(c[:,1]*sg).max()) if len(c) else None)
            o=np.array([v for v in o if v is not None]);print(x,ad,'uzunluk',round(np.linalg.norm(np.diff(o,axis=0),axis=1).sum(),1),'tepe',round(yt,1),round(zt,1))
    X=P[U];ys=[girth(P,y,30)[0] for y in(60,)]
    c=X[(np.abs(X[:,0])<1)&(X[:,1]>70)&(X[:,1]<95)];print('ağ',c[:,1].min().round(1),'omuz ucu',X[X[:,1]>136][:,0].max())
    np.savez('tam.npz',P=P)
    np.savez('kemik.npz',**{n.replace('-','_'):jp(P,n) for n in J})
