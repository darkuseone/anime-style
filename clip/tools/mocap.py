# BVH (CMU / cgspeed, первый кадр = T-поза) -> motion.bin/json для VRM: локальные кватернионы 20 костей, 24 к/с
import numpy as np,sys,os,json,glob,re
src,out=sys.argv[1:3]
MAP=[('hips','Hips',-1),('spine','LowerBack',0),('chest','Spine',1),('upperChest','Spine1',2),('neck','Neck',3),('head','Head',4),
('leftShoulder','LeftShoulder',3),('rightShoulder','RightShoulder',3),('leftUpperArm','LeftArm',6),('rightUpperArm','RightArm',7),('leftLowerArm','LeftForeArm',8),('rightLowerArm','RightForeArm',9),('leftHand','LeftHand',10),('rightHand','RightHand',11),
('leftUpperLeg','LeftUpLeg',0),('rightUpperLeg','RightUpLeg',0),('leftLowerLeg','LeftLeg',14),('rightLowerLeg','RightLeg',15),('leftFoot','LeftFoot',16),('rightFoot','RightFoot',17)]
def qm(a,b):
    x1,y1,z1,w1=np.moveaxis(a,-1,0);x2,y2,z2,w2=np.moveaxis(b,-1,0)
    return np.stack([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2],-1)
inv=lambda q:q*np.array([-1,-1,-1,1.])
def ax(a,d):
    q=np.zeros(a.shape+(4,));q[...,'XYZ'.index(d)]=np.sin(a/2);q[...,3]=np.cos(a/2);return q
def rot(q,v):return qm(qm(q,np.concatenate([np.broadcast_to(v,q.shape[:-1]+(3,)),np.zeros(q.shape[:-1]+(1,))],-1)),inv(q))[...,:3]
def bvh(p):
    J=[];st=[];c=0;L=open(p).read().split('\n');i=0
    while not L[i].startswith('MOTION'):
        w=L[i].split()
        if w and w[0] in('ROOT','JOINT'):J.append(dict(n=w[1],p=st[-1] if st else -1,o=None,c=None));cur=len(J)-1
        elif w and w[0]=='End':cur=None
        elif w and w[0]=='{':st.append(cur)
        elif w and w[0]=='}':st.pop()
        elif w and w[0]=='OFFSET' and st[-1] is not None:J[st[-1]]['o']=np.array(list(map(float,w[1:4])))
        elif w and w[0]=='CHANNELS':J[st[-1]]['c']=(c,w[2:]);c+=int(w[1])
        i+=1
    n=int(L[i+1].split()[1]);D=np.array([list(map(float,l.split())) for l in L[i+3:i+3+n]])
    return J,D
meta={};buf=[];off=0
for f in sorted(glob.glob(src+'/**/*.bvh',recursive=True)):
    J,D=bvh(f);idx=np.concatenate([[0],np.arange(1,len(D),5)])[:24*20+1];D=D[idx]
    G=[];P=[]
    for j in J:
        c,ch=j['c'];q=None;pos=np.broadcast_to(j['o'],(len(D),3))
        for k,h in enumerate(ch):
            if 'position' in h:
                if k==0:pos=D[:,c:c+3]+0
            else:
                r=ax(np.radians(D[:,c+k]),h[0]);q=r if q is None else qm(q,r)
        if j['p']<0:G.append(q);P.append(pos)
        else:G.append(qm(G[j['p']],q));P.append(P[j['p']]+rot(G[j['p']],j['o']))
    N={j['n']:i for i,j in enumerate(J)}
    W=[qm(G[N[b]],inv(G[N[b]][:1])) for _,b,_ in MAP]
    Q=np.stack([W[i] if p<0 else qm(inv(W[p]),W[i]) for i,(_,_,p) in enumerate(MAP)],1)[1:]
    for t in range(1,len(Q)):Q[t]*=np.where((Q[t]*Q[t-1]).sum(-1,keepdims=True)<0,-1,1)
    hp=P[N['Hips']];foot=min(P[N['LeftToeBase']][0,1],P[N['RightToeBase']][0,1]);h=hp[0,1]-foot
    fl=np.percentile(np.minimum(P[N['LeftToeBase']][1:,1],P[N['RightToeBase']][1:,1]),4)
    R=np.stack([(hp[1:,0]-hp[1,0])/h,(hp[1:,1]-fl)/h,(hp[1:,2]-hp[1,2])/h],-1)
    a=np.concatenate([np.round(Q.reshape(len(Q),-1)*32000),np.round(R*4000)],1).clip(-32767,32767).astype('<i2')
    meta[os.path.basename(f)[:-4]]=[off,len(a)];off+=len(a);buf.append(a)
np.concatenate(buf).tofile(out+'/motion.bin');json.dump({'bones':[m[0] for m in MAP],'stride':83,'clips':meta},open(out+'/motion.json','w'))
print(len(meta),off,off*166/1e6,'MB')
