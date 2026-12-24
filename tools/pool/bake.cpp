// Directional irradiance field. Build: g++ -O3 -march=native -fopenmp tools/pool/bake.cpp -o /tmp/bake
#include <cmath>
#include <cstdio>
#include <algorithm>
#include <vector>
#include <cstdlib>
using namespace std;
struct V {
 float x,y,z;
 float operator[](int i) const {return i==0?x:i==1?y:z;}
 V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return{x-a.x,y-a.y,z-a.z};}
 V operator*(V a)const{return{x*a.x,y*a.y,z*a.z};}
 V operator*(float a)const{return{x*a,y*a,z*a};}
 float dot(V a)const{return x*a.x+y*a.y+z*a.z;}
 V cross(V a)const{return{y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 V unit()const{return *this*(1/sqrtf(dot(*this)+1e-24f));}
};
V lo(V a,V b){return{min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V hi(V a,V b){return{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct Tri {V a,b,c,rho;V center()const{return a+(b+c)*.33333f;}};
struct Node {V low,high;int left,right,i,j;};
vector<Tri> scene;
vector<Node> tree;
int build(int i,int j){
 int k=tree.size();tree.emplace_back();
 V l={100,100,100},h=l*-1;
 for(int t=i;t<j;t++){auto &q=scene[t];for(auto p:{q.a,q.a+q.b,q.a+q.c})l=lo(l,p),h=hi(h,p);}
 tree[k]={l,h,0,0,i,j};
 if(j-i>6){
 V d=h-l;int ax=d.x>d.y?0:1;if(d.z>d[ax])ax=2;
 int m=(i+j)/2;
 nth_element(scene.begin()+i,scene.begin()+m,scene.begin()+j,[ax](const Tri& a,const Tri& b){return a.center()[ax]<b.center()[ax];});
 int a=build(i,m),b=build(m,j);tree[k].left=a;tree[k].right=b;
 }
 return k;
}
int trace(V o,V dir,float &t,bool shadow=false){
 V inv={1.f/dir.x,1.f/dir.y,1.f/dir.z};
 int s[64]={0},n=1,hit=-1;
 while(n){
 auto &node=tree[s[--n]];
 V a=(node.low-o)*inv,b=(node.high-o)*inv,L=lo(a,b),H=hi(a,b);
 if(max(max(L.x,L.y),max(L.z,0.f))>min(min(H.x,H.y),min(H.z,t)))continue;
 if(node.left){s[n++]=node.right;s[n++]=node.left;continue;}
 for(int i=node.i;i<node.j;i++){
 auto &q=scene[i];V p=dir.cross(q.c),w=o-q.a;float f=q.b.dot(p);
 if(fabsf(f)<1e-9)continue;
 float u=w.dot(p)/f;if(u<0||u>1)continue;
 V r=w.cross(q.b);float v=dir.dot(r)/f;if(v<0||v+u>1)continue;
 float z=q.c.dot(r)/f;if(z>.002&&z<t){hit=i;t=z;if(shadow)return hit;}
 }
 }
 return hit;
}
thread_local unsigned seed;
float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return seed*2.3283064e-10f;}
V sphere(float a,float h){float r=sqrtf(max(0.f,1-h*h));return{cosf(a)*r,h,sinf(a)*r};}
V sun=V{-1,.51,-.55}.unit();
V walk(V p,V d){
 V sum={},power={1,1,1};
 for(int depth=0;depth<3;depth++){
 float t=55;int j=trace(p,d,t);
 if(j<0)return sum+power*(d.y<-.15f?V{.26,.25,.17}:V{.67,.86,1.15});
 Tri &q=scene[j];V n=q.b.cross(q.c).unit();if(n.dot(d)>0)n=n*-1;
 p=p+d*t+n*.004;power=power*q.rho;
 t=56;float nd=n.dot(sun);
 if(nd>0&&trace(p,sun,t,true)<0)sum=sum+power*V{9.4,6.3,3.44}*nd;
 d=(n+sphere(rnd()*6.283185f,2*rnd()-1)).unit();
 }
 return sum;
}
int main(int argc,char **argv){
 auto file=fopen("/tmp/hall.bin","rb");if(!file)return 1;
 Tri q;while(fread(&q,sizeof(q),1,file)){q.b=q.b-q.a;q.c=q.c-q.a;scene.push_back(q);}
 build(0,scene.size());
 constexpr int W=23,H=16,D=40,N=W*H*D;
 vector<unsigned char> data(N*6*4);
 int rays=argc>1?atoi(argv[1]):256;
 #pragma omp parallel for schedule(dynamic,8)
 for(int i=0;i<N;i++){
 int x=i%W,y=i/W%H,z=i/(W*H);
 V p={(x-11)*.78f,y*.8f-2.f,(z-19.5f)*.8f};
 float floor=(fabsf(p.x)>5.45||fabsf(p.z)>12.4)?0.f:-1.7f+clamp(p.z,-5.f,5.f)*.11f;
 p.y=clamp(p.y,floor+.12f,9.95f-.038f*p.x*p.x);
 seed=i*1847+11;float phase=rnd()*6.28f;V E[6]={};
 for(int j=0;j<rays;j++){
 V d=sphere(phase+j*2.399963f,(j+.5f)*2/rays-1),L=walk(p,d);
 for(int k=0;k<3;k++){int face=2*k+(d[k]<0);E[face]=E[face]+L*fabsf(d[k]);}
 }
 for(int k=0;k<6;k++)for(int ch=0;ch<3;ch++)data[4*(k*N+i)+ch]=min(255.f,127.5f*sqrtf(E[k][ch]*4/rays));
 }
 auto f=fopen("pool/assets/irradiance.bin","wb");fwrite(data.data(),1,data.size(),f);fclose(f);
}
