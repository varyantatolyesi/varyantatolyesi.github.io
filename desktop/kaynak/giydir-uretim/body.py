import numpy as np,re
D='/home/claude/mk/mh/makehuman/data/'
V=[];F=[];g='';J={}
for l in open(D+'3dobjs/base.obj'):
    a=l.split()
    if not a:continue
    if a[0]=='v':V.append([float(x) for x in a[1:4]])
    elif a[0]=='g':g=a[1]
    elif a[0]=='f':
        q=[int(x.split('/')[0])-1 for x in a[1:]]
        if g=='body':F.append(q)
        elif g.startswith('joint-'):J.setdefault(g[6:],set()).update(q)
V=np.array(V)
def T(p):
    d=np.zeros_like(V)
    for l in open(D+'targets/'+p+'.target'):
        a=l.split()
        if len(a)==4 and a[0][0]!='#':d[int(a[0])]=[float(x) for x in a[1:]]
    return d
b=V.copy()
b+=T('macrodetails/caucasian-female-young')
A,Bk='macrodetails/','universal-female-young-'
b+=.45*T(A+Bk+'averagemuscle-averageweight')+.25*T(A+Bk+'averagemuscle-minweight')+.3*T(A+Bk+'minmuscle-averageweight')
b+=1.0*T(A+'proportions/female-young-averagemuscle-averageweight-idealproportions')
b+=.35*T(A+'height/female-young-averagemuscle-averageweight-maxheight')
b+=.55*T('breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness')*.8
for k,x in {'measure/measure-shoulder-dist-decr':.35,'torso/torso-vshape-decr':.45,'torso/torso-muscle-dorsi-decr':.6,'neck/neck-scale-horiz-decr':.45,'neck/neck-scale-depth-decr':.3,'neck/neck-scale-vert-incr':.25,
 'buttocks/buttocks-volume-incr':.15,'head/head-oval':.55,'head/head-scale-horiz-decr':.12,'head/head-age-decr':.12,'chin/chin-width-decr':.55,'chin/chin-triangle':.35,'chin/chin-height-decr':.25,'chin/chin-prominent-decr':.2,'chin/chin-jaw-drop-decr':.3,
 'nose/nose-scale-horiz-decr':.45,'nose/nose-point-width-decr':.4,'nose/nose-hump-decr':.4,'nose/nose-volume-decr':.35,'nose/nose-scale-vert-decr':.2,'nose/nose-point-up':.25,'nose/nose-width2-decr':.35,
 'mouth/mouth-upperlip-volume-incr':.55,'mouth/mouth-lowerlip-volume-incr':.5,'mouth/mouth-angles-up':.55,'mouth/mouth-cupidsbow-incr':.35,'mouth/mouth-trans-up':.1,'eyebrows/eyebrows-trans-up':.45,'eyebrows/eyebrows-angle-down':.35,'eyebrows/eyebrows-trans-backward':.4}.items():b+=x*T(k)
for s_ in'lr':
    for k,x in {'cheek/%s-cheek-bones-incr':.45,'cheek/%s-cheek-inner-decr':.25,'eyes/%s-eye-scale-incr':.4,'eyes/%s-eye-height2-incr':.2,'eyes/%s-eye-corner2-up':.35,'eyes/%s-eye-bag-decr':.5,
     'armslegs/%s-upperarm-fat-decr':.5,'armslegs/%s-upperarm-shoulder-muscle-decr':.7,'armslegs/%s-lowerarm-fat-decr':.35,'armslegs/%s-hand-scale-decr':.35,'armslegs/%s-hand-fingers-distance-decr':.9,'armslegs/%s-hand-fingers-diameter-decr':.4,'armslegs/%s-foot-scale-decr':.35,'armslegs/%s-upperleg-fat-decr':.55,'armslegs/%s-lowerleg-fat-decr':.45}.items():b+=x*T(k%s_)
used=sorted({i for f in F for i in f})
tri=np.array([t for f in F for t in ([f[0],f[1],f[2]],[f[0],f[2],f[3]])])
def girth(P,y,xmax=1e9,x0=None):
    # y düzlemi kesiti, dış bükey çevre (mezura gibi)
    from scipy.spatial import ConvexHull
    pts=[]
    for k in range(3):
        a=P[tri[:,k]];c=P[tri[:,(k+1)%3]];s=(a[:,1]-y)*(c[:,1]-y)<0
        t=((y-a[s,1])/(c[s,1]-a[s,1]))[:,None];pts.append((a[s]+t*(c[s]-a[s]))[:,[0,2]])
    p=np.vstack(pts)
    p=p[np.abs(p[:,0])<xmax] if x0 is None else p[(p[:,0]>x0)&(p[:,0]<xmax)]
    h=ConvexHull(p);return h.area,p
def jp(P,n):return P[sorted(J[n])].mean(0)
def norm(P):
    u=P[used];s=174/(u[:,1].max()-u[:,1].min());return (P-[0,u[:,1].min(),0])*s
if __name__=='__main__':
    P=norm(b)
    for y in range(80,150,3):
        w=girth(P,y,24);print(y,round(w[0],1),np.round(np.ptp(w[1],axis=0),1))
    for n in('l-shoulder','l-elbow','l-hand','l-upper-leg','l-knee','l-ankle','pelvis','neck','head','l-clavicle'):print(n,np.round(jp(P,n),1))
