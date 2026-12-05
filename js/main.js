import { createScene } from './scene.js';
const $=id=>document.getElementById(id),container=$('canvasWrap'),scene=createScene(container);
const loading=$('loading'),views=[...document.querySelectorAll('[data-view]')],swatches=[...document.querySelectorAll('.swatch')];
let currentView='front';
function values(){return{front:$('frontText').value.trim().slice(0,12)||' ',side:$('sideText').value.trim().slice(0,12)||' ',cell:Number($('blockSize').value),depth:Number($('depth').value),color:$('color').value};}
function markView(view){currentView=view;views.forEach(v=>v.classList.toggle('selected',v.dataset.view===view));}
function build(){
 loading.classList.remove('hidden');
 requestAnimationFrame(()=>{
  const count=scene.build(values());$('objectInfo').textContent=`${count.toLocaleString()} voxels · one face visible at a time`;
  markView('front');setTimeout(()=>loading.classList.add('hidden'),140);
 });
}
$('buildBtn').addEventListener('click',build);
['frontText','sideText'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter')build();}));
['blockSize','depth'].forEach(id=>$(id).addEventListener('input',()=>{
 $(id==='blockSize'?'blockSizeVal':'depthVal').textContent=Number($(id).value).toFixed(id==='blockSize'?2:1);
}));
$('color').addEventListener('input',()=>{swatches.forEach(s=>s.classList.toggle('active',s.dataset.color.toLowerCase()===$('color').value.toLowerCase()));build();});
swatches.forEach(s=>s.addEventListener('click',()=>{$('color').value=s.dataset.color;swatches.forEach(x=>x.classList.toggle('active',x===s));build();}));
$('bgColor').addEventListener('input',e=>scene.setBackground(e.target.value));
views.forEach(v=>v.addEventListener('click',()=>{
 const view=v.dataset.view;scene.setView(view,true);markView(view);
}));
$('autoRotate').addEventListener('change',e=>scene.setAutoRotate(e.target.checked));
$('showGround').addEventListener('change',e=>scene.setGround(e.target.checked));
$('zoomIn').addEventListener('click',()=>scene.zoom(.85));$('zoomOut').addEventListener('click',()=>scene.zoom(1.18));$('fitBtn').addEventListener('click',()=>scene.fit());
$('resetBtn').addEventListener('click',()=>{
 $('frontText').value='DESIGN';$('sideText').value='DEPLOY';$('blockSize').value=.18;$('depth').value=1.2;
 $('blockSizeVal').textContent='.18';$('depthVal').textContent='1.2';$('color').value='#d7193f';$('bgColor').value='#f4f3f0';
 $('autoRotate').checked=false;$('showGround').checked=true;scene.setAutoRotate(false);scene.setGround(true);scene.setBackground('#f4f3f0');
 swatches.forEach(s=>s.classList.toggle('active',s.dataset.color==='#d7193f'));build();
});
$('pngBtn').addEventListener('click',()=>{
 const a=document.createElement('a');a.download=`voxel-${values().front.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.png`;
 a.href=scene.getCanvas().toDataURL('image/png');a.click();
});
window.addEventListener('beforeunload',()=>scene.dispose());
build();
