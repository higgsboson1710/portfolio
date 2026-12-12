import * as T from 'three';
import { vertexShader, surface, sky, rings, moonSurface } from './worlds.js';
import { makeStars, makeDebris } from './particles.js';

// One noise texture supplies cloud turbulence, ring bands and distant dust.
function noiseMap() {
  const pixels = new Uint8Array(256 * 256);
  for (let i = 0; i < pixels.length; i++) pixels[i] = Math.random() * 256;
  const map = new T.DataTexture(pixels, 256, 256, T.RedFormat);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

// Tilt, inclination, apparent radius, spectral color and rotation rate.
const shots = [
  [.39,.235,1,[1,.76,.51],.033],
  [-.31,.14,.95,[.29,.68,1],.061],
  [.72,.34,.91,[1,.44,.17],.046],
  [.22,.13,.76,[.67,.49,1],.052],
  [.38,.1,.82,[1,.71,.32],.031],
  [-.36,.42,.94,[.25,.91,.92],.049]
];
const clamp = T.MathUtils.clamp;
const smooth = v => T.MathUtils.smoothstep(v,0,1);
export function createScene(host) {
  const renderer = new T.WebGLRenderer({alpha:false,antialias:true});
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,80);
  camera.position.z=25;
  const scene=new T.Scene();
  const system=new T.Group();
  scene.add(system);
  const uniforms={
    grain:{value:noiseMap()}, time:{value:0}, tint:{value:new T.Vector3()},
    spin:{value:0}, world:{value:0}, warp:{value:0}, travel:{value:0},
    target:{value:new T.Vector2()}, pixel:{value:.005}
  };
  function mesh(parent, geometry, fragmentShader, options={}){
    const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...options});
    const object=new T.Mesh(geometry,material);
    parent.add(object);
    return object;
  }
  const backdrop=mesh(scene,new T.PlaneGeometry(140,140),sky);
  backdrop.position.z=-15;
  const sphere=new T.SphereGeometry(1,128,88);
  const globe=mesh(system,sphere,surface);
  const belt=mesh(system,new T.RingGeometry(1.15,2.67,384),rings,{
    side:T.DoubleSide,transparent:true,depthWrite:false
  });
  belt.rotation.x=Math.PI/2;
  const moon=mesh(scene,new T.SphereGeometry(1,48,32),moonSurface);
  const debris=makeDebris(system,uniforms,1560);
  const stars=makeStars(scene,uniforms,8200);

  // Short, tapered light trails pass behind the planet in the final chapter.
  const trails = new T.Group();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0, .52,.26,0],3));
  geometry.setAttribute('color',new T.Float32BufferAttribute([1,.9,.7, 0,0,0],3));
  const light = new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending});
  for(let i=0;i<15;i++) trails.add(new T.Line(geometry,light));
  scene.add(trails);
  let unlocked=false;


  let index=0, destination=0, jump=1, focus=0, viewing=false;
  let spin=0, pitch=0, zoom=1, paused=false, mobile=false, lost=false;
  let width=1, height=1, radius=1, last=0, frame=0, started=false;
  let resolution=1, slowFrames=0;
  const aim=new T.Vector2(), drift=new T.Vector2();

  function render(now) {
    if(lost) return;
    const dt=paused ? 0 : clamp((now-last)/1000,0,.08);
    last=now;
    uniforms.time.value+=dt;
    const t=uniforms.time.value;
    drift.lerp(aim,1-Math.exp(-dt*4));
    focus=paused ? Number(viewing) : T.MathUtils.damp(focus,Number(viewing),6.8,dt);
    jump=paused ? 1 : Math.min(1,jump+dt*1.32);
    // Hide the switch of materials at the far end of the jump.
    if(jump>=.5) index=destination;
    const pulse=Math.pow(Math.sin(Math.PI*jump),2);
    const warp=smooth(pulse);
    uniforms.warp.value=warp;
    uniforms.travel.value=(uniforms.travel.value+dt*(.006+.83*warp))%1;
    const shot=shots[index];
    const [tilt,incline,baseSize,tone,speed]=shot;
    uniforms.world.value=index;
    uniforms.tint.value.fromArray(tone);
    uniforms.spin.value=t*speed+spin;
    const x=drift.x*(1-focus), y=drift.y*(1-focus);
    const cx=((mobile ? .045:.24)*width+x*.105)*(1-focus);
    const cy=(mobile?(index===0 ? .22:.29)*height:0)*(1-focus)+y*.08+focus*height*.045;
    const inspectionSize=Math.min(width*.34,height*.30);
    const normalSize=baseSize*(mobile&&index!==0 ? .75:1);
    const scale=T.MathUtils.lerp(normalSize,inspectionSize*zoom,focus)*(1.-warp*.91);
    system.position.set(cx,cy,0);
    system.rotation.set(incline+.105*y+pitch,0,tilt+.13*x+.11*Math.sin(t*.15)+spin*.16,'ZXY');
    system.scale.setScalar(scale);
    globe.rotation.y=t*speed+spin;
    belt.visible=index===0 || index===5;
    belt.scale.setScalar(index===5 ? .89:1);
    debris.visible=index===0 || index===2;
    debris.rotation.y=t*.058+spin*.65;
    debris.scale.set(1,index===2?3.6:.44,1);
    backdrop.position.set(cx,cy,-15);
    backdrop.scale.setScalar(scale);
    // All space layers share the same moving projection center.
    uniforms.target.value.set(cx-x*.29,cy-y*.29);
    stars.position.set(-.03*x,-.03*y,0);
    moon.visible=index===0||index===1||index===5;
    const phase=t*.044+spin+index*2.7;
    moon.position.set(cx+scale*(-1.12*Math.cos(phase)+.66*Math.sin(phase))-x*.1,
      cy+scale*(.85*Math.cos(phase)+.45*Math.sin(phase))-y*.12,
      1.52*Math.sin(phase)*scale);
    moon.scale.setScalar(scale*(.094+.026*Math.sin(phase)));
    trails.visible=unlocked&&!paused&&index===5;
    if(trails.visible) trails.children.forEach((trail,j)=>{
      const phase=(t*(.18+.04*(j%5))+j*.618)%1;
      trail.position.set(width*(.7-phase*1.4),height*((j*.382)%1-.5)+(.5-phase)*width*.7,-1.8);
    });
    renderer.render(scene,camera);
  }
  function sizeBuffer(){
    const w=host.clientWidth,h=host.clientHeight;
    const budget=mobile ? 960000 : 2100000;
    const ratio=Math.min(devicePixelRatio,1.65,Math.sqrt(budget/(w*h)))*resolution;
    uniforms.pixel.value=1/(radius*ratio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    mobile=w<=760;
    radius=mobile?Math.min(w*.29,h*.148):Math.min(w*.175,h*.294);
    width=w/radius;
    height=h/radius;
    Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
    camera.updateProjectionMatrix();
    stars.geometry.setDrawRange(0,mobile?7200:16400);
    debris.count=mobile?620:1560;
    sizeBuffer();
    render(performance.now());
  }
  function loop(now){
    if(paused||document.hidden||lost)return;
    const elapsed=now-last;
    if(elapsed>=(mobile?31:15)){
      // Drop resolution only after sustained frame pressure, never on one hitch.
      slowFrames=elapsed>47?slowFrames+1:Math.max(0,slowFrames-1);
      if(slowFrames>=28&&resolution>.7){
        resolution*=.82;
        sizeBuffer();
        slowFrames=0;
      }
      render(now);
    }
    frame=requestAnimationFrame(loop);
  }
  function restart(){
    cancelAnimationFrame(frame);
    last=performance.now();
    if(!paused&&!lost&&!document.hidden) frame=requestAnimationFrame(loop);
  }
  function refresh(){if(paused)render(performance.now());}
  function reset(){spin=pitch=0;zoom=1;refresh();}
  addEventListener('pointermove',e=>{
    if(!paused&&!viewing&&e.pointerType==='mouse') aim.set(e.clientX/innerWidth-.5,.5-e.clientY/innerHeight);
  });
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',restart);
  resize();
  host.append(renderer.domElement);
  const fallback=host.firstElementChild;
  fallback.hidden=true;
  renderer.domElement.addEventListener('webglcontextlost',()=>{
    lost=true;
    renderer.domElement.hidden=true;
    fallback.hidden=false;
    document.querySelector('#viewer').close();
    document.querySelector('#inspect').hidden=true;
    restart();
  });
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    lost=false;
    renderer.domElement.hidden=false;
    fallback.hidden=true;
    document.querySelector('#inspect').hidden=false;
    resize();
    restart();
  });
  return {
    celebrate(value){unlocked=value;},
    move(value){
      if(viewing||value===destination&&started)return;
      destination=value;
      jump=paused||!started||value===index?1:0;
      started=true;
      if(jump===1)render(performance.now());
    },
    pause(value){
      paused=value;
      if(paused){jump=1;render(performance.now());}
      restart();
    },
    focus(value){
      viewing=value;
      jump=1;
      reset();
    },
    rotate(dx,dy){spin+=dx;pitch=clamp(pitch+dy,-1.48,1.48);refresh();},
    zoom(factor){zoom=clamp(zoom*factor,.56,2.6);refresh();},
    reset
  };
}
