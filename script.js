const R=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,100),B=new THREE.Group();S.add(B);
S.add(new THREE.HemisphereLight(0xfff4f8,0x3a2550,.8));
const sun=new THREE.DirectionalLight(0xffffff,.45);sun.position.set(3,5,4);S.add(sun);
const mat=(col,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.65,side:THREE.DoubleSide},o));
const themes=[['#b58cf0','#f3a9d8','#fff3fb','#d9c3f5'],['#6f9cf5','#a9d4ff','#ffffff','#bcd3f7'],['#ff9f80','#ffcf9e','#fff5e8','#f7c9b4'],['#c8102e','#f2708f','#fff0f2','#efb1bd']];
const M=themes[0].map(x=>mat(x,{vertexColors:true,emissive:x,emissiveIntensity:.08}));
const green=mat('#3f7a52'),yellow=mat('#ffd25a'),white=mat('#ffffff',{emissive:'#555555'}),ribbon=mat('#fff0f6',{roughness:.35});
function petal(w,l,cup,curl,point){
 const g=new THREE.PlaneGeometry(2,1,12,12),p=g.attributes.position,col=[];
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i)+.5;
  const hw=w*(point?Math.sin(Math.PI*(.04+.96*v))*.9+.02:Math.sqrt(Math.max(0,1-Math.pow(v*1.25-.62,2)*2))*(.25+.75*Math.min(1,v*2.2)));
  p.setXYZ(i,u*hw,v*l*(1-.12*u*u*v),-cup*u*u*hw+l*(.18*Math.sin(v*2.6)+curl*v*v*v*v));
  const s=.55+.45*Math.min(1,v*1.3);col.push(s,s,s);
 }
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;
}
const geo={rose:petal(.34,.6,.6,.2),peony:petal(.3,.62,.45,.05),daisy:petal(.09,.62,.3,0,true),leaf:petal(.24,1,.4,.15,true)};
const ball=new THREE.SphereGeometry(1,14,10),petals=[],heads=[];
function add(par,g,m,x=0,y=0,z=0,s=1){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.setScalar(s);par.add(o);return o}
function flower(kind,m,h){
 const n={rose:22,peony:30,daisy:18}[kind];
 for(let i=0;i<n;i++){
  const t=i/(n-1),p=new THREE.Group();h.add(p);
  p.rotation.y=kind=='daisy'?i*Math.PI*2/n:i*2.39996;
  const size=kind=='daisy'?.9:.42+.58*t;
  const o=add(p,geo[kind],m,0,kind=='daisy'?0:-t*.06,.02+t*.1,size);
  const tilt=kind=='daisy'?1.38+(i%2)*.1:kind=='rose'?.08+1.15*t*t:.2+1.1*t;
  petals.push({o,tilt,d:h.userData.d+.35+(1-t)*.5});
 }
 if(kind=='daisy'){add(h,ball,yellow,0,.06,0,.17).scale.y=.1}
 else add(h,ball,m.clone?M[0]:m,0,.1,0,.07).visible=false;
}
const V=(x,y,z)=>new THREE.Vector3(x,y,z),base=V(0,-1.35,0),up=V(0,1,0),stems=[];
function dir(pol,a){return V(Math.sin(pol)*Math.sin(a),Math.cos(pol),Math.sin(pol)*Math.cos(a))}
function place(kind,m,pol,a,d){
 const n=dir(pol,a),h=new THREE.Group();h.position.copy(n).multiplyScalar(1.5);h.position.y+=.1;
 h.quaternion.setFromUnitVectors(up,n);h.userData={d};B.add(h);flower(kind,M[m],h);heads.push(h);
 const v=h.position.clone().sub(base),s=add(B,new THREE.CylinderGeometry(.035,.035,v.length(),6),green);
 s.position.copy(base).addScaledVector(v,.5);s.quaternion.setFromUnitVectors(up,v.normalize());stems.push(s);
}
place('rose',0,0,0,.2);
for(let i=0;i<6;i++)place(i%2?'peony':'rose',i%2?1:(i%4?2:0),.64,i*1.047,.5+i*.1);
for(let i=0;i<10;i++)place(['rose','daisy','rose','peony','daisy'][i%5],[1,2,0,3,2][i%5],1.14,i*.628+.3,1.1+i*.08);
for(let k=0;k<22;k++){
 const n=dir(k<6?.33:k<14?.9:1.35,k*(k<6?1.05:k<14?.8:.79)+.6),g=new THREE.Group();
 g.position.copy(n).multiplyScalar(1.72);g.position.y+=.1;g.userData={d:1.8+k*.04};
 for(let j=0;j<9;j++)add(g,ball,white,Math.sin(j*2.4)*.03*j,Math.cos(j*1.7)*.11,Math.cos(j*2.4)*.03*j,.033);
 B.add(g);heads.push(g);
}
for(let i=0;i<14;i++){
 const g=new THREE.Group();g.position.set(0,-.15,0);g.rotation.y=i*.449;g.userData={d:.8+i*.05};
 add(g,geo.leaf,green,0,0,.3,1.9).rotation.x=1.05+(i%2)*.2;B.add(g);heads.push(g);
}
const paper=new THREE.Group();B.add(paper);
function cone(y0,r0,r1,top,m){
 const g=new THREE.CylinderGeometry(1,1,1,96,16,true),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const a=Math.atan2(p.getX(i),p.getZ(i)),t=p.getY(i)+.5;
  const r=r0+(r1-r0)*Math.pow(t,.8)+Math.sin(a*11)*.07*t,y=y0+(top(a)-y0)*t;
  p.setXYZ(i,Math.sin(a)*r,y,Math.cos(a)*r);
 }
 g.computeVertexNormals();add(paper,g,m);
}
const wrap=mat('#e9d9f7',{transparent:true,opacity:.96}),inner=mat('#ffffff',{transparent:true,opacity:.6});
cone(-1.4,.25,1.9,a=>.6-.55*Math.cos(a)+.22*Math.abs(Math.sin(a*4)),wrap);
cone(-1.4,.22,1.83,a=>.85-.5*Math.cos(a)+.25*Math.abs(Math.cos(a*5)),inner);
cone(-1.4,.25,.65,()=>-2.35,wrap);
add(paper,new THREE.TorusGeometry(.29,.07,10,48),ribbon,0,-1.38,0).rotation.x=Math.PI/2;
for(const s of[-1,1]){
 const l=add(paper,new THREE.TorusGeometry(.27,.06,10,40),ribbon,s*.29,-1.34,.38);l.scale.y=.55;l.rotation.z=s*.3;
 const tail=add(paper,new THREE.BoxGeometry(.13,.8,.025),ribbon,s*.2,-1.75,.52);tail.rotation.set(-.3,0,s*.35);
}
add(paper,ball,ribbon,0,-1.38,.4,.11);
const fall=[];
for(let i=0;i<36;i++){const o=add(S,geo.peony,M[i%2],0,0,0,.2);fall.push({o,x:Math.random()*8-4,y:Math.random()*8,z:Math.random()*5-3,s:.3+Math.random()*.4})}
themes.forEach((th,i)=>{
 const b=document.createElement('button');b.style.background=th[0];b.setAttribute('aria-pressed',!i);
 b.setAttribute('aria-label',['Сиреневый','Голубой','Персиковый','Красный'][i]);
 b.onclick=()=>{th.forEach((x,k)=>{M[k].color.set(x);M[k].emissive.set(x)});wrap.color.set(th[3]);[...sw.children].forEach(e=>e.setAttribute('aria-pressed',e==b))};
 sw.appendChild(b);
});
let start=performance.now(),rot=0,vel=0,drag=null;
again.onclick=()=>{start=performance.now();rot=0};
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(drag!==null){vel=(e.clientX-drag)*.008;rot+=vel;drag=e.clientX}};
c.onpointerup=c.onpointercancel=()=>drag=null;
function size(){
 const w=innerWidth,h=innerHeight,a=w/h;R.setSize(w,h,false);cam.aspect=a;
 const d=Math.max(11,2.25/(Math.tan(.305)*a));cam.position.set(0,d*.3,d*.95);cam.lookAt(0,-.45,0);cam.updateProjectionMatrix();
}
addEventListener('resize',size);size();
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3);
R.setAnimationLoop(now=>{
 const t=still?20:(now-start)/1000;
 const q=ease(t/1.6);paper.scale.set(.2+.8*q,q+.001,.2+.8*q);paper.position.y=(1-q)*-2;
 for(const s of stems)s.visible=t>.5;
 for(const h of heads)h.scale.setScalar(Math.max(.001,ease((t-h.userData.d)/1.1)));
 for(const p of petals)p.o.rotation.x=p.tilt*ease((t-p.d)/2);
 if(drag===null){rot+=vel;vel*=.94;if(!still)rot+=.0025}
 B.rotation.y=rot+(1-ease(t/3.5))*-3;
 for(const f of fall){
  f.o.visible=!still&&t>2.5;
  f.o.position.set(f.x+Math.sin(t*f.s+f.y)*.4,4-((t*f.s+f.y)%8),f.z);f.o.rotation.set(t*f.s,t*.7+f.y,f.y);
 }
 document.querySelector('h1').style.opacity=t>3?1:0;
 R.render(S,cam);
});
