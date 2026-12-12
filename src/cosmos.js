import * as T from 'three';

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
const shared = `
  uniform sampler2D grain;
  uniform vec3 tint;
  uniform float time;
  varying vec3 pos;
  varying vec3 normalV;
  float n(vec2 p){return texture2D(grain,p/256.).r;}
  float cloud(vec2 p){
    float sum=0., gain=.52;
    for(int i=0;i<6;i++){
      sum+=gain*n(p);
      p=mat2(1.68,1.13,-1.13,1.68)*p+7.1;
      gain*=.495;
    }
    return sum;
  }
`;
const vertexShader = `
  varying vec3 pos;
  varying vec3 normalV;
  void main(){
    pos=position;
    normalV=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
const atmosphere = shared + `
  void main(){
    vec3 normalEye=normalize(normalV);
    vec3 sun=normalize(vec3(-.86,.68,-.31));
    float light=dot(normalEye,sun);
    float rim=1.-max(0.,normalEye.z);
    vec2 st=vec2(pos.x+pos.z*.44+time*.016,pos.y);
    float turbulence=cloud(st*8.+cloud(st*5.)*2.);
    float latitude=pos.y+.057*(turbulence-.5)+.006*cloud(st*80.);
    vec2 bands=vec2(st.x,latitude);
    float vapor=cloud(bands*vec2(4.,48.));
    float fine=cloud(bands*vec2(31.,340.));
    float storms=cloud(st*110.);
    float density=.32*vapor+.33*fine+.23*turbulence+.12*storms;
    float stripes=.1*sin(latitude*31.+vapor*3.)+.04*sin(latitude*127.);
    vec3 rock=mix(vec3(.13,.17,.23),tint,clamp(density*2.3-.55+stripes,0.,1.));
    rock+=.22*(fine-.5)+.09*(storms-.5);
    float day=smoothstep(-.14,.58,light+.14*(vapor-.5));
    vec3 dark=vec3(.014,.022,.044)+vec3(.045,.067,.097)*density*pow(rim,1.3);
    vec3 color=mix(dark,rock*(.25+1.08*max(light,0.)),day);
    color+=pow(rim,3.)*(tint+.28)*(.05+1.25*smoothstep(-.21,.7,light));
    color+=pow(rim,12.)*vec3(.32,.43,.58);
    gl_FragColor=vec4(color,1.);
  }
`;
const rings = shared + `
  void main(){
    float r=length(pos.xy);
    float dust=n(vec2(r*380.,2.))*.42+n(vec2(r*91.,7.))*.35+n(vec2(r*16.,1.))*.23;
    float alpha=smoothstep(1.15,1.52,r)*(1.-smoothstep(2.07,2.67,r));
    alpha*=1.-.91*smoothstep(1.86,1.87,r)*(1.-smoothstep(1.91,1.92,r));
    alpha*=1.-.8*smoothstep(2.16,2.17,r)*(1.-smoothstep(2.19,2.2,r));
    alpha*=.44+.5*sin(r*19.)*.34+.3*smoothstep(1.62,1.7,r);
    float shade=smoothstep(-.94,.46,-pos.x*.45+pos.y*.55);
    vec3 color=mix(vec3(.24,.27,.35),tint+.24,shade)*(.6+dust*.89);
    gl_FragColor=vec4(color,alpha*(.13+dust*1.28));
  }
`;
const sky = shared + `
  void main(){
    vec2 p=pos.xy;
    float distanceToCenter=length(p);
    float gas=cloud(p*2.1+cloud(p*1.8)*2.);
    float wisps=cloud(p*8.+gas*4.);
    float lane=exp(-abs(p.y-.36*p.x+.42*gas)*1.65);
    vec3 color=vec3(.015,.024,.044)+vec3(.16,.235,.33)*lane*pow(gas+.17*wisps,3.);
    color+=(tint+.1)*(.25+.75*wisps)*exp(-abs(distanceToCenter-.97)*3.3)*max(0.,.25+.6*(p.y-p.x));
    gl_FragColor=vec4(color,1.);
  }
`;

export function createScene(host) {
  const renderer = new T.WebGLRenderer({alpha:false,antialias:true});
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,40);
  camera.position.z = 10;
  const scene = new T.Scene();
  const system = new T.Group();
  scene.add(system);
  const uniforms = {
    grain:{value:noiseMap()}, time:{value:0}, tint:{value:new T.Vector3()}
  };
  function mesh(parent, geometry, fragmentShader, options={}) {
    const material = new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...options});
    const object = new T.Mesh(geometry,material);
    parent.add(object);
    return object;
  }
  const backdrop = mesh(scene,new T.PlaneGeometry(36,36),sky);
  backdrop.position.z = -9;
  const sphere = new T.SphereGeometry(1,112,80);
  const globe = mesh(system,sphere,atmosphere);
  const belt = mesh(system,new T.RingGeometry(1.15,2.67,384),rings,{
    side:T.DoubleSide,transparent:true,depthWrite:false
  });
  belt.rotation.x = Math.PI/2;
  const moon = mesh(scene,sphere,atmosphere);
  moon.scale.setScalar(.105);
  const dots = [];
  for(let i=0;i<5100;i++) dots.push(Math.random()*14-7,Math.random()*10-5,-6+Math.random()*4);
  const stars = new T.BufferGeometry();
  stars.setAttribute('position',new T.Float32BufferAttribute(dots,3));
  const field = new T.Points(stars,new T.PointsMaterial({color:0xe4ebff,size:1.45,sizeAttenuation:false,transparent:true,opacity:.64}));
  scene.add(field);

  // Short, tapered light trails pass behind the planet in the final chapter.
  const trails = new T.Group();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0, .52,.26,0],3));
  geometry.setAttribute('color',new T.Float32BufferAttribute([1,.9,.7, 0,0,0],3));
  const light = new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending});
  for(let i=0;i<15;i++) trails.add(new T.Line(geometry,light));
  scene.add(trails);
  let unlocked=false;

  // Chapter keyframes: tilt, ring inclination, apparent radius and spectral color.
  const shots = [
    [.39,.235,1,[1,.76,.51]],[-.52,.56,.76,[.46,.82,1]],
    [.83,.36,1.13,[1,.49,.28]],[-.21,.13,.85,[.71,.59,1]],
    [.58,.71,.74,[1,.83,.45]],[.18,.26,1,[.38,.87,.91]]
  ];
  let progress=0, paused=false, mobile=false, extent=1, width=1, x=0, y=0, last=0;
  let frame;
  const aim = new T.Vector2();
  function render(now) {
    const dt = Math.min((now-last)/1000,.08);
    last = now;
    if(!paused) {
      uniforms.time.value += dt;
      x += (aim.x-x)*dt*3;
      y += (aim.y-y)*dt*3;
    }
    const i=Math.floor(progress);
    const a=shots[i], b=shots[Math.min(i+1,shots.length-1)];
    const f=T.MathUtils.smoothstep(progress-i,0,1);
    const mix=(k)=>T.MathUtils.lerp(a[k],b[k],f);
    uniforms.tint.value.fromArray(a[3]).lerp(new T.Vector3(...b[3]),f);
    const fly=Math.sin(Math.PI*f);
    const scale=mix(2)+.34*fly;
    system.rotation.set(mix(1)+.055*y,0,mix(0)+.045*x,'ZXY');
    system.scale.setScalar(scale);
    system.position.set((mobile ? .045:.24)*width+x*.05+fly*.19,(mobile ? .22:0)*extent+y*.05,0);
    globe.rotation.y=uniforms.time.value*.023;
    backdrop.position.x=system.position.x;
    backdrop.position.y=system.position.y;
    backdrop.scale.setScalar(scale);
    moon.position.set(system.position.x-1.12*scale-x*.075,system.position.y+.85*scale-y*.08,-1.7);
    field.position.set(-x*.12,-y*.12,0);
    field.rotation.z=progress*.08+uniforms.time.value*.0009;
    trails.visible=unlocked && !paused && progress>4.8;
    if(trails.visible) trails.children.forEach((trail,j)=>{
      const phase=(uniforms.time.value*(.18+.04*(j%5))+j*.618)%1;
      trail.position.set(width*(.7-phase*1.4),extent*((j*.382)%1-.5)+(.5-phase)*width*.7,-1.8);
    });
    renderer.render(scene,camera);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    mobile=w<=760;
    const radius=mobile?Math.min(w*.29,h*.148):Math.min(w*.175,h*.294);
    width=w/radius; extent=h/radius;
    Object.assign(camera,{left:-width/2,right:width/2,top:extent/2,bottom:-extent/2});
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2100000/(w*h))));
    renderer.setSize(w,h,false);
    render(performance.now());
  }
  function loop(now){
    if(paused||document.hidden) return;
    if(now-last>=32) render(now);
    frame=requestAnimationFrame(loop);
  }
  function restart(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(loop);
  }
  addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse') aim.set(e.clientX/innerWidth-.5,.5-e.clientY/innerHeight);
  });
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',restart);
  resize();
  host.append(renderer.domElement);
  const fallback=host.firstElementChild;
  fallback.hidden=true;
  renderer.domElement.addEventListener('webglcontextlost',()=>{renderer.domElement.hidden=true;fallback.hidden=false;});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{renderer.domElement.hidden=false;fallback.hidden=true;resize();});
  return {
    celebrate(value){unlocked=value;},
    move(value){progress=value;if(paused) render(performance.now());},
    pause(value){paused=value;restart();}
  };
}