import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeVoxelPanel } from './text-generator.js';

export function createScene(container) {
 const scene=new THREE.Scene();scene.background=new THREE.Color('#f4f3f0');
 const camera=new THREE.PerspectiveCamera(34,1,.1,100);
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 container.appendChild(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=true;controls.minDistance=2;controls.maxDistance=30;
 scene.add(new THREE.HemisphereLight(0xffffff,0xb9b3aa,2));
 const key=new THREE.DirectionalLight(0xffffff,3.1);key.position.set(5,8,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
 const fill=new THREE.DirectionalLight(0xffffff,1.1);fill.position.set(-5,3,-5);scene.add(fill);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.14}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.78;ground.receiveShadow=true;scene.add(ground);
 const grid=new THREE.GridHelper(20,40,0xd8d5cf,0xe7e4df);grid.position.y=-.775;grid.material.transparent=true;grid.material.opacity=.2;scene.add(grid);

 // Both designs occupy the same physical panel position. Only one is ever rendered.
 // This prevents the reverse text leaking through the gaps in voxel letters.
 const turntable=new THREE.Group();scene.add(turntable);
 let frontPanel=null,backPanel=null,activeFace='front',autoRotate=false,showGround=true;
 let flipFrame=0,flipToken=0;
 function disposePanel(panel){
  if(!panel)return;
  panel.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});
 }
 function build(opts){
  cancelFlip();
  disposePanel(frontPanel);disposePanel(backPanel);
  turntable.clear();turntable.rotation.set(0,0,0);
  frontPanel=makeVoxelPanel(opts.front,{cell:opts.cell,depth:opts.depth,color:opts.color});
  backPanel=makeVoxelPanel(opts.side,{cell:opts.cell,depth:opts.depth,color:opts.color});
  // Back face is reversed locally. At a 180° turntable rotation it faces the camera normally.
  backPanel.rotation.y=Math.PI;
  turntable.add(frontPanel,backPanel);
  frontPanel.visible=true;backPanel.visible=false;activeFace='front';
  const bounds=new THREE.Box3().setFromObject(frontPanel),center=bounds.getCenter(new THREE.Vector3());
  turntable.position.set(-center.x,-center.y,-center.z);
  ground.visible=showGround;grid.visible=showGround;
  setCamera('front');
  return frontPanel.userData.voxelCount+backPanel.userData.voxelCount;
 }
 function cancelFlip(){flipToken++;if(flipFrame)cancelAnimationFrame(flipFrame);flipFrame=0;}
 function setCamera(view){
  const b=new THREE.Box3().setFromObject(frontPanel||turntable),size=b.getSize(new THREE.Vector3());
  const d=Math.max(size.x,size.y,size.z,2.5)*2.7;
  if(view==='3d')camera.position.set(d*.72,d*.48,d*1.15);
  else camera.position.set(0,0,d);
  controls.target.set(0,0,0);camera.up.set(0,1,0);camera.lookAt(0,0,0);controls.update();
 }
 function setView(view,animate=true){
  if(view==='3d'){
   cancelFlip();activeFace='front';frontPanel.visible=true;backPanel.visible=false;turntable.rotation.y=0;
   setCamera('3d');return;
  }
  setCamera(view);
  const target=view==='back'?Math.PI:0;
  if(!animate){cancelFlip();activeFace=view;frontPanel.visible=view==='front';backPanel.visible=view==='back';turntable.rotation.y=target;return;}
  const from=turntable.rotation.y;
  // If already at requested face, just make sure the matching face is visible.
  if(activeFace===view && Math.abs(from-target)<.001){return;}
  cancelFlip();
  const token=flipToken;
  const duration=720,start=performance.now();
  const startAngle=from;
  const switchAt=target>startAngle?(startAngle+target)/2:(startAngle+target)/2;
  let swapped=false;
  function frame(now){
   if(token!==flipToken)return;
   const t=Math.min(1,(now-start)/duration);
   const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
   turntable.rotation.y=startAngle+(target-startAngle)*ease;
   // Swap at the edge-on midpoint; never show both text meshes together.
   if(!swapped && ((target>startAngle && turntable.rotation.y>=switchAt)||(target<startAngle && turntable.rotation.y<=switchAt))){
    frontPanel.visible=view==='front';backPanel.visible=view==='back';swapped=true;activeFace=view;
   }
   if(t<1)flipFrame=requestAnimationFrame(frame);
   else{turntable.rotation.y=target;frontPanel.visible=view==='front';backPanel.visible=view==='back';activeFace=view;flipFrame=0;}
  }
  flipFrame=requestAnimationFrame(frame);
 }
 function resize(){const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
 const ro=new ResizeObserver(resize);ro.observe(container);resize();
 function loop(){requestAnimationFrame(loop);if(autoRotate)turntable.rotation.y+=.0025;controls.update();renderer.render(scene,camera);}loop();
 return{
  build,setView,fit(){setView('3d',true);},
  setBackground(c){scene.background=new THREE.Color(c);},
  setGround(v){showGround=v;ground.visible=v;grid.visible=v;},
  setAutoRotate(v){autoRotate=v;},
  zoom(f){camera.position.multiplyScalar(f);controls.update();},
  getCanvas(){renderer.render(scene,camera);return renderer.domElement;},
  dispose(){cancelFlip();ro.disconnect();renderer.dispose();}
 };
}
