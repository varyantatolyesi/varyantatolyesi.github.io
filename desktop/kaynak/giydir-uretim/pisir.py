# döküm -> pürüzsüz ağ + ortam gölgesi + dikiş izleri + düğmeler
import sys,numpy as np,trimesh
from scipy.sparse import coo_matrix
from matplotlib.tri import Triangulation,LinearTriInterpolator
from disa import yaz,parca as MP,norm
ad=sys.argv[1];d=np.load(ad+'.npz');X,w,uv,T,pan=d['x'].astype(float),d['w'],d['uv'],d['tri'],d['pan'];AD=list(d['adlar'])
def loop(X,w,uv,pan,T):
    n=len(X);F=w[T];e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);op=np.r_[F[:,2],F[:,0],F[:,1]]
    k,inv,c=np.unique(e,axis=0,return_inverse=True,return_counts=True);inv=inv.ravel();so=np.zeros((len(k),3));np.add.at(so,inv,X[op]);b=c==1
    E=np.where(b[:,None],(X[k[:,0]]+X[k[:,1]])/2,.375*(X[k[:,0]]+X[k[:,1]])+.125*so)
    nb=np.zeros((n,3));v=np.zeros(n)
    for i in(0,1):np.add.at(nb,k[:,i],X[k[:,1-i]]);np.add.at(v,k[:,i],1)
    be=(.625-(.375+.25*np.cos(2*np.pi/np.maximum(v,1)))**2)/np.maximum(v,1);V=X*(1-v*be)[:,None]+nb*be[:,None]
    kb=k[b];sb=np.zeros((n,3));cb=np.zeros(n)
    for i in(0,1):np.add.at(sb,kb[:,i],X[kb[:,1-i]]);np.add.at(cb,kb[:,i],1)
    m=cb==2;V[m]=.75*X[m]+.125*sb[m];V[(cb>0)&~m]=X[(cb>0)&~m]
    # uv köşeleri: kenar ortası, parça başına ayrı
    e2=np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);k2,i2=np.unique(e2,axis=0,return_inverse=True);i2=i2.ravel();N=len(uv);t=len(T)
    w2=np.r_[w,n+np.zeros(len(k2),int)];we=np.zeros(len(k2),int);we[i2]=inv;w2[N:]=n+we;c2=np.bincount(i2,minlength=len(k2));o2=np.zeros((len(k2),2));np.add.at(o2,i2,uv[np.r_[T[:,2],T[:,0],T[:,1]]]);b2=c2==1
    me=np.where(b2[:,None],(uv[k2[:,0]]+uv[k2[:,1]])/2,.375*(uv[k2[:,0]]+uv[k2[:,1]])+.125*o2);nb=np.zeros((N,2));v=np.zeros(N)
    for i in(0,1):np.add.at(nb,k2[:,i],uv[k2[:,1-i]]);np.add.at(v,k2[:,i],1)
    be=(.625-(.375+.25*np.cos(2*np.pi/np.maximum(v,1)))**2)/np.maximum(v,1);uy=uv*(1-v*be)[:,None]+nb*be[:,None];q=k2[b2];sb=np.zeros((N,2));cb=np.zeros(N)
    for i in(0,1):np.add.at(sb,q[:,i],uv[q[:,1-i]]);np.add.at(cb,q[:,i],1)
    m=cb==2;uy[m]=.75*uv[m]+.125*sb[m];uy[(cb>0)&~m]=uv[(cb>0)&~m];uv2=np.vstack([uy,me]);p2=np.r_[pan,pan[k2[:,0]]]
    a,b_,c_=T.T;ab,bc,ca=N+i2[:t],N+i2[t:2*t],N+i2[2*t:];T2=np.vstack([np.stack(q,1) for q in((a,ab,ca),(ab,b_,bc),(ca,bc,c_),(ab,bc,ca))]);return np.vstack([V,E]),w2,uv2,p2,T2
X,w,uv,pan,T=loop(X,w,uv,pan,T)
# görünen gövde ile çakışmayı önle
bv,bf=d['bv'],d['bf'];bm=trimesh.Trimesh(bv,bf,process=False)
Y=X[w];N=norm(X,w[T])[w]
from trimesh.ray.ray_pyembree import RayMeshIntersector
cev=trimesh.Trimesh(np.vstack([X,bv]),np.vstack([w[T],bf+len(X)]),process=False);ri=RayMeshIntersector(cev)
def ao(P,Nn,n=96,uz=38):
    g=(1+5**.5)/2;i=np.arange(n);z=np.sqrt((i+.5)/n);r=np.sqrt(1-z*z);ph=2*np.pi*i/g;D=np.stack([r*np.cos(ph),r*np.sin(ph),z],1);t=np.where(np.abs(Nn[:,[0]])<.8,[[1,0,0]],[[0,1,0]]);a=np.cross(Nn,t);a/=np.linalg.norm(a,axis=1)[:,None];b=np.cross(Nn,a);o=np.zeros(len(P))
    for q in D:
        dr=q[0]*a+q[1]*b+q[2]*Nn;org=P+Nn*.12+dr*.03;loc,ir,_=ri.intersects_location(org,dr,multiple_hits=False);m=np.zeros(len(P));dd=np.linalg.norm(loc-org[ir],axis=1);m[ir]=np.exp(-dd/ (uz/3.2))*(dd<uz);o+=1-m
    return o/n
A=ao(X,norm(X,w[T]))
# dikiş sırtları: dikiş hattında gölge hafif koyulaşır
kum={'kumas':(Y,uv,T,N,A[w])}
# ince dikiş izleri
SN=norm(X,w[T]);cz=[]
def nokta(pa,P):
    q=[i for i,a in enumerate(AD) if a==pa][0];t=T[pan[T[:,0]]==q];ks=np.unique(t);ix=-np.ones(len(uv),int);ix[ks]=range(len(ks));tr=Triangulation(uv[ks,0],uv[ks,1],ix[t]);f=tr.get_trifinder();s=f(P[:,0],P[:,1]);ok=s>=0;tt=ks[tr.triangles[np.maximum(s,0)]]
    a,b,c=(uv[tt[:,i]] for i in range(3));de=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);l1=((b[:,1]-c[:,1])*(P[:,0]-c[:,0])+(c[:,0]-b[:,0])*(P[:,1]-c[:,1]))/de;l2=((c[:,1]-a[:,1])*(P[:,0]-c[:,0])+(a[:,0]-c[:,0])*(P[:,1]-c[:,1]))/de;L=np.stack([l1,l2,1-l1-l2],1)[:,:,None]
    n=(SN[w[tt]]*L).sum(1);return (X[w[tt]]*L).sum(1),n/np.linalg.norm(n,axis=1)[:,None],ok
def cizgi(pa,P,en=.1,dis=.05):
    P=np.array(P,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.arange(0,s[-1],.3);Q=np.stack([np.interp(t,s,P[:,i]) for i in(0,1)],1);p,n,ok=nokta(pa,Q)
    if ok.sum()<4:print('  dikiş atlandı',pa,len(p));return
    tg=np.gradient(p,axis=0);b=np.cross(n,tg);b/=np.linalg.norm(b,axis=1)[:,None]+1e-9;m=len(p);cz.append((np.vstack([p+n*dis+b*en/2,p+n*dis-b*en/2]),np.stack([np.r_[t,t],np.r_[np.zeros(m),np.ones(m)]],1),np.vstack([[[i,m+i,i+1],[i+1,m+i,m+i+1]] for i in range(m-1) if ok[i] and ok[i+1]]) ,np.vstack([n,n])))
def kenar(pa,k,ic):
    # parça kenarından 'ic' cm içeride dikiş
    e=uv[d[f'k__{pa}__{k}']];tg=np.gradient(e,axis=0);nr=np.stack([-tg[:,1],tg[:,0]],1);nr/=np.linalg.norm(nr,axis=1)[:,None]+1e-9
    q=[i for i,a in enumerate(AD) if a==pa][0];c=uv[pan==q].mean(0);nr*=np.sign(((c-e)*nr).sum(1).mean());P=e+nr*ic;cizgi(pa,P[1:-1] if len(P)>6 else P)
dg=[]
if ad=='elbise':
    for p in('eon','earka'):kenar(p,'etek',2.)
    for p in('on','arka'):kenar(p,'yaka',.6);kenar(p,'kolS',.6);kenar(p,'kolR',.6)
if ad=='uzun':
    for p in('eon','earka'):kenar(p,'etek',2.)
    for p in('kon','karka'):kenar(p,'ust',.3);kenar(p,'alt',.3)
    kenar('on','yaka',.6);kenar('arka','yaka',.6)
if ad=='etek':
    for p in('eon','earka'):kenar(p,'etek',2.)
    for p in('kon','karka'):kenar(p,'ust',.3);kenar(p,'alt',.3)
if ad in('sort','pantolon'):
    for s in'SR':
        for p in('on','arka'):kenar(p+s,'etek',2.5);kenar('k'+p+s,'ust',.3);kenar('k'+p+s,'alt',.3)
    # fermuar dikişi ve cep ağzı
    cizgi('onS',[[3.2,25.8],[3.2,13],[2.6,10.5],[1.2,8.6],[.1,8]])
    for s,g in(('S',1),('R',-1)):cizgi('on'+s,[[g*12.5,25.8],[g*14.2,22.5],[g*17.5,18],[g*22.,13.5]])
    dg.append(('konS',[1.4,28.]))
if ad=='gomlek':
    cizgi('onS',[[1.5,61.5],[1.5,.5]]);cizgi('onR',[[-1.5,61.5],[-1.5,.5]])
    for p in('onS','onR','arka'):kenar(p,'etek',.7)
    for s in'lr':kenar('man'+s,'ust',.35);kenar('man'+s,'alt',.35)
    kenar('yaka','ust',.6);kenar('yaka','sag',.6);kenar('yaka','sol',.6)
    dg=[('onS',[.05,y]) for y in(59.5,51,42.5,34,25.5,17)]
def birles(l):
    o=0;V=[];U=[];F=[];M=[]
    for v,u,f,n in l:V.append(v);U.append(u);F.append(f+o);M.append(n);o+=len(v)
    return np.vstack(V),np.vstack(U),np.vstack(F),np.vstack(M)
if cz:kum['dikis']=birles(cz)
if dg:
    L=[];r=.58;pr=[(0,.16),(.5,.16),(.62,.24),(.92,.22),(1,.12),(1,-.02)]
    for pa,q in dg:
        p,n,ok=nokta(pa,np.array([q]));p,n=p[0],n[0];a=np.cross(n,[0,1,0]);a/=np.linalg.norm(a);b=np.cross(n,a);m=28;v=[];
        for rr,h in pr:
            for i in range(m):t=2*np.pi*i/m;v.append(p+n*(h+.06)+(a*np.cos(t)+b*np.sin(t))*rr*r)
        f=[]
        for j in range(len(pr)-1):
            for i in range(m):A_,B_=j*m+i,j*m+(i+1)%m;f+=[[A_,A_+m,B_],[B_,A_+m,B_+m]]
        v,f=np.array(v),np.array(f);nn=norm(v,f)
        if (nn@n).mean()<0:f=f[:,::-1];nn=-nn
        L.append((v,np.zeros((len(v),2)),f,nn))
    kum['dugme']=birles(L)
yaz('m/'+ad+'.gyd',kum);import os;print(ad,len(Y),len(T),'ao %.2f-%.2f'%(A.min(),A.max()),{k:len(v[0]) for k,v in kum.items()},round(os.path.getsize('m/'+ad+'.gyd')/1e6,2),'MB',dict(zip(d['olcuad'].tolist(),d['olcu'].round(1).tolist())))
