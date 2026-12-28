# manken parçalarını dışa aktarır: ten, göz, kaş, kirpik, saç, iç giysi, ayakkabı
import json,numpy as np,struct,re
from body import D,F as FB,J
from scipy.sparse import coo_matrix,diags
from dikim import SON,K
import pose
NP='/home/claude/mk/npm/package/public/data/'
z=np.load('tam.npz');P=z['P'];from body import V as V0
from scipy.spatial.transform import Rotation as R
def kolla(P,a):
    for s,g in(('l',1),('r',-1)):
        o=K[s+'_shoulder'];w=pose.wA['L' if s=='l' else 'R'];r=R.from_euler('z',g*a,degrees=True);P=P+w[:,None]*(r.apply(P-o)+o-P)
    return P
S=kolla(P,SON);OLC=174/ (17.4) # dm -> cm yaklaşık
import body
u=body.b[body.used];OLC=174/(u[:,1].max()-u[:,1].min())
# uv'li gövde
vt=[];fv=[];g=''
for l in open(D+'3dobjs/base.obj'):
    a=l.split()
    if not a:continue
    if a[0]=='vt':vt.append([float(a[1]),float(a[2])])
    elif a[0]=='g':g=a[1]
    elif a[0]=='f' and g=='body':fv.append([tuple(int(q)-1 for q in x.split('/')[:2]) for x in a[1:]])
vt=np.array(vt)
def indeks(quads):
    m={};T=[]
    for q in quads:
        i=[m.setdefault(c,len(m)) for c in q];T.append(i[:3]);T+= [[i[0],i[2],i[3]]] if len(i)==4 else []
    k=list(m);return np.array([a for a,_ in k]),np.array([b for _,b in k]),np.array(T)
def norm(X,T,grup=None):
    n=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]);G=grup if grup is not None else np.arange(len(X));N=np.zeros((G.max()+1,3))
    for k in range(3):np.add.at(N,G[T[:,k]],n)
    N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;return N[G]
def bol4(X,Q): # Catmull-Clark (köşe grubu X üstünde), Q dörtgen
    n=len(X);fp=X[Q].mean(1);E={};
    for f,q in enumerate(Q):
        for k in range(4):
            a,b=q[k],q[(k+1)%4];E.setdefault((min(a,b),max(a,b)),[]).append(f)
    ek=list(E);eid={e:i for i,e in enumerate(ek)};ep=np.array([(X[a]+X[b]+sum(fp[f] for f in E[a,b]))/(2+len(E[a,b])) if len(E[a,b])>1 else (X[a]+X[b])/2 for a,b in ek])
    sF=np.zeros((n,3));nF=np.zeros(n)
    for k in range(4):np.add.at(sF,Q[:,k],fp);np.add.at(nF,Q[:,k],1)
    sE=np.zeros((n,3));nE=np.zeros(n);ea=np.array(ek);md=(X[ea[:,0]]+X[ea[:,1]])/2
    for k in(0,1):np.add.at(sE,ea[:,k],md);np.add.at(nE,ea[:,k],1)
    m=np.maximum(nF,1)[:,None];V=(sF/m+2*sE/np.maximum(nE,1)[:,None]+(m-3)*X)/m
    sn=np.zeros(n,bool)
    for e,f in E.items():
        if len(f)<2:sn[list(e)]=1
    V[sn|(nF==0)]=X[sn|(nF==0)];return np.vstack([V,ep,fp]),eid,n
Q=np.array([[c[0] for c in q] for q in fv]);X2,eid,n0=bol4(S,Q);ne=len(eid);q2=[]
for f,q in enumerate(fv):
    uvm=vt[[c[1] for c in q]].mean(0)
    for k in range(4):
        a,b,d=q[k],q[(k+1)%4],q[k-1]
        ab=eid[min(a[0],b[0]),max(a[0],b[0])]+n0;ad=eid[min(a[0],d[0]),max(a[0],d[0])]+n0
        q2.append([(a[0],tuple(vt[a[1]])),(ab,tuple((vt[a[1]]+vt[b[1]])/2)),(n0+ne+f,tuple(uvm)),(ad,tuple((vt[a[1]]+vt[d[1]])/2))])
gi,_,T=None,None,None
m={};T=[]
for q in q2:
    i=[m.setdefault((c[0],round(c[1][0],6),round(c[1][1],6)),len(m)) for c in q];T+=[i[:3],[i[0],i[2],i[3]]]
key=list(m);gi=np.array([k[0] for k in key]);UV=np.array([[k[1],k[2]] for k in key]);T=np.array(T);X=X2[gi]
parca={}
def ekle(ad,X,uv,T,N):parca[ad]=(X,uv,T,N)
N=norm(X,T,gi)
# iç giysi: gövde yüzeyinden 0.25 cm dışarıda, yumuşatılmış atlet + kısa tayt; ayakkabı aynı yöntemle babet
def bolge(sec,dis,yum):
    F0=[f for f in Q if sec[f].all()];F0=np.array(F0);k,w=np.unique(F0,return_inverse=True);w=w.reshape(F0.shape);Y=S[k].copy()
    nn=norm(S,np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]]]))[k];n=len(k)
    e=np.vstack([w[:,[i,(i+1)%4]] for i in range(4)]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n));A=((A+A.T)>0).astype(float).tocsr()
    es={}
    for a,b in e:es[min(a,b),max(a,b)]=es.get((min(a,b),max(a,b)),0)+1
    kn=np.zeros(n,bool)
    for (a,b),c in es.items():
        if c==1:kn[[a,b]]=1
    # kenar yalnız kenar boyunca yumuşar (düzgün çizgi)
    B=A.multiply(0).tolil()
    for (a,b),c in es.items():
        if c==1:B[a,b]=B[b,a]=1
    B=B.tocsr();M=diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A;MB=diags(1/np.maximum(1,np.asarray(B.sum(1)).ravel()))@B
    Z=Y+nn*dis
    for i in range(yum):
        C=M@Z;C[kn]=(MB@Z)[kn];Z=Z+.5*(C-Z)
        d=((Z-Y)*nn).sum(1);Z+=nn*np.maximum(0,dis*.8-d)[:,None]
    X3,eid,n0=bol4(Z,w);q=[]
    for f,a in enumerate(w):
        for k_ in range(4):
            i,j,l=a[k_],a[(k_+1)%4],a[k_-1];q.append([i,eid[min(i,j),max(i,j)]+n0,n0+len(eid)+f,eid[min(i,l),max(i,l)]+n0])
    q=np.array(q);T=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]);return X3,np.zeros((len(X3),2)),T,norm(X3,T)
wa=pose.wA['L']+pose.wA['R'];y,x_,z_=P[:,1],np.abs(P[:,0]),P[:,2]
yk=np.where(z_>0,134+.17*x_**2,139+.09*x_**2) # yaka oyuntusu
atlet=(y>107)&(wa<.6)&(x_<np.where(y>134,12.6,15.5))&(y<yk)
tayt=(y>46)&(y<112)&(wa<.4)
bb=np.zeros(len(P),bool);bb[body.used]=1
ekle('atlet',*bolge(atlet&bb,.3,14));ekle('tayt',*bolge(tayt&bb,.25,8))
def ayakkabi():
    from scipy.spatial import ConvexHull
    from scipy.ndimage import gaussian_filter1d
    tum=[];
    for g in(1,-1):
        k=bb&(P[:,0]*g>0)&(y<12);Fk=S[k];z0,z1=Fk[Fk[:,1]<4,2].min(),Fk[:,2].max();zs=np.linspace(z0+.25,z1-.35,46);R_=[]
        for zz in zs:
            tp=np.interp((zz-z0)/(z1-z0),[0,.12,.3,.55,.68,.8,1],[5.6,5.2,3.4,2.5,2.9,6,6]);q=Fk[(np.abs(Fk[:,2]-zz)<1.1)&(Fk[:,1]<tp+1.6)][:,:2].copy();q[:,1]=np.clip(q[:,1],0,tp)
            # tabana kadar indir
            q=np.vstack([q,[[q[:,0].min()+.25,-.1],[q[:,0].max()-.25,-.1]]]);h=q[ConvexHull(q).vertices];c=np.array([(h[:,0].min()+h[:,0].max())/2,h[:,1].max()*.45]);an=np.linspace(0,2*np.pi,40,endpoint=False);r=[]
            for a in an:
                dr=np.array([np.cos(a),np.sin(a)]);nx=np.roll(h,-1,0)-h;den=dr[0]*nx[:,1]-dr[1]*nx[:,0];t=((h[:,0]-c[0])*nx[:,1]-(h[:,1]-c[1])*nx[:,0])/np.where(abs(den)<1e-9,1e-9,den);u_=((h[:,0]-c[0])*dr[1]-(h[:,1]-c[1])*dr[0])/np.where(abs(den)<1e-9,1e-9,den);m=(t>0)&(u_>=-1e-6)&(u_<=1+1e-6);r.append(t[m].min() if m.any() else 1.)
            R_.append(np.r_[c,r])
        R_=gaussian_filter1d(np.array(R_),1.6,axis=0,mode='nearest');V_=[];n=len(zs)
        for i_,(zz,rw) in enumerate(zip(zs,R_)):
            e=min(1,(i_+.6)/4)**.5;e=min(e,min(1,(n-i_-.4)/6)**.55);r=gaussian_filter1d(rw[2:],.8,mode='wrap')*e+.28*e;p=rw[:2]+np.stack([np.cos(an),np.sin(an)],1)*r[:,None];p[:,1]=np.maximum(p[:,1],.02);V_.append(np.c_[p,np.full(40,zz)])
        V_=np.vstack(V_+[[[*R_[0,:2],zs[0]-.35]],[[*R_[-1,:2],zs[-1]+.35]]]);T_=[]
        for a in range(n-1):
            for b in range(40):p,q=a*40+b,a*40+(b+1)%40;T_+=[[p,q,p+40],[q,q+40,p+40]]
        for b in range(40):T_+=[[n*40,(b+1)%40,b],[n*40+1,(n-1)*40+b,(n-1)*40+(b+1)%40]]
        tum.append((V_,np.array(T_)))
    V_=np.vstack([t[0] for t in tum]);T_=np.vstack([tum[0][1],tum[1][1]+len(tum[0][0])]);return V_,np.zeros((len(V_),2)),T_,norm(V_,T_)
ekle('babet',*ayakkabi())
fz=S[bb&(y<5)][:,2];zt=fz.min()+.66*np.ptp(fz);gz=((X[:,2]>zt)&(X[:,1]<7))|(X[:,1]<1.6);T=T[~gz[T].any(1)];ku=np.unique(T);ix=-np.ones(len(X),int);ix[ku]=range(len(ku));X,UV,N,T=X[ku],UV[ku],N[ku],ix[T]
ekle('ten',X,UV,T,N)
def vekil(f,ad):
    d=json.load(open(NP+f));r=np.array(d['ref_vIdxs']);w=np.array(d['weights']);o=np.array(d['offsets']);r=r.reshape(len(o),-1);w=w.reshape(len(o),-1)
    if r.shape[1]==1:r=np.repeat(r,3,1);w=np.repeat(w,3,1)*[1,0,0]
    X=(S[r]*w[:,:,None]).sum(1)+o*OLC;a=d['faces'];uv=np.array(d['uvs'][0]).reshape(-1,2);i=0;q=[]
    while i<len(a):
        t=a[i];i+=1;n=4 if t&1 else 3;v=a[i:i+n];i+=n
        if t&2:i+=1
        if t&4:i+=1
        if t&8:u=a[i:i+n];i+=n
        else:u=v
        if t&16:i+=1
        if t&32:i+=n
        if t&64:i+=1
        if t&128:i+=n
        q.append(list(zip(v,u)))
    vi,ui,T=indeks(q);X_=X[vi];N=norm(X_,T,vi);ekle(ad,X_,uv[ui],T,N)
vekil('proxies/hair/ponytail01/ponytail01.json','sac');vekil('proxies/eyebrows/eyebrow010/eyebrow010.json','kas');vekil('proxies/eyelashes/eyelashes02/eyelashes02.json','kirpik');vekil('proxies/eyes/HighPolyEyes/HighPolyEyes.json','goz')
def yaz(yol,parca):
    bas=[];gv=b''
    for ad,(X,uv,T,N,*ek) in parca.items():
        lo,hi=X.min(0),X.max(0);sp=(hi-lo).max()/65535;q=np.round((X-lo)/sp).astype('<u2');nn=np.round(N*127).astype('i1');h=dict(ad=ad,n=len(X),t=len(T),lo=[round(float(v),5) for v in lo],s=float(sp))
        def koy(k,b):
            nonlocal gv
            gv+=b'\0'*(-len(gv)%4);h[k]=len(gv);gv+=b
        koy('p',q.tobytes());koy('nr',nn.tobytes());koy('uv',uv.astype('<f4').tobytes());h['i32']=int(len(X)>65535);koy('ix',T.astype('<u4' if len(X)>65535 else '<u2').tobytes())
        if ek:koy('ao',np.round(np.clip(ek[0],0,1)*255).astype('u1').tobytes())
        bas.append(h)
    b=json.dumps(bas,separators=(',',':')).encode();b+=b' '*(-len(b)%4);open(yol,'wb').write(b'GYD1'+struct.pack('<I',len(b))+b+gv)
if __name__=='__main__':
    import os,cv2;os.makedirs('m',exist_ok=True);yaz('m/manken.gyd',parca);print({k:(len(v[0]),len(v[2])) for k,v in parca.items()},os.path.getsize('m/manken.gyd')/1e6)
    B=NP+'proxies/'
    # ten: esmer ton, dudak ve göz çevresi makyajı doku üzerinde
    sk=cv2.resize(cv2.imread(NP+'skins/young_caucasian_female/textures/young_lightskinned_female_diffuse.png')[:,:,:3],(2048,2048),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    def maske(ks_,esik,bl):
        m=np.zeros(len(P))
        for k in ks_:m=np.maximum(m,np.linalg.norm(body.T(k),axis=1))
        m/=m.max();im=np.zeros((2048,2048),np.float32)
        for q in fv:
            if min(m[c[0]] for c in q)>esik:cv2.fillConvexPoly(im,np.array([[vt[c[1]][0]*2048,(1-vt[c[1]][1])*2048] for c in q]).astype(np.int32),1.)
        return cv2.GaussianBlur(im,(0,0),bl)[:,:,None]
    dud=maske(['mouth/mouth-upperlip-volume-incr','mouth/mouth-lowerlip-volume-incr'],.16,5)
    ton=sk**np.array([1.38,1.2,1.06])*np.array([.80,.86,.93]);g=ton.mean(2,keepdims=True);dc=(.35+.9*g)*np.array([.40,.36,.72])
    ton=ton*(1-dud*.62)+dc*dud*.62
    lb=cv2.cvtColor(np.clip(ton,0,1).astype(np.float32),cv2.COLOR_BGR2LAB);md=np.median(lb[:,:,1]);bl=cv2.GaussianBlur(lb[:,:,1],(0,0),14);lb[:,:,1]-=np.maximum(0,bl-md-2)*.85*(1-dud[:,:,0]);L_=cv2.GaussianBlur(lb[:,:,0],(0,0),40);ton=cv2.cvtColor(lb,cv2.COLOR_LAB2BGR)
    cv2.imwrite('m/ten.jpg',np.clip(ton*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90])
    for a,b,s_ in(('hair/ponytail01/textures/ponytail01_diffuse','sac',1024),('eyebrows/eyebrow010/textures/eyebrow010','kas',512),('eyelashes/eyelashes02/textures/eyelashes02','kirpik',512),('eyes/HighPolyEyes/textures/brown_eye','goz',512)):
        im=cv2.imread(B+a+'.png',cv2.IMREAD_UNCHANGED);print(b,im.shape);cv2.imwrite('m/'+b+'.png',cv2.resize(im,(s_,s_),interpolation=cv2.INTER_AREA))
