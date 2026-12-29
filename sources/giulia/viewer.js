import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
const $=id=>document.getElementById(id);
const versions=['prisma','perla','stella'];
const active=()=>Math.max(0,versions.indexOf(location.hash.slice(1)));
$('back').href='../#'+versions[active()];
if(matchMedia('(pointer:coarse)').matches)document.querySelector('footer p').textContent='单指旋转　·　双指缩放或平移　·　双击复位';
const status=$('feedback');
const startView=active();
$('preview').src='../img/m/'+versions[startView]+'-side.webp';
async function retry(action){
 for(let i=0;i<3;i++){
  try {return await action(i)} catch(error){
   if(i===2)throw error;
   await new Promise(ok=>setTimeout(ok,600*(i+1)));
  }
 }
}
// Short, resumable reads avoid starting a large model again after a network hiccup.
async function readModel(){
 let total=4840887,offset=0;
 const parts=[];
 const progress=()=>{status.textContent='正在加载 Giulia　'+Math.floor(100*offset/total)+'%'};
 while(offset<total){
  const last=Math.min(total-1,offset+524287);
  const part=await retry(async (attempt)=>{
   const response=await fetch('./tour.bin'+(attempt?'?chunk='+offset+'&retry='+attempt:''),{
    headers:{Range:'bytes='+offset+'-'+last},signal:AbortSignal.timeout?.(120000)
   });
   if(response.status===200){
    const all=await response.arrayBuffer();
    if(all.byteLength!==total)throw Error('Incomplete GLB response');
    parts.length=0;offset=0;return all;
   }
   const range='bytes '+offset+'-'+last+'/'+total;
   if(response.status!==206||response.headers.get('Content-Range')!==range)throw Error('Unexpected model range');
   const bytes=await response.arrayBuffer();
   if(bytes.byteLength!==last+1-offset)throw Error('Incomplete model range');
   return bytes;
  });
  parts.push(part);offset+=part.byteLength;progress();
 }
 return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function start(){
 const canvas=$('studio'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
 renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.12;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.024,60);
 const pm=new T.PMREMGenerator(renderer),rm=new RoomEnvironment();
 scene.environment=pm.fromScene(rm,.026).texture;scene.environmentIntensity=1.08;pm.dispose();rm.dispose();
 let a=new T.HemisphereLight(0xfffcf8,0xb1c0d6,.64);scene.add(a);
 for(let [x,y,z,intens] of [[5,7,-6,1.18],[-2,5,5,1.38],[-4,2,-4,.62]]){
  const l=new T.DirectionalLight(0xffffff,intens);l.position.set(x,y,z);scene.add(l);
 }
 const ctrl=new OrbitControls(camera,canvas);ctrl.enablePan=true;ctrl.minDistance=1.35;ctrl.maxDistance=48;ctrl.minPolarAngle=.001;ctrl.maxPolarAngle=Math.PI*.51;ctrl.enableDamping=false;ctrl.rotateSpeed=.53;
 const render=()=>renderer.render(scene,camera);
 const poses=[[.38,.126,-.91],[0,.019,-1],[-.46,.141,.87],[0,.019,1],[1,.035,0],[0,.999,-.002],[.025,.018,-1],[-.046,.026,-1],[-.02,.013,-1]];
 let pose=1;
 const buttons=[...document.querySelectorAll('section button')];
 function setPose(n){
  pose=n;
  buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));});
  let d=Math.max([8.56,6.52,8.68,6.52,8.26,8.68][n],(n==4?3.02:5.86)/(2*Math.tan(Math.PI*13/180)*camera.aspect));
  document.body.classList.toggle('detail',n>=6);
  if(n>=6){
  const [dx,dy,dz,span,lim]=[[.619,.565,-.856,1.74,2.62],[-1.274,.789,-.874,1.39,1.9],[-.426,.597,-.86,2.28,3.23]][n-6];
  d=Math.max(lim,span/(2*Math.tan(Math.PI*13/180)*camera.aspect));ctrl.target.set(dx,dy,dz)}
  else ctrl.target.set(0,.724,0);
  camera.position.copy(new T.Vector3(...poses[n]).normalize().multiplyScalar(d)).add(ctrl.target);
  camera.updateProjectionMatrix();ctrl.update();render()
 }
 function layout(){
  const w=canvas.clientWidth,h=canvas.clientHeight;camera.aspect=w/h;ctrl.maxDistance=Math.max(26,14/camera.aspect);renderer.setSize(w,h,false);
  if(pose>=0)setPose(pose);else {camera.updateProjectionMatrix();render()}
 }
 ctrl.addEventListener("start",()=>{pose=-1;buttons.forEach(b=>b.setAttribute('aria-pressed','false'))});
 ctrl.addEventListener('change',render);
 window.addEventListener('resize',layout);layout();
 buttons.forEach((btn,i)=>btn.addEventListener('click',()=>setPose(i)));canvas.ondblclick=()=>setPose(0);
 window.addEventListener('keydown',ev=>{if(ev.key==='Home'||ev.key==='0')setPose(0);if(/^[1-9]$/.test(ev.key))setPose(Number(ev.key)-1)});
 const draco=new DRACOLoader().setDecoderPath('./draco/').setWorkerLimit(3);
 draco.preload();
 const vehicle=readModel().then(buf=>new GLTFLoader().setDRACOLoader(draco).parseAsync(buf,''));
 const configs=JSON.parse($('kimi-config').textContent);
 const loader=new T.TextureLoader();
 const layers=[],inflight=new Map();
 function layer(i){
  if(layers[i])return Promise.resolve(layers[i]);
  if(!inflight.has(i)){
   const task=retry(async attempt=>{
    const t=await loader.loadAsync('./ink'+i+'.webp'+(attempt?'?retry='+attempt:''));
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;layers[i]=t;return t;
   });
   inflight.set(i,task.finally(()=>inflight.delete(i)));
  }
  return inflight.get(i);
 }
 const loadCut=n=>Promise.all([layer(2+n*2),layer(3+n*2)]);
 const gltf=await vehicle;
 draco.dispose();
 status.textContent='正在加载涂装…';
 await Promise.all([layer(0),layer(1),loadCut(startView)]);
 const root=gltf.scene;root.position.x=.1165;scene.add(root);
 root.traverse(m=>{
  if(!m.isMesh)return;
  const mat=m.material;if(mat.name.startsWith('06'))mat.color.setRGB(.116,.127,.142);if(mat.name.startsWith('07'))mat.color.setRGB(.096,.091,.084);
  if(mat.name.startsWith('01')){mat.roughness=.27;mat.metalness=.57;mat.color.setRGB(.008,.056,.207)}
  if(mat.name.startsWith('09')||mat.name.startsWith('10')){mat.transparent=true;mat.depthWrite=false;mat.side=T.DoubleSide;mat.forceSinglePass=true;m.renderOrder=2}
 });
 const bars=[...document.querySelectorAll('nav button')];
 const uniforms={kimiMap:{value:layers[2]},eclipseMap:{value:layers[3]},staffMap:{value:layers[0]},nameMap:{value:layers[1]},
 rectName:{value:new T.Vector4(...configs.layers[1].rect)},rectFront:{value:new T.Vector4()},res:{value:new T.Vector2()},tagA:{value:new T.Vector4()},tagB:{value:new T.Vector4()},angles:{value:new T.Vector2()}};
 const useCut=i=>{
   const d=configs.views[i], badges=d.emblems;
   uniforms.kimiMap.value=layers[2+i*2];uniforms.eclipseMap.value=layers[3+i*2];
   uniforms.rectFront.value.set(...d.rect);uniforms.res.value.set(...d.size);
   const set=(v,b)=>v.value.set(b[0],b[1],b[3],b[5]==='disk'?-b[4]:b[4]);
   set(uniforms.tagA,badges[0]);set(uniforms.tagB,badges[1]);uniforms.angles.value.set(badges[0][2],badges[1][2]);
 };
 function version(n){
  useCut(n);bars.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)));
  $('back').href='../#'+versions[n];
  status.hidden=true;render();
 }
 let choice=0;
 async function selectVersion(i){
  const id=++choice;
  status.textContent='正在加载涂装…';status.hidden=false;
  try{
   await loadCut(i);
   if(id!==choice)return;
   history.replaceState(null,'','#'+versions[i]);version(i);
  }catch{
   if(id===choice)status.textContent='这款涂装加载中断，请轻点款式重试。';
  }
 }
 bars.forEach((btn,i)=>btn.onclick=()=>selectVersion(i));
 window.addEventListener('hashchange',()=>selectVersion(active()));
 const formula=String.raw`
 uniform sampler2D eclipseMap;

 uniform sampler2D staffMap;
 uniform sampler2D kimiMap;
 uniform sampler2D nameMap;
 uniform float reverseK;
 uniform vec4 rectFront;
 uniform vec4 rectName;
 varying vec2 vLuna;
 vec2 localXZ(vec2 xz, vec4 t) {
  return (xz-t.xy)/t.zw;
 }
 vec4 inkAt(sampler2D tex,vec2 st){
  return texture2D(tex,vec2(st.x,1.-st.y))*step(0.,st.x)*step(0.,st.y)*step(st.x,1.)*step(st.y,1.);
 }
 uniform vec2 res, angles;
 uniform vec4 tagA, tagB;
 vec2 rightBadge(vec2 p, vec4 r, float angle){
  vec2 d=p-r.xy;vec2 tangent=vec2(cos(angle),sin(angle));
  float tx=dot(d,tangent);float ty=dot(d,vec2(-tangent.y,tangent.x));
  bool hit=r.w<0.0 ? length(d)<r.z : abs(tx)<r.z && abs(ty)<r.w;
  return hit ? p-2.*tx*tangent : p;
 }
 vec2 fixK(vec2 u){return rightBadge(rightBadge(u*res,tagA,angles.x),tagB,angles.y)/res;}
 `;
 const pigment=String.raw`
  vec2 flank=vec2(2048.,1024.)-1000.*vLuna;
  vec2 faceUV=localXZ(flank,rectFront);
  vec2 titleUV=localXZ(flank,rectName);
  if(reverseK>0.5){titleUV.x=1.-titleUV.x;faceUV=fixK(faceUV);}
  vec2 inkUV=flank;
  inkUV.x=348.+(inkUV.x-348.)*(1551./1493.);
  inkUV.y-=41.*smoothstep(1470.,1841.,flank.x);
  vec4 staff=inkAt(staffMap,inkUV/vec2(4096.,1024.));
  vec4 eclipse=inkAt(eclipseMap,flank/vec2(4096.,1024.));
  
  vec4 portrait=inkAt(kimiMap,faceUV);
  vec4 badge=inkAt(nameMap,titleUV);
  float foil=max(staff.a,eclipse.a);
  float vinyl=max(max(portrait.a,foil),badge.a);
  diffuseColor.rgb=mix(diffuseColor.rgb,staff.rgb*.97,staff.a);
  diffuseColor.rgb=mix(diffuseColor.rgb,eclipse.rgb*.97,eclipse.a);
  diffuseColor.rgb=mix(diffuseColor.rgb,portrait.rgb*.78,portrait.a);
  diffuseColor.rgb=mix(diffuseColor.rgb,badge.rgb*.88,badge.a);
 `;
 const paints={};
 root.traverse(m=>{
  if(!m.isMesh||!configs.panels.includes(m.name))return;
  const f=m.name.slice(-1);
  if(!paints[f]){
   const pl=m.material.clone();paints[f]=pl;
   pl.customProgramCacheKey=()=>('Kimi-moonlight-'+f);
   pl.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms,{reverseK:{value:f==='R'?1:0}});
    shader.vertexShader='varying vec2 vLuna;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLuna=position.xy;');
    shader.fragmentShader=formula+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+pigment)
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.05,vinyl);metalnessFactor=mix(metalnessFactor,.34,foil);')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.36,vinyl);roughnessFactor=mix(roughnessFactor,.319,foil);');
   }
  }
  m.material=paints[f];
 });

 function shade(x,z,w,h,alpha,order){
  const el=document.createElement('canvas');el.width=el.height=256;
  const ctx=el.getContext('2d'),g=ctx.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,'rgba(5,6,8,1)');g.addColorStop(.5,'rgba(5,6,8,.76)');g.addColorStop(.8,'rgba(5,6,8,.30)');g.addColorStop(1,'rgba(5,6,8,0)');ctx.fillStyle=g;ctx.fillRect(0,0,256,256);
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(el),transparent:true,opacity:alpha,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,-.003,z);m.renderOrder=order;scene.add(m);
 }
 shade(0,0,6.25,2.86,.44,-5);shade(0,0,5.36,2.28,.68,-4);
 for(let x of [-1.41,1.41])for(let z of [-.79,.79])shade(x+.1165,z,.77,.45,.8,-3);
 version(startView);layout();$('preview').remove();document.body.dataset.loaded='yes';
 if(active()!==startView)selectVersion(active());
}
start().catch(e=>{$('feedback').textContent='3D 加载中断，请刷新重试，或返回车库看高清图。';console.error(e?.stack||String(e))})
