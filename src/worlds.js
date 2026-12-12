// Materials use a shared, repeating noise texture. Coordinates on the sphere
// are object-space to keep the terrain attached when rotating the planet.
const shared = `
  uniform sampler2D grain;
  uniform vec3 tint;
  uniform float time;
  uniform int world;
  uniform float warp;
  uniform float spin;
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
export const vertexShader = `
  varying vec3 pos;
  varying vec3 normalV;
  void main(){
    pos=position;
    normalV=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
export const rings = shared + `
  void main(){
    float r=length(pos.xy);
    float dust=n(vec2(r*380.,2.))*.42+n(vec2(r*91.,7.))*.35+n(vec2(r*16.,1.))*.23;
    float alpha=smoothstep(1.15,1.52,r)*(1.-smoothstep(2.07,2.67,r));
    alpha*=1.-.91*smoothstep(1.86,1.87,r)*(1.-smoothstep(1.91,1.92,r));
    alpha*=1.-.8*smoothstep(2.16,2.17,r)*(1.-smoothstep(2.19,2.2,r));
    alpha*=.44+.5*sin(r*19.)*.34+.3*smoothstep(1.62,1.7,r);
    float shade=smoothstep(-.94,.46,-pos.x*.45+pos.y*.55);
    vec3 color=mix(vec3(.24,.27,.35),tint+.24,shade)*(.6+dust*.89);
    float shadow=smoothstep(.66,1.05,abs(pos.y+.35*pos.x));
    color*=mix(1.,.42+.58*shadow,smoothstep(.4,1.3,pos.x));
    gl_FragColor=vec4(color,alpha*(.13+dust*1.28));
  }
`;

export const surface = shared + `
  // Blend two projections to keep detail at the limb and poles.
  float terrain(vec3 p) {
    return mix(cloud(p.xy+p.z*.33),cloud(p.zy-p.x*.3),.5);
  }
  void main(){
    vec3 N=normalize(normalV);
    vec3 P=normalize(pos);
    vec3 sun=normalize(vec3(-.86,.68,-.31));
    float light=dot(N,sun);
    float rim=1.-clamp(N.z,0.,1.);
    float day=smoothstep(-.16,.68,light);
    vec3 dark=vec3(.009,.016,.036);
    vec3 color=dark;
    if(world==0){
    vec2 st=vec2(pos.x+pos.z*.44+time*.008,pos.y);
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

      day=smoothstep(-.14,.58,light+.14*(vapor-.5));
      dark+=vec3(.045,.067,.097)*density*pow(rim,1.3);
      color=mix(dark,rock*(.25+1.08*max(light,0.)),day);
    } else if(world==1){
      // Islands, a separate drifting cloud layer and city lights at night.
      sun=normalize(vec3(-.94,.49,.16));
      light=dot(N,sun);
      day=smoothstep(-.1,.5,light);
      float h=terrain(P*4.6)+.09*cloud(P.xy*45.);
      float land=smoothstep(.568,.577,h);
      float relief=cloud(P.xz*160.);
      vec3 sea=mix(vec3(.013,.095,.27),vec3(.02,.54,.68),smoothstep(.45,.58,h));
      vec3 ground=mix(vec3(.19,.37,.21),vec3(.77,.66,.41),relief);
      vec3 rock=mix(sea,ground,land);
      float haze=cloud(P.xy*6.+P.z+time*.012+terrain(P*5.)*3.);
      float clouds=smoothstep(.51,.77,haze+.12*relief);
      float snow=smoothstep(.77,.94,abs(P.y)+.1*relief);
      float spec=pow(max(0.,dot(N,normalize(sun+vec3(0.,0.,1.)))),80.);
      color=mix(dark,mix(rock+spec*(1.-land)*.8,vec3(1.),max(clouds,snow))*(.36+.73*max(0.,light)),day);
      float cities=smoothstep(.79,.93,n(P.xy*540.))*land*(1.-clouds)*(1.-day)*smoothstep(.38,.66,relief);
      color+=vec3(1.,.68,.25)*cities;
    } else if(world==2){
      float rough=terrain(P*11.);
      float grit=cloud(P.xy*160.+P.z);
      float f=terrain(P*3.8+rough*.75);
      float d=abs(f-.505)+.015*(grit-.5);
      float crack=exp(-max(0.,d)*160.);
      float ember=exp(-abs(d)*31.)*(.52+.34*sin(time*1.7+rough*20.));
      vec3 lava=vec3(1.,.23,.017)*ember+vec3(1.25,.57,.1)*crack;
      color=dark+vec3(.76,.47,.35)*day*(rough*.65+grit*.5)+lava*smoothstep(.26,.61,rough);
    } else if(world==3){
      // The accretion disk and photon rings are rendered on the sky plane.
      color=vec3(.002,.002,.006);
    } else if(world==4){
      float heat=cloud(P.xy*7.+P.z+time*.034+terrain(P*5.)*1.9);
      float flecks=cloud(P.xy*120.+heat*.3+time*.02);
      float plasma=smoothstep(.3,.96,heat*.65+flecks*.6);
      color=mix(vec3(.62,.095,.01),vec3(1.47,1.02,.43),plasma)+.25*rim;
    } else {
      float ice=terrain(P*5.);
      float veins=cloud(P.xy*49.+P.z*4.+ice*5.);
      float frost=smoothstep(.47,.69,ice+veins*.14);
      color=dark+mix(vec3(.02,.28,.43),vec3(.8,.96,1.),frost)*(.13+day*.82)*(.48+veins);
      float wave=sin(6.*P.x+4.*P.z+time*.33+ice*3.);
      float curtain=P.y-.51-.13*wave;
      float ray=cloud(vec2(P.x*70.+time*.4,P.y*3.));
      color+=mix(vec3(.02,1.,.62),vec3(.22,.36,1.),smoothstep(-.04,.25,curtain))
        *exp(-abs(curtain)*8.)*smoothstep(-.05,.02,curtain)*(.14+ray*1.4);
    }
    if(world!=3){
      color+=pow(rim,3.)*(tint+.28)*(.065+1.15*smoothstep(-.21,.7,light));
      color+=pow(rim,12.)*vec3(.32,.43,.58);
    }
    gl_FragColor=vec4(color,1.);
  }
`;

export const moonSurface = shared + `
  void main(){
    float stone=cloud(pos.xy*8.+pos.z)+.4*cloud(pos.zy*50.);
    float light=max(0.,dot(normalize(normalV),normalize(vec3(-.96,.44,-.3))));
    gl_FragColor=vec4(vec3(.025,.03,.043)+stone*light*(.54+tint),1.);
  }
`;

// This plane follows the projected center of the body. The disk's far side
// arches over the shadow, with a thin, secondary image below it.
export const sky = shared + `
  void main(){
    vec2 p=pos.xy;
    float r=length(p);
    float gas=cloud(p*2.1+cloud(p*1.8)*2.+time*.002);
    float wisps=cloud(p*8.+gas*4.);
    float lane=exp(-abs(p.y-.36*p.x+.42*gas)*1.65);
    vec3 color=vec3(.015,.024,.044)+vec3(.19,.25,.37)*lane*pow(gas+.17*wisps,3.);
    if(world==3){
      float angle=.27+.2*sin(spin);
      vec2 q=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p;
      float distanceToRim=abs(r-1.);
      float axis=abs(q.y)*4.5;
      float band=length(vec2(q.x,axis));
      float arc=abs(r-(1.+.28*max(q.y,0.)));
      float ribbon=min(abs(q.y)*1.85,arc);
      float swirl=cloud(vec2(band*2.+time*.2,ribbon*74.+.1*sin(q.x*8.+time)));
      float streaks=pow(swirl+.15,2.)+.1;
      float beam=exp(-ribbon*8.)*streaks+exp(-ribbon*2.2)*.28;
      float doppler=clamp(1.-.34*q.x,.24,1.6);
      color+=vec3(.58,.36,1.)*beam*doppler*exp(-.48*max(0.,r-1.));
      color+=vec3(.98,.77,1.)*(exp(-distanceToRim*83.)+.35*exp(-distanceToRim*9.));
      color+=vec3(.91,.65,1.)*exp(-ribbon*41.)*swirl;
    }else if(world==4){
      float theta=atan(p.y,p.x);
      vec2 polar=vec2(cos(theta),sin(theta));
      float flare=cloud(10.*polar+gas+time*.043+3.*r);
      float fire=cloud(36.*polar+2.*flare+time*.08);
      float d=max(.0,r-.99);
      color+=vec3(1.,.32,.048)*exp(-d*3.7)*(.2+gas);
      color+=vec3(1.,.62,.18)*exp(-d*9.)*(flare+fire);
      color+=vec3(1.,.31,.04)*smoothstep(.36,.58,flare*fire-d*.42)*exp(-d*1.5);
    }else{
      color+=(tint+.1)*(.25+.75*wisps)*exp(-abs(r-.97)*3.3)*max(0.,.25+.6*(p.y-p.x));
      color+=tint*exp(-abs(r-1.)*33.)*.27;
    }
    gl_FragColor=vec4(color,1.);
  }
`;
