import * as T from 'three';

// World-space orbits, with each fragment of rock sharing a single draw call.
export function makeDebris(parent, uniforms, count) {
  const geometry = new T.IcosahedronGeometry(1, 0);
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 normalEye;
      varying float shine;
      void main(){
        vec4 center=instanceMatrix[3];
        float speed=length(center.xyz);
        shine=fract(speed*31.);
        normalEye=normalMatrix*(mat3(instanceMatrix)*normal);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform vec3 tint;
      varying vec3 normalEye;
      varying float shine;
      void main(){
        float l=dot(normalize(normalEye),normalize(vec3(-.69,.82,.06)));
        gl_FragColor=vec4(vec3(.04,.045,.055)+max(l,0.)*(tint+.23)*(.44+.51*shine),1.);
      }
    `
  });
  const belt = new T.InstancedMesh(geometry, material, count);
  const rock = new T.Object3D();
  for (let i=0; i<count; ++i) {
    const a=Math.random()*Math.PI*2;
    const r=1.46+Math.random()*.95;
    const size=.003+.023*Math.pow(Math.random(),6);
    rock.position.set(r*Math.cos(a),(Math.random()-.5)*.16,r*Math.sin(a));
    rock.rotation.set(a,Math.random()*6,r*13);
    rock.scale.set(size*1.35,size*.81,size);
    rock.updateMatrix();
    belt.setMatrixAt(i,rock.matrix);
  }
  parent.add(belt);
  return belt;
}

// Project stars from a deep, cycling volume. During a jump the second end
// of each line trails the first, so stars expand outwards from the target.
export function makeStars(parent, uniforms, count) {
  const positions=[], seeds=[], ends=[];
  for (let i=0;i<count;i++) {
    const x=Math.random()*16-8, y=Math.random()*12-6, z=Math.random();
    positions.push(x,y,z,x,y,z);
    const seed=Math.random();
    seeds.push(seed,seed);
    ends.push(0,1);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
  geometry.setAttribute('tail',new T.Float32BufferAttribute(ends,1));
  const stars=new T.LineSegments(geometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float travel, warp, time, pixel;
      uniform vec3 tint;
      uniform vec2 target;
      attribute float seed, tail;
      varying vec3 light;
      void main(){
        float z=fract(position.z-travel);
        vec2 p=position.xy/(.45+z*2.3);
        vec2 ray=normalize(p+vec2(.0001));
        vec2 delta=ray*(pixel*(1.+1.32*seed)+warp*min(length(p)*.26,1.2)*(.34+seed));
        float twinkle=.76+.24*sin(time*(1.+seed)+seed*500.);
        float level=(.12+.53*pow(seed,5.))*twinkle*smoothstep(.0,.08,z)*(1.-smoothstep(.82,1.,z));
        light=mix(vec3(.76,.86,1.),tint,seed*seed)*level*(1.+warp*1.9)*(1.-tail*.86);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(target+p-tail*delta,-2.-z*5.,1.);
      }
    `,
    fragmentShader:`
      varying vec3 light;
      void main(){gl_FragColor=vec4(light,1.);}
    `
  }));
  stars.frustumCulled=false;
  parent.add(stars);
  return stars;
}
