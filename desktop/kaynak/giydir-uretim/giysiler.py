# 38 beden standart ölçülü kalıplar (cm). Desen kalıba birebir basılır: uv = kalıp cm'si.
from dikim import *
A0=24
def tur(p,s,a):
    g=1 if s=='l' else -1;return R.from_euler('z',g*a,degrees=True).apply(p-K[s+'_shoulder'])+K[s+'_shoulder']
def dilim(r0,r1,fi):
    a=fi/4;t=np.linspace(-a,a,80);al=np.stack([r1*np.sin(t),-r1*np.cos(t)],1);us=np.stack([r0*np.sin(t),-r0*np.cos(t)],1)[::-1]
    return dict(etek=al,yanS=ln(al[-1],us[0]),bel=us,yanR=ln(us[-1],al[0]))
def oyuntu(kol,uc,ic):return bez(kol,(kol[0]-ic-1.2,kol[1]+.4),(uc[0]-ic*.55,uc[1]-(uc[1]-kol[1])*.55),uc)
def beden(etek,hps,cy,uc,kol,ic,on):
    e=np.array(etek,float);sag=np.vstack([e,[kol]]);ks_=oyuntu(kol,uc,ic)
    # 'etek' alt kenarı, yan dikiş ayrı kenar
    yk=np.vstack([bez(hps,(hps[0]-.4,cy+(hps[1]-cy)*.25),(hps[0]*.6,cy),(0,cy)),bez((0,cy),(-hps[0]*.6,cy),(-hps[0]+.4,cy+(hps[1]-cy)*.25),(-hps[0],hps[1]))[1:]])
    return dict(yanS=sag,kolS=ks_,omS=ln(uc,hps),yaka=yk,omR=ln((-hps[0],hps[1]),(-uc[0],uc[1])),kolR=(ks_*[-1,1])[::-1],yanR=(sag*[-1,1])[::-1])
def bant(ad_on,L,h,n=24):return dict(alt=ln([-L/2,0],[L/2,0]),sag=ln([L/2,0],[L/2,h]),ust=ln([L/2,h],[-L/2,h]),sol=ln([-L/2,h],[-L/2,0]))
def halka(on,y0,ek=.6,hiz=1.):
    def f(v,):
        L=np.abs(v[:,0]).max();u=v[:,0]/L;th=(np.pi/2 if on else -np.pi/2)-u*np.pi/2;y=y0+v[:,1]*hiz;a,b,c=ks(y);return np.stack([(a+ek)*np.cos(th),y,c+(b+ek)*np.sin(th)],1)
    return f
def elbise():
    g=Giysi('elbise');Y0=113.;bel=18.6;T=147
    onk=beden([[bel,0]],(9.6,41.6),31.5,(16.6,38.6),(23.8,19.5),5.6,True);ark=beden([[bel,0]],(9.6,38.2),35.2,(16.6,35.2),(22.4,17.8),5,False)
    for k,ln_ in((onk,1),(ark,0)):k['etek']=ln([-bel,0],[bel,0])
    onk={**{'etek':onk.pop('etek')},**onk};ark={**{'etek':ark.pop('etek')},**ark}
    yr=lambda kx,ky:lambda y:np.interp(y,[0,ky],[bel,kx])
    g.parca('on',onk,govde(True,yr(23.8,19.5),lambda y:Y0+y*(T-Y0)/41.6));g.parca('arka',ark,govde(False,yr(22.4,17.8),lambda y:Y0+y*(T-Y0)/38.2))
    fi=2.2;r0=2*bel*2*1.12/fi;L=62
    for n,o in(('eon',True),('earka',False)):g.parca(n,dilim(r0,r0+L,fi),koni(o,r0,fi,Y0),uvk=(0,r0))
    for a,b in(('on','arka'),('eon','earka')):g.dik(a,'yanS',b,'yanR');g.dik(a,'yanR',b,'yanS')
    g.dik('on','omS','arka','omR');g.dik('on','omR','arka','omS');g.dik('on','etek','eon','bel');g.dik('arka','etek','earka','bel')
    g.olcu=dict(boy=41.6+L,gogus=2*(23.8+22.4),bel=4*bel,etek=fi*(r0+L));g.kur();return g.coz(2.6,kol=(SON,A0),hold={('eon','bel'):.002,('earka','bel'):.002},egil=.055)
def etek():
    g=Giysi('etek');W=72.;Yb=112.;h=4.;fi=2.75;r0=W/fi*1.03;L=66
    for n,o in(('kon',True),('karka',False)):g.parca(n,bant(0,W/2,h),halka(o,Yb),sert=1.4)
    for n,o in(('eon',True),('earka',False)):g.parca(n,dilim(r0,r0+L,fi),koni(o,r0,fi,Yb),uvk=(0,r0))
    for a,b in(('eon','earka'),):g.dik(a,'yanS',b,'yanR');g.dik(a,'yanR',b,'yanS')
    g.dik('kon','sag','karka','sol');g.dik('kon','sol','karka','sag');g.dik('kon','alt','eon','bel');g.dik('karka','alt','earka','bel')
    g.olcu=dict(boy=L+h,bel=W,etek=fi*(r0+L));g.kur();return g.coz(2.6,kol=(SON,A0),hold={('kon','ust'):.01,('karka','ust'):.01},egil=.055)
from scipy.interpolate import PchipInterpolator
def yum(y,a,b):return PchipInterpolator(a,b)(np.clip(y,a[0],a[-1]))
def paca(on,inx,dis,ag,yag,ybel,ybelb,merkez):
    # pantolon paçası: s=+1 sol bacak (x>0). kalıp x: ön orta 0, yan +
    def f(sg):
        def h(v):
            x,y=v[:,0]*sg,v[:,1];X=np.zeros((len(v),3));z1=1 if on else -1
            a,b,c=ks(np.maximum(yag+y,62));u=np.clip(x/dis(y),-.6,1);th=u*np.pi/2;U=np.stack([(a+1)*np.sin(th),yag+y,c+z1*(b+1)*np.cos(th)],1)
            ek_=x<0;U[ek_,0]=0;U[ek_,2]=c[ek_]+z1*(b[ek_]+1)*np.sqrt(np.clip(1-(x[ek_]/ag)**2,0,1))
            m=np.array([merkez(q) for q in yag+y]);i,d=inx(y),dis(y);t=np.clip((x-i)/(d-i),0,1);ph=np.pi*(1-t);cev=(d-i)*2/2/np.pi*.93;rr=np.maximum(cev,3);A=np.stack([m[:,0]+rr*np.cos(ph),yag+y,m[:,1]+z1*rr*np.sin(ph)],1)
            k=np.clip((y+7)/8,0,1)[:,None];k=k*k*(3-2*k);X=U*k+A*(1-k);X[:,0]*=sg;return X
        return h
    return f
def merk(y):
    s=[K['l_ankle'],K['l_knee'],K['l_upper_leg']];return np.array([np.interp(y,[q[1] for q in s],[q[0] for q in s]),np.interp(y,[q[1] for q in s],[q[2] for q in s])+.8])
def alt(ad,ic,hon,har,cx,W=69.6,ek=0):
    g=Giysi(ad);h=4.;yb=112.;rise=26.;yag=yb-rise*.985;w=W/4
    bo=(hon/2,har/2)
    def on():
        d=lambda y:yum(y,[-ic,-ic*.45 if ic>30 else -ic*.5,0,8,17,rise],[cx+bo[0],cx+bo[0]+(1.2 if ic<30 else .6),23.9,23.9,22.4,w+.6]);i=lambda y:np.interp(y,[-ic,-5,0,.01],[cx-bo[0],-3.6,-4.6,0])
        ys=np.linspace(-ic,0,24)
        k=dict(etek=ln([cx-bo[0],-ic],[cx+bo[0],-ic]),yan=np.array([[d(y),y] for y in np.linspace(-ic,rise,60)]),bel=ln([w+.6,rise],[.6,rise]),orta=np.vstack([[[.6,rise]],bez((0,9.5),(0,3.2),(-1.8,.4),(-4.6,0))]),ic=np.array([[np.interp(y,[-ic,-ic*.4,-4,0],[cx-bo[0],(cx-bo[0]-3.4)/2-.3,-4.0,-4.6]),y] for y in ys[::-1]]))
        return k,d,lambda y:np.interp(y,[-ic,-ic*.4,-4,0],[cx-bo[0],(cx-bo[0]-3.4)/2-.3,-4.0,-4.6]),4.8
    def ar():
        d=lambda y:yum(y,[-ic,-ic*.45 if ic>30 else -ic*.5,0,8,17,rise],[cx+bo[1],cx+bo[1]+(1.2 if ic<30 else .6),24.9,25.2,24.4,w+3.2]);bi=cx-bo[1]
        k=dict(etek=ln([cx-bo[1],-ic],[cx+bo[1],-ic]),yan=np.array([[d(y),y] for y in np.linspace(-ic,rise,60)]),bel=ln([w+3.2,rise],[3.2,rise+2.6]),orta=np.vstack([[[3.2,rise+2.6]],bez((.6,11),(-.3,3.6),(-4,-.2),(-10.4,-.6))]),ic=np.array([[np.interp(y,[-ic,-ic*.4,-5,-.6],[bi,(bi-7)/2-.8,-9.0,-10.4]),y] for y in np.linspace(-.6,-ic,24)]))
        return k,d,lambda y:np.interp(y,[-ic,-ic*.4,-5,-.6],[bi,(bi-7)/2-.8,-9.0,-10.4]),10.8
    for n,F,o in(('on',on,True),('arka',ar,False)):
        k,d,i,ag=F();yer=paca(o,i,d,ag,yag,yb,yb,merk)
        # sol bacak ön: u=+x ; sağ ön: ayna. arka: dıştan bakınca yön ters
        for s,sg in(('S',1),('R',-1)):
            u=sg if o else -sg;kk=k if u>0 else ayna(k)
            g.parca(n+s,kk,(lambda y_,u_:lambda v:y_(v*[u_,1]))(yer(1) if sg>0 else (lambda v,q=yer(1):q(v)*[-1,1,1]),u))
    for s in'SR':
        g.dik('on'+s,'yan','arka'+s,'yan');g.dik('on'+s,'ic','arka'+s,'ic')
    g.dik('onS','orta','onR','orta');g.dik('arkaS','orta','arkaR','orta')
    # kemer dört parça: her biri kendi paçasına
    for n,o in(('on',True),('arka',False)):
        for s,sg in(('S',1),('R',-1)):
            u=sg if o else -sg
            def yer(v,o=o,sg=sg,u=u):
                t=v[:,0]*u/w;th=(np.pi/2 if o else -np.pi/2)-(t*np.pi/2)*(sg if o else -sg);y=yb+v[:,1];a,b,c=ks(y);return np.stack([(a+.6)*np.cos(th),y,c+(b+.6)*np.sin(th)],1)
            x0,x1=(0,w) if u>0 else(-w,0);g.parca('k'+n+s,dict(alt=ln([x0,0],[x1,0]),sag=ln([x1,0],[x1,h]),ust=ln([x1,h],[x0,h]),sol=ln([x0,h],[x0,0])),yer,sert=1.4,uvk=(0,rise))
            g.dik('k'+n+s,'alt',n+s,'bel')
    di=lambda s,o:('sag' if (s=='S')==o else 'sol');mi=lambda s,o:('sol' if (s=='S')==o else 'sag')
    for s in'SR':g.dik('kon'+s,di(s,True),'karka'+s,di(s,False))
    g.dik('konS',mi('S',True),'konR',mi('R',True));g.dik('karkaS',mi('S',False),'karkaR',mi('R',False))
    g.olcu=dict(boy=ic+rise+h,icboy=ic,bel=W,basen=2*(23.9+25.2),paca=hon+har);g.kur()
    return g.coz(2.6,kol=(SON,A0),hold={('k'+n+s,'ust'):.01 for n in('on','arka') for s in'SR'})
def sort():return alt('sort',13.,27.5,31.5,9.)
def pantolon():return alt('pantolon',77.,21.5,24.5,9.2)
def kolekle(g,lo,la,cap,LK,hw,cw,mh,sis=1.03,ush=40,onS='onS',onR='onR',sm=7):
    hb=17.3
    # kol: kapak uzunluğu kol evine eşitlenir
    def kapak(h):
        r=bez((h,0),(h*.62,1.2),(h*.52,cap),(0,cap));return r
    for _ in range(40):hb+=((lo+la)/2*sis-boy(kapak(hb)))*.35
    r=kapak(hb)
    for s in'lr':
        o,e,w=[tur(K[s+q],s,A0) for q in('_shoulder','_elbow','_hand')];ax=np.array([o,e,w]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(ax,axis=0),axis=1))];g_=1 if s=='l' else -1
        def yer(v,ax=ax,d=d,g_=g_,y0=cap-3.,yar=None):
            m=y0-v[:,1];P=np.stack([np.interp(m,d,ax[:,i]) for i in range(3)],1);dr=(ax[1]-ax[0])/np.linalg.norm(ax[1]-ax[0]);P=P+np.minimum(m,0)[:,None]*dr+np.maximum(m-d[-1],0)[:,None]*(ax[2]-ax[1])/np.linalg.norm(ax[2]-ax[1])
            t=np.where((m>d[1])[:,None],(ax[2]-ax[1])/np.linalg.norm(ax[2]-ax[1]),dr);e1=np.cross(t,[0,0,1.]);e1*=np.sign(e1[:,1:2]+1e-9);e1/=np.linalg.norm(e1,axis=1)[:,None];e2=np.cross(e1,t);e2*=np.sign(e2[:,2:3])
            yr_=np.interp(v[:,1],[-LK-mh,-LK,0,cap],[cw,hw,hb,hb]);th=v[:,0]/yr_*np.pi;rr=yr_/np.pi
            return P+rr[:,None]*(np.cos(th)[:,None]*e1-g_*np.sin(th)[:,None]*e2)
        # sol kolda u<0 öne bakar
        sag=ln((hw,-LK),(hb,0));kk=dict(agiz=ln((-hw,-LK),(hw,-LK)),icS=sag,capS=r,capR=(r*[-1,1])[::-1],icR=(sag*[-1,1])[::-1])
        g.parca('kol'+s,kk,yer,uvk=(0,ush));g.dik('kol'+s,'icS','kol'+s,'icR')
        g.parca('man'+s,dict(alt=ln((-cw,-LK-mh),(cw,-LK-mh)),icS=ln((cw,-LK-mh),(cw,-LK)),ust=ln((cw,-LK),(-cw,-LK)),icR=ln((-cw,-LK),(-cw,-LK-mh))),yer,sert=sm,uvk=(0,ush));g.dik('man'+s,'icS','man'+s,'icR');g.dik('man'+s,'ust','kol'+s,'agiz')
        if s=='l':g.dik('koll','capR',onS,'kolS');g.dik('koll','capS','arka','kolR')
        else:g.dik('kolr','capS',onR,'kolR');g.dik('kolr','capR','arka','kolS')
def uzun():
    g=Giysi('uzun');Y0=113.;bel=20.5;T=147
    onk=beden([[bel,0]],(9.2,42.4),18,(18.2,39.2),(25,18.5),4.2,True);ark=beden([[bel,0]],(9.2,38.6),35.6,(18.2,35.6),(24,17.),3.6,False)
    onk['yaka']=np.vstack([bez((9.2,42.4),(6.6,31),(0,18)),bez((0,18),(-6.6,31),(-9.2,42.4))[1:]])
    onk={'etek':ln([-bel,0],[bel,0]),**onk};ark={'etek':ln([-bel,0],[bel,0]),**ark}
    yr=lambda kx,ky:lambda y:np.interp(y,[0,ky],[bel,kx])
    g.parca('on',onk,govde(True,yr(25,18.5),lambda y:Y0+y*(T-Y0)/42.4));g.parca('arka',ark,govde(False,yr(24,17.),lambda y:Y0+y*(T-Y0)/38.6))
    W=72.;h=6.
    for n,o in(('kon',True),('karka',False)):g.parca(n,bant(0,W/2,h),halka(o,Y0-h),sert=4,uvk=(0,-h))
    fi=1.75;r0=W*1.75/fi;L=95.
    for n,o in(('eon',True),('earka',False)):g.parca(n,dilim(r0,r0+L,fi),koni(o,r0,fi,Y0-h),uvk=(0,r0-h),h=1.45)
    for a,b in(('on','arka'),('eon','earka')):g.dik(a,'yanS',b,'yanR');g.dik(a,'yanR',b,'yanS')
    g.dik('kon','sag','karka','sol');g.dik('kon','sol','karka','sag')
    g.dik('on','omS','arka','omR');g.dik('on','omR','arka','omS')
    for a,k,e in(('on','kon','eon'),('arka','karka','earka')):g.dik(a,'etek',k,'ust');g.dik(k,'alt',e,'bel')
    kolekle(g,boy(onk['kolS']),boy(ark['kolS']),15.,36.,25.,12.,4.,sis=1.28,onS='on',onR='on',sm=3)
    g.olcu=dict(boy=42.4+h+L,gogus=98,bel=W,kol=55,etek=fi*(r0+L));g.kur();return g.coz(3.,kol=(SON,A0),hold={('kon','ust'):.01,('karka','ust'):.01},egil=.035,rho=.011)
def gomlek():
    g=Giysi('gomlek');T=147.6;L=70.;Y0u=77.6
    k1=beden([[23.6,5.5],[25,8],[24,28]],(7.4,L),62.2,(19.2,L-4.6),(25.4,L-24.5),4.6,True);k2=beden([[23.6,5.5],[25,8],[24,28]],(7.4,L+.4),L-1.6,(19.2,L-4.0),(25.2,L-24.5),3.6,False)
    al=bez((-23.6,5.5),(-17,2.2),(-9,0),(0,0));al=np.vstack([al,(al*[-1,1])[::-1][1:]])
    yr=lambda y:np.interp(y,[0,5.5,8,28,L-24.5],[25,25,25,24,25.4]);ym=lambda y:T-(L-y)*1.0
    # ön iki parça: sol ve sağ, önde patla birleşir
    def yari(k,s):
        cy=62.2
        if s=='S':
            y=k['yaka'];y=y[y[:,0]>=-1e-6];return dict(etek=al[al[:,0]>=-1e-6],yanS=k['yanS'],kolS=k['kolS'],omS=k['omS'],yaka=y,pat=ln((0,cy),(0,0)))
        y=k['yaka'];y=y[y[:,0]<=1e-6];return dict(etek=al[al[:,0]<=1e-6],pat=ln((0,0),(0,cy)),yaka=y,omR=k['omR'],kolR=k['kolR'],yanR=k['yanR'])
    for s in'SR':g.parca('on'+s,yari(k1,s),govde(True,yr,ym,1.6))
    g.parca('arka',dict(etek=al,**k2),govde(False,yr,ym,1.6))
    g.dik('onS','pat','onR','pat')
    g.dik('onS','yanS','arka','yanR');g.dik('onR','yanR','arka','yanS');g.dik('onS','omS','arka','omR');g.dik('onR','omR','arka','omS')
    lo=boy(k1['kolS']);la=boy(k2['kolS'])
    kolekle(g,lo,la,13.,41.,12.6,11.5,6.)
    cap,LK=13.,41.
    # yaka ayağı ve yaka
    yf=k1['yaka'];yf=boy(yf[yf[:,0]>=-1e-6]);yb=boy(k2['yaka']);Lk=2*yf+yb;h1=2.7;h2=6.6
    def boyun(v,dis):
        u=v[:,0]/(Lk/2);th=-np.pi/2-u*np.pi;return th
    fr=lambda u:np.interp(np.abs(u),[0,yb/Lk,1],[T-.6,T,T-7.4])
    def ayakyer(v):
        u=v[:,0]/(Lk/2);th=-np.pi/2-u*np.pi*.97;y=fr(u)+v[:,1]*.9;q=np.interp(np.abs(u),[0,yb/Lk,1],[6.6,7.4,7.0]);return np.stack([q*np.cos(th)*1.05,y,.6+q*1.0*np.sin(th)+np.interp(np.abs(u),[0,.4,1],[0,.4,2.0])],1)
    a1=np.array([[x,.9*(x/(Lk/2))**2] for x in np.linspace(-Lk/2,Lk/2,161)]);yb2=yb/2
    al1,al2,al3=[np.array([[x,.9*(x/(Lk/2))**2] for x in np.linspace(p,q,40)]) for p,q in((-Lk/2,-yb2),(-yb2,yb2),(yb2,Lk/2))]
    g.parca('ayak',dict(altS=al1,altA=al2,altR=al3,sag=ln(a1[-1],a1[-1]+[0,h1]),ust=(a1+[0,h1])[::-1],sol=ln(a1[0]+[0,h1],a1[0])),ayakyer,sert=10,uvk=(0,T-Y0u))
    g.dik('ayak','altS','onS','yaka');g.dik('ayak','altA','arka','yaka');g.dik('ayak','altR','onR','yaka')
    def yakayer(v):
        w=v.copy();t=v[:,1];b=ayakyer(np.stack([v[:,0],np.full(len(v),h1)],1));u=v[:,0]/(Lk/2);th=-np.pi/2-u*np.pi*.97;d=np.stack([np.cos(th),0*th,np.sin(th)],1);t=t-0
        return b+d*(.9+t*.42)[:,None]*np.minimum(1,t/1.2)[:,None]+np.array([0,1,0])*(np.where(t<1,t*.3,.3-(t-1)*.86))[:,None]
    # devrik yaka: kumaşın dış yüzü görünsün diye uv ters yönde yerleşir (kalıp yukarı büyür, 3B'de aşağı iner)
    yk=dict(alt=ln((-Lk/2,0),(Lk/2,0)),sag=ln((Lk/2,0),(Lk/2+2.2,h2+1.2)),ust=bez((Lk/2+2.2,h2+1.2),(Lk/4,h2-.3),(-Lk/4,h2-.3),(-Lk/2-2.2,h2+1.2)),sol=ln((-Lk/2-2.2,h2+1.2),(-Lk/2,0)))
    g.parca('yaka',yk,yakayer,sert=22,uvk=(0,T-Y0u+h1+7),ters=True);g.dik('yaka','alt','ayak','ust')
    g.olcu=dict(boy=L,gogus=2*(25.4+25.2),omuz=38.4,kol=cap+LK+6,yaka=Lk,manset=23);g.kur();return g.coz(2.6,kol=(SON,A0),egil=.08)
if __name__=='__main__':
    g=globals()[sys.argv[1]]();print(g.ad,{k:round(float(v),1) for k,v in g.olcu.items()},g.n)
