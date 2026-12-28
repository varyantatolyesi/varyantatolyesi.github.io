// Kumaş dökümü: XPBD. girdi: gövde kareleri + kalıp ağı, çıktı: konumlar
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef float F;
#define H 0.6f
enum{NX=180,NY=270,NZ=100};
static const F OX=-54,OY=-1,OZ=-28;
#define ID(i,j,k) (((i)*NY+(j))*NZ+(k))
static F cl(F x,F a,F b){return x<a?a:x>b?b:x;}
static F ptri(const F*p,const F*a,const F*b,const F*c){ // nokta-üçgen uzaklığı kare
 F ab[3],ac[3],ap[3];for(int i=0;i<3;i++){ab[i]=b[i]-a[i];ac[i]=c[i]-a[i];ap[i]=p[i]-a[i];}
#define D(u,v) (u[0]*v[0]+u[1]*v[1]+u[2]*v[2])
 F d1=D(ab,ap),d2=D(ac,ap),s,t;F bp[3],cp[3];for(int i=0;i<3;i++){bp[i]=p[i]-b[i];cp[i]=p[i]-c[i];}
 F d3=D(ab,bp),d4=D(ac,bp),d5=D(ab,cp),d6=D(ac,cp);
 if(d1<=0&&d2<=0){s=0;t=0;}else if(d3>=0&&d4<=d3){s=1;t=0;}else if(d6>=0&&d5<=d6){s=0;t=1;}
 else{F vc=d1*d4-d3*d2,vb=d5*d2-d1*d6,va=d3*d6-d5*d4;
  if(vc<=0&&d1>=0&&d3<=0){s=d1/(d1-d3);t=0;}else if(vb<=0&&d2>=0&&d6<=0){s=0;t=d2/(d2-d6);}
  else if(va<=0&&d4-d3>=0&&d5-d6>=0){t=(d4-d3)/((d4-d3)+(d5-d6));s=1-t;}
  else{F q=1/(va+vb+vc);s=vb*q;t=vc*q;}}
 F r=0;for(int i=0;i<3;i++){F e=ap[i]-s*ab[i]-t*ac[i];r+=e*e;}return r;}
static void sdf(const F*v,const int*f,int nf,F*g){
 int n=NX*NY*NZ;for(int i=0;i<n;i++)g[i]=1e9;unsigned char*par=calloc(n,1);const F B=3.f;
 for(int t=0;t<nf;t++){const F*a=v+3*f[3*t],*b=v+3*f[3*t+1],*c=v+3*f[3*t+2];int lo[3],hi[3];F o[3]={OX,OY,OZ};int N[3]={NX,NY,NZ};
  for(int d=0;d<3;d++){F m=fminf(a[d],fminf(b[d],c[d])),M=fmaxf(a[d],fmaxf(b[d],c[d]));lo[d]=(int)fmaxf(0,floorf((m-B-o[d])/H));hi[d]=(int)fminf(N[d]-1,ceilf((M+B-o[d])/H));}
  for(int i=lo[0];i<=hi[0];i++)for(int j=lo[1];j<=hi[1];j++)for(int k=lo[2];k<=hi[2];k++){F p[3]={OX+i*H,OY+j*H,OZ+k*H};F r=ptri(p,a,b,c);int q=ID(i,j,k);if(r<g[q])g[q]=r;}
  double ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1],A=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(fabs(A)<1e-12)continue;
  for(int i=lo[0];i<=hi[0];i++)for(int j=lo[1];j<=hi[1];j++){double x=OX+i*H+1.234e-4,y=OY+j*H+2.71e-4;double u=((bx-x)*(cy-y)-(cx-x)*(by-y))/A,w=((cx-x)*(ay-y)-(ax-x)*(cy-y))/A,z=1-u-w;if(u<0||w<0||z<0)continue;
   double Z=u*a[2]+w*b[2]+z*c[2];int k=(int)ceil((Z-OZ)/H);if(k<0)k=0;if(k<NZ)par[ID(i,j,k)]^=1;}}
 for(int i=0;i<NX;i++)for(int j=0;j<NY;j++){int s=0;for(int k=0;k<NZ;k++){int q=ID(i,j,k);s^=par[q];F d=g[q]>1e8?1e3:sqrtf(g[q]);g[q]=d;par[q]=s;}}
 for(int p=0;p<2;p++){
  for(int i=1;i<NX-1;i++)for(int j=1;j<NY-1;j++)for(int k=1;k<NZ-1;k++){int q=ID(i,j,k);F m=fminf(g[q-1],fminf(g[q-NZ],g[q-NY*NZ]))+H;if(m<g[q])g[q]=m;}
  for(int i=NX-2;i>0;i--)for(int j=NY-2;j>0;j--)for(int k=NZ-2;k>0;k--){int q=ID(i,j,k);F m=fminf(g[q+1],fminf(g[q+NZ],g[q+NY*NZ]))+H;if(m<g[q])g[q]=m;}}
 for(int i=0;i<n;i++)if(par[i])g[i]=-g[i];free(par);}
static inline F samp(const F*g,const F*p,F*nr){F x=cl((p[0]-OX)/H,0,NX-1.01f),y=cl((p[1]-OY)/H,0,NY-1.01f),z=cl((p[2]-OZ)/H,0,NZ-1.01f);int i=x,j=y,k=z;x-=i;y-=j;z-=k;const F*q=g+ID(i,j,k);
 F a=q[0],b=q[1],c=q[NZ],d=q[NZ+1],e=q[NY*NZ],f=q[NY*NZ+1],h=q[NY*NZ+NZ],m=q[NY*NZ+NZ+1];
 F a0=a+(b-a)*z,c0=c+(d-c)*z,e0=e+(f-e)*z,h0=h+(m-h)*z,l=a0+(c0-a0)*y,r=e0+(h0-e0)*y;
 if(nr){nr[0]=r-l;nr[1]=(c0-a0)*(1-x)+(h0-e0)*x;nr[2]=((b-a)*(1-y)+(d-c)*y)*(1-x)+((f-e)*(1-y)+(m-h)*y)*x;}
 return l+(r-l)*x;}
typedef struct{int a,b;F l,c;}Ed;typedef struct{int v[4];F k[4],c;}Be;
int main(int ac,char**av){ // sim girdi çıktı süre
 FILE*f=fopen(av[1],"rb");int h[8];fread(h,4,8,f);int nb=h[0],nbf=h[1],nfr=h[2],n=h[3],ne=h[4],nh=h[5],kol=h[6];
 F par[8];fread(par,4,8,f);F kal=par[0],grow=par[1],sett=par[2],rs=par[3],mu=par[4];
 F*bv=malloc(12L*nb*nfr);fread(bv,12,(long)nb*nfr,f);int*bf=malloc(12*nbf);fread(bf,12,nbf,f);
 F*x=malloc(12*n),*p=malloc(12*n),*v=calloc(n,12),*w=malloc(4*n),*hold=malloc(4*n),*uv=malloc(8*n);int*pan=malloc(4*n);
 fread(x,12,n,f);fread(w,4,n,f);fread(hold,4,n,f);fread(uv,8,n,f);fread(pan,4,n,f);
 Ed*E=malloc(sizeof(Ed)*ne);fread(E,sizeof(Ed),ne,f);Be*Bn=malloc(sizeof(Be)*nh);fread(Bn,sizeof(Be),nh,f);fclose(f);
 F**G=malloc(nfr*sizeof(F*));for(int i=0;i<nfr;i++){G[i]=malloc(4L*NX*NY*NZ);sdf(bv+3L*nb*i,bf,nbf,G[i]);}
 fprintf(stderr,"%d nokta %d kenar %d kıvrım\n",n,ne,nh);
 F*y0=malloc(4*n);for(int i=0;i<n;i++)y0[i]=x[3*i+1];
 int sub=getenv("SUB")?atoi(getenv("SUB")):110;F es=getenv("ES")?atof(getenv("ES")):.3f;int sc_=getenv("NOSELF")==0;F dt=1.f/60/sub;F tarm=nfr>1?1.6f:0;F T=grow+tarm+sett;int NS=(int)(T/dt);
 int HN=1<<17;int*head=malloc(4*HN),*nxt=malloc(4*n);int cap=n*24;int*pr=malloc(8L*cap);int np=0;
 for(int s=0;s<NS;s++){F t=s*dt;F gr=t<grow?t/grow:1;F off=kal-(1-gr)*1.6f;F fr=t<grow?0:(t-grow)/fmaxf(tarm,1e-6f);if(tarm==0)fr=0;fr=cl(fr,0,1)*(nfr-1);fr=(nfr-1)*(0.5f-0.5f*cosf(3.14159f*fr/fmaxf(1,nfr-1)));int g0=(int)fr;if(g0>nfr-2)g0=nfr>1?nfr-2:0;F gf=nfr>1?fr-g0:0;
  F gy=-981*(t<grow?0.02f:t<grow+.3f?(t-grow)/.3f:1),dm=t<grow*.6f?60:t<grow?20:t<grow+tarm?3:t>T-1.0f?4:.8f;dm=expf(-dm*dt);
  for(int i=0;i<3*n;i++){p[i]=x[i];}
  for(int i=0;i<n;i++){if(w[i]==0)continue;v[3*i+1]+=gy*dt;for(int d=0;d<3;d++){v[3*i+d]*=dm;v[3*i+d]=cl(v[3*i+d],-300,300);x[3*i+d]+=v[3*i+d]*dt;}}
  F i2=1/(dt*dt);
  for(int q0=0;q0<ne;q0++){int q=s&1?ne-1-q0:q0;Ed*e=E+q;F*a=x+3*e->a,*b=x+3*e->b;F dx=a[0]-b[0],dy=a[1]-b[1],dz=a[2]-b[2],l=sqrtf(dx*dx+dy*dy+dz*dz)+1e-9f,W=w[e->a]+w[e->b];F C=l-e->l;F al=es*e->c*(C<0?3:1)*i2;F lam=-C/(W+al)/l;F A=lam*w[e->a],B=lam*w[e->b];a[0]+=A*dx;a[1]+=A*dy;a[2]+=A*dz;b[0]-=B*dx;b[1]-=B*dy;b[2]-=B*dz;}
  for(int q=0;q<nh;q++){Be*b=Bn+q;F W=b->c*i2;for(int k=0;k<4;k++)W+=w[b->v[k]]*b->k[k]*b->k[k];W=1/W;for(int d=0;d<3;d++){F C=0;for(int k=0;k<4;k++)C+=b->k[k]*x[3*b->v[k]+d];C*=-W;for(int k=0;k<4;k++)x[3*b->v[k]+d]+=C*w[b->v[k]]*b->k[k];}}
  if(sc_&&s%30==0){memset(head,-1,4*HN);F c=rs*1.5f;
#define HS(a,b,d) (((a)*73856093u^(b)*19349663u^(d)*83492791u)&(HN-1))
   for(int i=0;i<n;i++){int a=floorf(x[3*i]/c),b=floorf(x[3*i+1]/c),d=floorf(x[3*i+2]/c);unsigned q=HS(a,b,d);nxt[i]=head[q];head[q]=i;}np=0;
   for(int i=0;i<n;i++){int a=floorf(x[3*i]/c),b=floorf(x[3*i+1]/c),d=floorf(x[3*i+2]/c);for(int A=a-1;A<=a+1;A++)for(int B=b-1;B<=b+1;B++)for(int D_=d-1;D_<=d+1;D_++)for(int j=head[HS(A,B,D_)];j>=0;j=nxt[j]){if(j<=i)continue;F dx=x[3*i]-x[3*j],dy=x[3*i+1]-x[3*j+1],dz=x[3*i+2]-x[3*j+2];if(dx*dx+dy*dy+dz*dz>c*c)continue;if(pan[i]==pan[j]||pan[i]<0||pan[j]<0){F U=uv[2*i]-uv[2*j],V=uv[2*i+1]-uv[2*j+1];if(pan[i]==pan[j]&&U*U+V*V<rs*rs*5)continue;}
      if(np<cap){pr[2*np]=i;pr[2*np+1]=j;np++;}}}
   // dikiş komşularını ele: ortak komşusu olanlar için dinlenme uzaklığı yaklaşık, kenar listesiyle süz
  }
  for(int q=0;q<np;q++){int i=pr[2*q],j=pr[2*q+1];F*a=x+3*i,*b=x+3*j;F dx=a[0]-b[0],dy=a[1]-b[1],dz=a[2]-b[2],l2=dx*dx+dy*dy+dz*dz;F r=(pan[i]<0||pan[j]<0)?rs*.55f:rs;if(l2>=r*r||l2<1e-8f)continue;F l=sqrtf(l2),W=w[i]+w[j];if(W==0)continue;F m=(r-l)/l/W*.6f;F A=m*w[i],B=m*w[j];a[0]+=A*dx;a[1]+=A*dy;a[2]+=A*dz;b[0]-=B*dx;b[1]-=B*dy;b[2]-=B*dz;
   F rv[3];for(int d=0;d<3;d++)rv[d]=((a[d]-p[3*i+d])-(b[d]-p[3*j+d]))*.15f/W;for(int d=0;d<3;d++){a[d]-=rv[d]*w[i];b[d]+=rv[d]*w[j];}}
  for(int i=0;i<n;i++){if(w[i]==0)continue;F*a=x+3*i,nr[3],n2[3];if(a[1]>163||a[1]<0)continue;F d=samp(G[g0],a,nr);if(gf>0){F d2=samp(G[g0+1],a,n2);d+=(d2-d)*gf;for(int k=0;k<3;k++)nr[k]+=(n2[k]-nr[k])*gf;}
   if(d<off){F l=1/(sqrtf(D(nr,nr))+1e-9f);for(int k=0;k<3;k++)nr[k]*=l;F pn=off-d;if(pn>.12f&&t>grow)pn=.12f;for(int k=0;k<3;k++)a[k]+=nr[k]*pn;
     F mv[3];for(int k=0;k<3;k++)mv[k]=a[k]-p[3*i+k];F q=D(mv,nr);F tl=0;for(int k=0;k<3;k++){mv[k]-=q*nr[k];tl+=mv[k]*mv[k];}tl=sqrtf(tl)+1e-9f;F lim=(t<grow+tarm?mu*.2f:mu)*pn*1.0f;F sc=tl<lim?1:lim/tl;for(int k=0;k<3;k++)a[k]-=mv[k]*sc;}
   if(hold[i]>0){a[1]+=(y0[i]-a[1])*hold[i]*gr*24.f/sub;}}
  for(int i=0;i<3*n;i++)v[i]=(x[i]-p[i])/dt;
  if(s%(NS/8)==0){double e=0,ma=0,e2=0;for(int q=0;q<ne;q++){F*a=x+3*E[q].a,*b=x+3*E[q].b;F l=sqrtf((a[0]-b[0])*(a[0]-b[0])+(a[1]-b[1])*(a[1]-b[1])+(a[2]-b[2])*(a[2]-b[2]))/E[q].l-1;e+=fabs(l);e2+=l;if(fabs(l)>ma)ma=fabs(l);}double sp=0;for(int i=0;i<3*n;i++)sp+=v[i]*v[i];fprintf(stderr,"t=%.2f esneme %.4f (yön %.4f) en çok %.2f hız %.1f çift %d\n",t,e/ne,e2/ne,ma,sqrt(sp/n),np);}
 }
 f=fopen(av[2],"wb");fwrite(x,12,n,f);fclose(f);return 0;}
