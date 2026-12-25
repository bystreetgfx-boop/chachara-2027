const V=(x,y,z)=>new THREE.Vector3(x,y,z),{sin,cos,PI,abs,floor,min,max}=Math;
const cl=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,rnd=i=>{const x=sin(i*127.1+3.7)*43758.5;return x-floor(x)};
const pop=x=>{x=cl(x);return x===0?0:1+2.7*(x-1)**3+1.7*(x-1)**2};

const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,400);S.fog=new THREE.Fog('#e5173f',40,150);
const hemi=new THREE.HemisphereLight('#fff','#8f0726',2),sun=new THREE.DirectionalLight('#fff1c0',3);
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,far:70});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;sun.position.set(-14,24,16);S.add(hemi,sun);
const M=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.55,envMapIntensity:.5,...o}),B=(c)=>new THREE.MeshBasicMaterial({color:c,fog:false});
const box=new THREE.BoxGeometry(1,1,1),sph=new THREE.SphereGeometry(1,24,18);
const add=(p,g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,sh=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);if(sh)o.castShadow=o.receiveShadow=true;p.add(o);return o};
// cielo y paisaje
const sky=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color},b:{value:new THREE.Color}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.45,h)),1.);\n#include <colorspace_fragment>\n}'});
S.add(new THREE.Mesh(new THREE.SphereGeometry(200,24,16),sky));
const gM=M('#f0a58c'),ground=add(S,new THREE.CircleGeometry(75,48),gM,0,0,0);ground.rotation.x=-PI/2;ground.castShadow=false;
const lines=new THREE.GridHelper(150,30,'#d98872','#d98872');lines.position.y=.012;S.add(lines);
const sea=add(S,new THREE.PlaneGeometry(400,120),M('#3fb7d6'),0,.05,-98,1,1,1,0);sea.rotation.x=-PI/2;
const disc=add(S,new THREE.CircleGeometry(17,48),B('#ffd60a'),-16,16,-160,1,1,1,0);
const hill=new THREE.Group();S.add(hill);hill.position.set(44,0,-72);const hm=M('#a83a3a'),cm=M('#ffdca8');
add(hill,new THREE.ConeGeometry(26,20,9),hm,0,8,0,1,1,1,0);add(hill,new THREE.ConeGeometry(17,12,8),hm,-20,5,4,1,1,1,0);
add(hill,box,cm,0,17,0,13,5,7,0);add(hill,box,cm,-5,20,0,3,6,4,0);add(hill,box,cm,4,19.5,0,4,4,4,0);for(let i=0;i<7;i++)add(hill,box,cm,-6+i*2,20,3,1,1.3,1,0);
for(let i=0;i<12;i++){const h=5+rnd(i)*11;const b=add(S,box,M(['#ffe9cf','#ffc9a8','#fff'][i%3]),-62+i*4.1,h/2,-46-rnd(i+9)*6,3.7,h,5,0)}
const trunk=M('#7a3b2a'),leaf=M('#1c8f6a',{side:2}),lg=new THREE.ConeGeometry(.42,3.1,4);lg.translate(0,1.5,0);
const palm=(p,x,z,h)=>{const g=new THREE.Group();g.position.set(x,0,z);for(let i=0;i<4;i++)add(g,new THREE.CylinderGeometry(.2,.27,h/4+.05,7),trunk,sin(i*.5)*.35,h/8+i*h/4,0);for(let i=0;i<8;i++){const l=add(g,lg,leaf,.45,h,0,1,1,.25);l.rotation.set(0,i*PI/4,-1.95-(i%2)*.25,'YXZ')}p.add(g);return g};
[[-19,-14,7],[-25,-22,9],[18,-15,8],[25,-24,10],[-31,-10,8],[31,-8,7],[-12,-30,8],[12,-33,9]].forEach(a=>palm(S,...a));
// texturas
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const wrap=tex(256,256,(x,w,h)=>{x.fillStyle='#f6fbf7';x.fillRect(0,0,w,h);for(let i=-3;i<13;i++){const y=i*24,k=(rnd(i+20)-.5)*36;x.strokeStyle='#9db7bd';x.lineWidth=3.5;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(80,y+k,170,y-k,256,y);x.stroke();x.strokeStyle='#d3e3e4';x.lineWidth=6;x.beginPath();x.moveTo(0,y+6);x.bezierCurveTo(80,y+k+6,170,y-k+6,256,y+6);x.stroke()}});
const FONT='900 64px Rubik,system-ui,sans-serif';
const labelT=(s,bg,fg)=>{let W=0;const t=tex(8,8,()=>{}),c=t.image,x=c.getContext('2d');x.font=FONT;W=Math.ceil(x.measureText(s).width)+56;c.width=W;c.height=96;x.font=FONT;x.fillStyle=bg;x.beginPath();x.roundRect(0,0,W,96,[40,40,40,10]);x.fill();x.fillStyle=fg;x.textBaseline='middle';x.textAlign='center';x.fillText(s,W/2,52);t.needsUpdate=true;t.a=W/96;return t};
// momias
const wm=M('#fff',{map:wrap}),dark=B('#24040f'),eye=B('#ffd60a'),_=eye.color.multiplyScalar(1.7),bodyG=new THREE.CapsuleGeometry(.43,.55,6,16),limb=new THREE.CapsuleGeometry(.155,.5,4,10);limb.translate(0,-.3,0);
const capG=new THREE.SphereGeometry(.5,20,10,0,PI*2,0,PI/2),brimG=new THREE.CylinderGeometry(.36,.36,.06,20);
const tailG=new THREE.BoxGeometry(.13,.75,.03);tailG.translate(0,-.37,0);
const P=WHO.map(([n,c],i)=>{const g=new THREE.Group(),cc=M(c);S.add(g);
 const body=add(g,bodyG,wm,0,1.12,0);body.rotation.y=i;const head=new THREE.Group();head.position.y=1.72;g.add(head);
 add(head,sph,wm,0,.3,0,.46,.47,.45).rotation.y=i*2;add(head,sph,dark,0,.3,.2,.37,.14,.285,0);
 for(const s of[-1,1])add(head,sph,eye,s*.15,.31,.46,.07,.085,.04,0);
 add(head,capG,cc,0,.4,-.02,1,.95,1);add(head,brimG,cc,0,.43,i%4==1?-.45:.42);
 const L=(x,y)=>{const o=add(g,limb,wm,x,y,0);return o};
 const aL=L(-.52,1.45),aR=L(.52,1.45),lL=L(-.2,.68),lR=L(.2,.68);const tail=add(g,tailG,wm,.2,1.05,-.44);
 const t=labelT(n==='.'?'.':n,'#2a0410','#fff'),lab=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,fog:false}));lab.renderOrder=5;lab.position.y=2.95;lab.scale.set(.5*t.a,.5,1);g.add(lab);g.traverse(o=>o.userData.i=i);
 return{g,head,aL,aR,lL,lR,tail,lab,body}});
const pose=(p,x,y,z,ry=0,o={})=>{p.g.visible=true;p.g.position.set(x,y,z);p.g.rotation.set(o.rx||0,ry,o.rz||0);p.g.scale.setScalar(o.s??1);p.head.rotation.set(o.hx||0,o.hy||0,o.hz||0);p.aL.rotation.set(o.al??0,0,-(o.az??.25));p.aR.rotation.set(o.ar??0,0,o.az2??o.az??.25);p.lL.rotation.set(o.ll??0,0,0);p.lR.rotation.set(o.lr??0,0,0);p.tail.rotation.set(.3+sin(T*5+x)*.25,0,0);p.lab.visible=!!o.n};
const walk=(p,x,z,ry,t,o={})=>pose(p,x,abs(sin(t*7))*.09,z,ry,{ll:sin(t*7)*.7,lr:-sin(t*7)*.7,al:-1.35+sin(t*7)*.15,ar:-1.35-sin(t*7)*.15,hz:sin(t*7)*.08,...o});
const hype=(p,x,z,ry,t,i,o={})=>pose(p,x,(o.y||0)+abs(sin(t*4.7+i))*.28*(o.j??1),z,ry,{al:-2.7+sin(t*4.7+i)*.3,ar:-2.7-sin(t*4.7+i)*.3,hx:sin(t*4.7+i)*.12,...o});
// bocadillos 3D
const bub=(s,bg='#e2f4fb')=>{const t=labelT(s,bg,'#2a0410'),a=t.a,q=new THREE.Shape(),w=a/2,h=.5,r=.4;q.moveTo(-w,-h-.22);q.lineTo(-w,h-r);q.quadraticCurveTo(-w,h,-w+r,h);q.lineTo(w-r,h);q.quadraticCurveTo(w,h,w,h-r);q.lineTo(w,-h+r);q.quadraticCurveTo(w,-h,w-r,-h);q.lineTo(-w+.45,-h);
 const g=new THREE.Group(),e=add(g,new THREE.ExtrudeGeometry(q,{depth:.22,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2}),M(bg,{emissive:bg,emissiveIntensity:.12}));const tt=labelT(s,'#0000','#2a0410');const f=add(g,new THREE.PlaneGeometry(a,1),new THREE.MeshBasicMaterial({map:tt,transparent:true,fog:false}),0,-.02,.285,1,1,1,0);S.add(g);g.visible=false;return g};
const show=(b,x,y,z,s=1,rz=0)=>{b.visible=s>.01;b.position.set(x,y,z);b.scale.setScalar(max(.01,s));b.quaternion.copy(cam.quaternion);b.rotateZ(rz)};
const Q=[];const nb=(...a)=>{const b=bub(...a);Q.push(b);return b};
const bros=['bro','skate','q','bro','klk','tete','bro','justo','peña','bro','literal','flou','bro','skate'].map((s,i)=>nb(s,['#e2f4fb','#ffd60a','#fff'][i%3]));
const bAno=nb('Feliz año mi gente'),bVoy=nb('Me voy'),bHola=nb('Ya he vuelto','#ffd60a'),bNa=nb('Salimos en na','#ffd60a'),bTte=nb('tte'),bVrd=nb('vrd','#ffd60a'),bVrd2=nb('vrd, vrd','#ffd60a'),bOk=nb('okay','#ffd60a'),bRa=[0,1,2,3,4,5].map(i=>nb('jajaja')),bQ=nb('@Jorge GORDISIMO ?'),bJ=nb('Ostia, bueno','#ffd60a');
// 2027 en cubos
const F={2:['11110','00001','00001','01110','10000','10000','11111'],0:['01110','10001','10001','10001','10001','10001','01110'],7:['11111','00001','00010','00100','01000','01000','01000']},vox=[];
[2,0,2,7].forEach((d,k)=>F[d].forEach((r,y)=>[...r].forEach((c,x)=>c==='1'&&vox.push([k*6+x-11,6-y]))));
const D=new THREE.InstancedMesh(new RoundedBoxGeometry(.95,.95,1.4,2,.13),M('#fff',{roughness:.25}),vox.length);D.castShadow=true;D.frustumCulled=false;vox.forEach((v,i)=>D.setColorAt(i,new THREE.Color(v[0]<-5?'#ffd60a':v[0]<1?'#e2f4fb':v[0]<7?'#ffd60a':'#ff4d6d')));S.add(D);
const O=new THREE.Object3D(),digits=(t,z,y,s)=>{D.visible=true;vox.forEach((v,i)=>{const k=cl((t-rnd(i)*1.3)/.9),e=k<1?1-(1-k)**3:1,b=k>=1?abs(sin((t+v[0]*.08)*2.3))*.18:0;O.position.set(v[0]*s,(v[1]+.5)*s+y+(1-e)*22+b,z);O.rotation.set((1-e)*5,(1-e)*4,0);O.scale.setScalar(s);O.updateMatrix();D.setMatrixAt(i,O.matrix)});D.instanceMatrix.needsUpdate=true};
// fuegos y confeti
const NF=9,NP=70,fg=new THREE.BufferGeometry(),fp=new Float32Array(NF*NP*3),fc=new Float32Array(NF*NP*3);fg.setAttribute('position',new THREE.BufferAttribute(fp,3));fg.setAttribute('color',new THREE.BufferAttribute(fc,3));
const FW=new THREE.Points(fg,new THREE.PointsMaterial({size:.55,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));FW.frustumCulled=false;S.add(FW);const cols=['#ffd60a','#ff4d6d','#e2f4fb','#ff9f1c'].map(c=>new THREE.Color(c));
const fire=t=>{FW.visible=true;for(let f=0;f<NF;f++){const per=2.6,q=t-f*.31-.5,n=floor(q/per),u=q<0?-1:(q-n*per)/per,sd=f*31+n*7,X=(rnd(sd)-.5)*46,Yy=15+rnd(sd+1)*11,Z=-30-rnd(sd+2)*12,c=cols[(f+n+40)%4];for(let i=0;i<NP;i++){const j=(f*NP+i)*3,a=i*2.399,h=1-2*(i+.5)/NP,r=Math.sqrt(1-h*h),e=(1-(1-cl(u))**3)*7,k=u<0?0:(1-u)**1.4;fp[j]=X+cos(a)*r*e;fp[j+1]=Yy+h*e-u*u*4;fp[j+2]=Z+sin(a)*r*e;fc[j]=c.r*k;fc[j+1]=c.g*k;fc[j+2]=c.b*k}}fg.attributes.position.needsUpdate=fg.attributes.color.needsUpdate=true};
const NC=220,CF=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.3,.03),M('#fff',{emissive:'#fff',emissiveIntensity:.15}),NC);CF.frustumCulled=false;for(let i=0;i<NC;i++)CF.setColorAt(i,cols[i%4]);S.add(CF);
const conf=t=>{CF.visible=true;for(let i=0;i<NC;i++){const y=14-((t*(1.6+rnd(i))+rnd(i+5)*14)%14);O.position.set((rnd(i+1)-.5)*30+sin(t+i)*.5,y,(rnd(i+2)-.5)*20);O.rotation.set(t*3+i,t*2+i,0);O.scale.setScalar(1);O.updateMatrix();CF.setMatrixAt(i,O.matrix)}CF.instanceMatrix.needsUpdate=true};
// decorados
const sets={};const G=n=>{const g=new THREE.Group();S.add(g);return sets[n]=g};
const conc=M('#ffe3d3'),conc2=M('#ff8a73'),steel=M('#e2f4fb'),red=M('#e5173f'),ink=M('#2a0410'),yel=M('#ffd60a');
{const g=G('stage'),q=new THREE.Shape();q.moveTo(-5,0);q.lineTo(-2.4,1.3);q.lineTo(2.4,1.3);q.lineTo(5,0);const e=add(g,new THREE.ExtrudeGeometry(q,{depth:5,bevelEnabled:false}),conc,0,0,-2.5);add(g,box,red,0,1.31,2.45,4.8,.12,.16)}
const mega=new THREE.Group();S.add(mega);{const c=add(mega,new THREE.CylinderGeometry(.55,.12,1,20,1,true),M('#e5173f',{side:2}),0,0,.5);c.rotation.x=PI/2;add(mega,box,ink,0,-.2,.1,.1,.35,.12)}
let door;{const g=G('door');add(g,box,red,-1.45,2,0,.35,4,.6);add(g,box,red,1.45,2,0,.35,4,.6);add(g,box,red,0,4.15,0,3.9,.45,.8);door=new THREE.Group();door.position.set(-1.25,0,0);g.add(door);add(door,box,yel,1.23,1.95,0,2.44,3.85,.16);add(door,sph,ink,2.15,1.9,.16,.13);add(door,sph,ink,2.15,1.9,-.16,.13);
 const t=labelT('CHÁCHARA','#0000','#fff');add(g,new THREE.PlaneGeometry(t.a*.42,.42),new THREE.MeshBasicMaterial({map:t,transparent:true}),0,4.13,.42,1,1,1,0)}
let car,wheels=[],road;{const g=G('car');road=new THREE.Group();g.add(road);add(g,box,M('#5c1a2b'),0,.01,0,160,.04,9,0);for(let i=0;i<24;i++)add(road,box,yel,-60+i*5,.04,0,2.2,.02,.22,0);for(let i=0;i<8;i++)palm(road,-60+i*15,-7.5,6+rnd(i)*2);
 car=new THREE.Group();g.add(car);add(car,new RoundedBoxGeometry(6.4,1,2.9,3,.25),new THREE.MeshStandardMaterial({color:'#e5173f',roughness:.18,metalness:.25}),0,1,0);add(car,box,red,-2.75,1.65,0,.6,.5,2.7);add(car,box,ink,0,1.53,0,4.3,.1,2.4);const w=add(car,box,M('#e2f4fb',{transparent:true,opacity:.6}),1.95,2.05,0,.1,1,2.6);w.rotation.z=.35;for(const z of[-.95,.95])add(car,sph,eye,3.2,1.1,z,.12,.24,.24);add(car,box,steel,3.25,.65,0,.2,.2,2.9);
 for(const x of[-2.05,2.05])for(const z of[-1.45,1.45]){const w=new THREE.Group();w.position.set(x,.62,z);car.add(w);const c=add(w,new THREE.CylinderGeometry(.62,.62,.45,18),ink);c.rotation.x=PI/2;add(w,box,steel,0,0,0,.8,.18,.5);wheels.push(w)}}
let spots=[];{const g=G('ring');add(g,new THREE.CylinderGeometry(4.6,4.8,.35,40),ink,0,.17,0);const r=add(g,new THREE.TorusGeometry(4.65,.09,8,60),eye,0,.36,0,1,1,1,0);r.rotation.x=PI/2;for(const x of[-7.4,7.4]){add(g,box,ink,x,1.9,-3.5,2.1,3.8,1.6);for(const y of[1,2.6]){const c=add(g,new THREE.CylinderGeometry(.68,.68,.12,24),red,x,y,-2.66);c.rotation.x=PI/2;spots.push(c)}}}
const mics=[0,1].map(()=>{const m=new THREE.Group();S.add(m);add(m,new THREE.CylinderGeometry(.06,.05,.45,8),ink,0,-.2,0);add(m,sph,steel,0,.08,0,.13);return m});
const HR=3.1;{const g=G('pipe'),q=new THREE.Shape(),W=3+HR;q.moveTo(-W-3.4,0);q.lineTo(-W-3.4,HR);q.lineTo(-W,HR);for(let i=0;i<=16;i++){const a=PI/2*(1-i/16);q.lineTo(-3-HR*sin(a),.12+HR-HR*cos(a))}for(let i=0;i<=16;i++){const a=PI/2*i/16;q.lineTo(3+HR*sin(a),.12+HR-HR*cos(a))}q.lineTo(W+3.4,HR);q.lineTo(W+3.4,0);
 add(g,new THREE.ExtrudeGeometry(q,{depth:8,bevelEnabled:false}),conc,0,0,-5);for(const s of[-1,1]){const c=add(g,new THREE.CylinderGeometry(.1,.1,8,10),yel,s*W,HR+.12,-1);c.rotation.x=PI/2}}
const boards=[0,1,2].map(i=>{const b=new THREE.Group();S.add(b);add(b,box,[red,yel,M('#1d6ff2')][i],0,.17,0,1.7,.08,.5);for(const x of[-.55,.55])for(const z of[-.2,.2])add(b,sph,ink,x,.08,z,.09);return b});
const moon=add(S,sph,B('#e2f4fb'),17,25,-120,7,7,7,0);
let beard;{beard=new THREE.Group();S.add(beard);const m=M('#fff');for(let i=0;i<7;i++){const b=add(beard,new THREE.ConeGeometry(.17,1,8),m,(i-3)*.1,-.45,.03*(3-abs(i-3)));b.rotation.x=PI;b.scale.y=1.2-abs(i-3)*.2}}
const cal=[];{const g=G('cal');['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'].forEach((s,i)=>{const o=new THREE.Group();g.add(o);add(o,box,steel,0,0,0,1.5,1.5,.1);add(o,box,red,0,.6,.02,1.5,.4,.12);const t=labelT(s,'#0000','#2a0410');add(o,new THREE.PlaneGeometry(1.15,1.15/t.a),new THREE.MeshBasicMaterial({map:t,transparent:true}),0,-.15,.07,1,1,1,0);cal.push(o)})}
{const g=G('tiers');for(let i=0;i<5;i++)add(g,box,i%2?conc2:conc,0,(i+1)*.35-.35,-i*2.1,17,(i+1)*.7-.02,2.1);g.children[0].visible=false}
// tomas
const SK={noche:['#160109','#6d0b28','#ff9db0',1.3,1.9],dia:['#e5173f','#ffb45c','#fff3d0',2,3],tarde:['#a80d30','#ff6a3d','#ffd9a0',1.9,2.8]};
let T=0,asp=1,sel=-1,yaw=0,pitch=0;const look=V(0,0,0),wide=()=>asp<1?mix(1.75,1,cl((asp-.45)/.55)):mix(1.42,1,cl((asp-1)/.65));
const shot=(p,q,k)=>{const f=wide();look.set(...q);cam.position.set(q[0]+(p[0]-q[0])*f,q[1]+(p[1]-q[1])*f,q[2]+(p[2]-q[2])*f);if(k)cam.position.applyAxisAngle(V(0,1,0),k);cam.up.set(0,1,0);cam.lookAt(look)};
const mood=(n)=>{const m=SK[n];sky.uniforms.a.value.set(m[0]);sky.uniforms.b.value.set(m[1]);S.fog.color.set(m[1]);sun.color.set(m[2]);hemi.intensity=m[3];sun.intensity=m[4];disc.visible=n!='noche';moon.visible=n=='noche';gM.color.set(n=='noche'?'#a4475c':'#f0a58c')};
const slot=i=>{const n=asp<1?4:7,r=floor(i/n),c=i%n,cnt=min(n,19-r*n);return[(c-(cnt-1)/2)*(asp<1?2.15:2.35),r*.7,-r*2.1]};
const F_=[
t=>{mood('noche');shot([mix(-7,4,t/7.5),mix(3,4.6,t/7.5),mix(22,19,t/7.5)],[0,asp<1?4.4:5,-3]);digits(t,-6,asp<1?4.6:4,asp<1?.6:.75);fire(t);WHO.forEach((w,i)=>{const a=(i-9)*(asp<1?.62:1.05);if(i!=15)hype(P[i],a+(i>15?-.0:0),-1+rnd(i)*2.6-(i%2)*1.6,0,t,i)});hype(P[15],0,3.6,0,t,2,{n:1});show(bAno,.9,3.9,3.6,pop((t-2)*2)*(asp<1?.62:.75))},
t=>{mood('dia');sets.stage.visible=true;shot([mix(6,3,t/7.5),3.2,mix(12,14.5,t/7.5)],[0,3.3,0]);const p=P[0],y=1.3,b=abs(sin(t*4.7))*.1;pose(p,0,y+b,.6,sin(t*.9)*.35,{ar:-1.75,al:-1+sin(t*9)*.7,az:.5,az2:-.25,n:t<1.6});mega.visible=true;const r=sin(t*.9)*.35;mega.position.set(sin(r)*.75+cos(r)*.15,y+b+1.95,.6+cos(r)*.75);mega.rotation.set(-.12,r,0);
 bros.forEach((q,i)=>{const u=((t-.4-i*.27)%3.8)/3.8;if(t<.4+i*.27)return;const a=(i%2?1:-1)*(.35+rnd(i+3)*.9),v=u+.12;show(q,sin(a)*v*7.5+sin(r)*1.5,3.3+v*3.6-v*v*.8+sin(i*2)*1.1*v,2+cos(a)*v*3,pop(u*5)*(1-ss(.8,1,u))*.72,sin(i+t)*.15)});
 for(let i=1;i<9;i++){const s=i%2?-1:1,k=floor((i-1)/2);pose(P[i],s*(3.9+k*1.15),0,3.2-k*1.1,s*-.9+0,{al:-2.7,ar:-2.7,az:-.25,hz:sin(t*4+i)*.15,rx:-.08+sin(t*4.7+i)*.05})}},
t=>{mood('tarde');sets.door.visible=true;shot([mix(4,-3,t/8),2.7,mix(13,11.5,t/8)],[0,2.35,0]);const u=t%4,c=floor(t/4),out=ss(.2,1.7,u),back=ss(2.3,3.7,u);const z=mix(3,-3.4,out)+back*6.4,o=u<2.1?ss(.3,.75,u)-ss(1.4,1.62,u):ss(2.3,2.6,u)-ss(3.3,3.5,u);door.rotation.y=o*1.9;sets.door.position.x=u>1.6&&u<1.85?sin(u*90)*.06:0;walk(P[6],.15,z,u<2.1?PI:0,t,{n:1});if(u<1)show(bVoy,1.7,3.4,3,pop(u*4)*(1-ss(.8,1,u))*.7);if(u>2.9)show(bHola,asp<1?.8:1.9,3.6,3,pop((u-2.9)*4)*.7);
 [0,3,7,8].forEach((i,k)=>pose(P[i],(k<2?-1:1)*(2.9+(k%2)*1.2),0,1.6+(k%2)*.6,(k<2?1:-1)*.75,{al:o>.3?-2.5:-.2,ar:-.2,hy:0,hz:sin(t*3+k)*.12}))},
t=>{mood('dia');sets.car.visible=true;const e=t<1.8?0:t-1.8;road.position.x=-((e*13)%15);car.position.set(mix(-1.5,.3,ss(1.8,4,t)),abs(sin(t*17))*.05,0);car.rotation.z=(t<1.8?0:.05*(1-ss(1.8,3,t)))+sin(t*9)*.008;wheels.forEach(w=>w.rotation.z=-e*13/.62);shot([mix(9,3,t/8),mix(3.2,4.4,t/8),mix(9.5,13,t/8)],[.2,2,0]);
 [[6,1,.6],[2,1,-.6],[7,-.9,.6],[1,-.9,-.6]].forEach(([i,x,z],k)=>pose(P[i],car.position.x+x,car.position.y+1.05,z,PI/2-(k==0?.45:.1),{s:.92,al:k==0?-1.3:-2.8+sin(t*8+k)*.4,ar:k==0?-1.3:-2.7-sin(t*8+k)*.4,az:.15,ll:-1.5,lr:-1.5,hz:sin(t*4.7+k)*.14}));show(bNa,car.position.x+.6,4.7,.8,pop((t-.4)*3)*(1-ss(3.6,4,t))*.85);if(t>3)bRa.slice(0,3).forEach((b,i)=>{const u=((t-3+i*.6)%1.8)/1.8;show(b,-1-u*7,3.6+u*2+i*.3,-.5,pop(u*5)*(1-ss(.8,1,u))*.5)})},
t=>{mood('noche');sets.ring.visible=true;const bt=(t*1.5)%1,k=1+.16*(1-bt)**3;spots.forEach(s=>s.scale.set(k,1,k));shot([sin(t*.35-1.4)*13,mix(4.4,3.2,t/9),cos(t*.35-1.4)*13],[0,2,0]);const fr=floor(t/1.8)%2==0;
 const R1=(p,s,on,m,id)=>{pose(p,s*(on?1.45:1.95),.35+abs(sin(t*4.7))*(on?.13:.04),.2,-s*PI/2+0,{al:on?-1+sin(t*9.4)*.8:-.3,az:.35,ar:-2.25,az2:-.5,hx:on?.12:-.05,hz:sin(t*4.7)*.1,rx:on?.14:-.08,n:1});p.g.updateMatrixWorld();const v=V(.08,1.93,.62).applyMatrix4(p.g.matrixWorld);m.visible=true;m.position.copy(v);m.rotation.set(0,0,s*.5)};
 R1(P[1],-1,fr,mics[0]);R1(P[2],1,!fr,mics[1]);const u=(t%1.8);if(fr)show(bTte,-1.6,4.1,.3,pop(u*4)*.9);else{show(bVrd,1.4,4.1,.3,pop(u*4)*.8);if(t>5)show(bVrd2,2,5.1,.1,pop((u-.6)*4)*.7)}
 WHO.forEach((w,i)=>{if(i==1||i==2)return;const n=i>2?i-2:i,a=n/17*PI*2+.1;hype(P[i],sin(a)*6.2,cos(a)*6.2,a+PI,t,i%3)})},
t=>{mood('noche');fire(t*.6);sets.pipe.visible=true;shot([mix(-5,4,t/8)*(asp<1?1.4:1),5.6,asp<1?23:17.5],[0,3.2,-1]);[3,11,4].forEach((i,k)=>{const tt=t*1.75+k*2.1,A=3+HR*PI/2+1.9,d=A*sin(tt),s=Math.sign(d)||1,q=abs(d);let x,y,a;if(q<3){x=d;y=.12;a=0}else if(q<3+HR*PI/2){a=(q-3)/HR;x=s*(3+HR*sin(a));y=.12+HR-HR*cos(a)}else{a=PI/2;x=s*(3+HR);y=.12+HR+(q-3-HR*PI/2)}
 const air=q>3+HR*PI/2,z=1.4-k*2.2,dir=cos(tt)*s;const spin=air?PI*(dir>0?.5*(q-3-HR*PI/2)/1.9:1-.5*(q-3-HR*PI/2)/1.9):dir>0?0:PI;const b=boards[k];b.visible=true;const rz=s*a;b.position.set(x,y,z);b.rotation.set(0,0,rz);b.rotateY(spin);const p=P[i];pose(p,0,0,0,0,{al:-.3,ar:-.3,az:1.3+sin(t*6)*.15,ll:-.35,lr:.35,n:1});p.g.position.set(x-sin(rz)*.2,y+cos(rz)*.2,z);p.g.rotation.set(0,0,rz);p.g.rotateY(spin+PI/2*.7);
 p.lab.visible=q<4.5;if(k==1)show(bOk,x*.8+1.3,min(y+3.8,7),z,pop((t-4)*3)*(1-ss(6.3,6.7,t))*.8);if(k==0)bRa.forEach((r,j)=>{const T2=tt-.22-j*.15,dd=A*sin(T2);show(r,cl(dd,-6,6)*.9,3.9+j*.28+sin(j)*.3,z-.3,t>.6+j*.12&&t<4?.45:0)})});
 [0,1,2,6,7,8,9,10].forEach((i,j)=>hype(P[i],(j<4?-1:1)*(7.9+(j%2)*.8),-3.8+(j%4)*1.7,j<4?.9:-.9,t,j,{y:HR}))},
t=>{mood('tarde');sets.cal.visible=true;shot([mix(3,-1,t/8.5),2.8,mix(13,10.5,t/8.5)],[0,2.7,0]);const y=.55+sin(t*1.8)*.18,up=ss(6,6.4,t);pose(P[13],0,y,0,0,{ll:-1.5,lr:-1.5,al:mix(-.9,-2.9,up),ar:-.9,az:.55,n:t<6,hx:up?0:.14});P[13].lL.rotation.z=.6;P[13].lR.rotation.z=-.6;beard.visible=true;beard.position.set(0,y+1.82,.4);beard.scale.set(1,.15+ss(.5,5.5,t)*1.05,1);
 const m=ss(2.2,5.7,t)*11,cs=pop((t-1.9)*3)*(1-ss(5.8,6.1,t));cal.forEach((o,i)=>{const a=(i-m)*.55,r=4.2;o.visible=abs(a)<1.7;o.position.set(sin(a)*r,2.6,-r*.75-1+cos(a)*.6);o.rotation.set(0,a*.4,sin(t*2+i)*.05);o.scale.setScalar(max(.001,cs)*(1.1+.55*max(0,1-abs(i-m))))});
 cal.forEach(o=>o.position.y=5.3);show(bQ,sin(t*1.4)*.25,.15+4-.1,1.2,t<5.9?pop((t-.6)*3)*(asp<1?.42:.55)*(1-ss(1.9,2.2,t)):0);show(bJ,0,4.1,1.2,pop((t-6.1)*3)*.85)},
t=>{mood('dia');const nar=asp<1;sets.tiers.visible=true;sets.tiers.children.forEach((o,i)=>{o.visible=i>0&&i<(nar?5:3);o.scale.x=nar?9.6:17});digits(t+1,nar?-11.5:-7.6,nar?4.8:3.2,nar?.44:.62);conf(t);const k=ss(0,3,t);const W=nar?[0,4.6,17.5]:[0,4.4,17];cam.position.set(0,0,0);shot([W[0],W[1]+(1-k)*5+pitch*6,W[2]+(1-k)*7],[0,nar?1.9:1.8,nar?-3:-2],yaw+(1-k)*.7+sin(t*.25)*.06);
 WHO.forEach((w,i)=>{const[x,y,z]=slot(i),s=sel==i;hype(P[i],x,z,0,t,i,{y,n:1,j:s?3:.5});if(s){P[i].g.rotation.y=t*3;P[i].g.scale.setScalar(1.25)}P[i].lab.scale.y=nar?.44:.4;P[i].lab.scale.x=P[i].lab.scale.y*P[i].lab.material.map.a;P[i].lab.position.y=s?2.9:2.75;if(!s){P[i].aL.rotation.x=i%3?-.4:-2.7;P[i].aR.rotation.x=i%2?-2.7:-.4}})}];
