import * as T from "three";
import type { Sculpture } from "../editions/stage";

// Each point packs 16-bit x/y coordinates, an 8-bit depth and a luminance byte.
export function build(data:ArrayBuffer):Sculpture {
  const root=new T.Group(), hand=new T.Group();
  root.add(hand);
  const view=new DataView(data);
  const count=view.byteLength/6;
  const positions=new Float32Array(count*3);
  const strength=new Float32Array(count);
  const x=(n:number)=>(n-273)/99;
  const y=(n:number)=>(295-n)/99;
  for(let i=0;i<count;i++){
    const off=i*6;
    positions[i*3]=x(view.getUint16(off,true)*614/65535);
    positions[i*3+1]=y(view.getUint16(off+2,true)*614/65535);
    positions[i*3+2]=(view.getUint8(off+4)/255-.55)*.72;
    strength[i]=view.getUint8(off+5)/255;
  }
  const cloud=new T.BufferGeometry();
  cloud.setAttribute("position",new T.BufferAttribute(positions,3));
  cloud.setAttribute("strength",new T.BufferAttribute(strength,1));
  const paint=new T.ShaderMaterial({
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    uniforms:{scan:{value:0},scale:{value:1},scatter:{value:0}},
    vertexShader:`
      uniform float scan,scale,scatter;
      attribute float strength;
      varying vec3 tint;
      void main(){
        vec3 p=position;
        float seed=fract(float(gl_VertexID)*.73509);
        float hit=exp(-6.*abs(scan-p.y));
        p.x+=scatter*sin(seed*44.);
        p.z+=scatter*cos(seed*38.);
        tint=mix(vec3(.68,.75,.74),vec3(.58,1.,.08),.16+hit*.75)*strength*1.4;
        tint*=smoothstep(-2.74,-1.48,p.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=max(1.,scale*(.72+.8*seed+hit*.35));
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.-smoothstep(.08,.50,length(gl_PointCoord-.5)));
      }`,
  });
  hand.add(new T.Points(cloud,paint));
  const fingers=[
    [[241,390],[198,337],[154,286],[114,240]],
    [[225,287],[197,190],[184,130],[172,91]],
    [[269,248],[260,151],[257,92],[256,50]],
    [[326,249],[336,167],[342,109],[347,65]],
    [[373,294],[396,230],[418,175],[431,139]],
  ];
  const dot=new T.MeshBasicMaterial({color:0xd5ff87});
  const links=new T.LineBasicMaterial({color:0xa9db51});
  const base=new T.Vector3(x(296),y(418),.5);
  for(const finger of fingers){
    const joints=finger.map(([u,v])=>new T.Vector3(x(u),y(v),.5));
    hand.add(new T.Line(new T.BufferGeometry().setFromPoints([base,...joints]),links));
    joints.forEach((point,i)=>{
      const node=new T.Mesh(new T.SphereGeometry(i===3 ? .047 : .032,10,8),dot);
      node.position.copy(point);hand.add(node);
    });
  }
  const scan=new T.Mesh(new T.PlaneGeometry(4.7,.012),dot);
  scan.position.z=.65;hand.add(scan);
  return {root,move({time,x,y,turn,scroll,speaking}){
    hand.rotation.set(y*.28,-.17+x*.49+turn+.13*Math.sin(time*.8),-.13+.04*Math.sin(time));
    scan.position.y=paint.uniforms.scan.value=1.97*Math.sin(time*.98);
    paint.uniforms.scale.value=Math.min(2,devicePixelRatio)*Math.min(1.75,Math.max(.89,innerWidth/885));
    paint.uniforms.scatter.value=scroll*.47+(speaking ? .027 : 0);
  }};
}
