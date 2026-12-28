import * as T from "three";
import type { Sculpture } from "../editions/stage";

function reflectionMap() {
  const canvas=document.createElement("canvas");
  canvas.width=1024;
  canvas.height=512;
  const ctx=canvas.getContext("2d")!;
  const light=ctx.createLinearGradient(0,0,0,512);
  for(const [stop,color] of [[0,"#202030"],[.2,"#fafbfa"],[.35,"#6a7580"],[.46,"#151421"],[.52,"#0a0911"],[.6,"#d6fa9c"],[.68,"#253322"],[.9,"#eff5ff"],[1,"#464461"]] as const) {
    light.addColorStop(stop,color);
  }
  ctx.fillStyle=light;
  ctx.fillRect(0,0,1024,512);
  for(const side of [0,512]){
    ctx.fillStyle="#12101e";
    ctx.fillRect(side+76,0,140,512);
    ctx.fillStyle="#fff";
    ctx.fillRect(side+108,35,36,421);
    ctx.fillRect(side+312,125,9,247);
  }
  const map=new T.CanvasTexture(canvas);
  map.mapping=T.EquirectangularReflectionMapping;
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function build():Sculpture {
  const root=new T.Group(), chain=new T.Group();
  root.add(chain);
  const envMap=reflectionMap();
  const light=new T.DirectionalLight(0xfff5fe,2.4);
  light.position.set(-2,4,5);
  root.add(light,new T.HemisphereLight(0xfafff4,0x9fbc80,1.1));

  // A continuous return path lets the token loop without jumping between the ends.
  const path=new T.CatmullRomCurve3(Array.from({length:80},(_,i)=>{
    const a=i*Math.PI/40;
    return new T.Vector3(1.76*Math.cos(a),1.72*Math.sin(a),.58*Math.sin(2*a+.3));
  }),true);
  const filament=new T.MeshBasicMaterial({color:0xc2f45e});
  chain.add(new T.Mesh(new T.TubeGeometry(path,240,.012,8,true),filament));
  const profile=[
    [.59,-.055],[.63,-.1],[.72,-.1],[.79,-.04],[.79,.04],[.72,.1],[.63,.1],[.59,.055],[.59,-.055],
  ].map(([r,y])=>new T.Vector2(r,y));
  const rim=new T.LatheGeometry(profile,96);
  rim.rotateX(Math.PI/2);
  const lining=new T.TorusGeometry(.55,.014,8,84);
  const port=new T.SphereGeometry(.042,12,10);
  const forward=new T.Vector3(0,0,1);
  const gates=Array.from({length:10},(_,i)=>{
    const node=new T.Group();
    const metal=new T.MeshStandardMaterial({color:0xf0eaf9,envMap,metalness:.94,roughness:.17});
    const enamel=new T.MeshBasicMaterial();
    const indicator=new T.Mesh(port,enamel);
    indicator.position.set(.7,0,.115);
    node.add(new T.Mesh(rim,metal),new T.Mesh(lining,enamel),indicator);
    node.position.copy(path.getPointAt(i/10));
    node.quaternion.setFromUnitVectors(forward,path.getTangentAt(i/10));
    chain.add(node);
    return {node,metal,enamel};
  });
  const bead=new T.Mesh(new T.SphereGeometry(.156,32,24),new T.MeshBasicMaterial({color:0xf5ffdf}));
  const glow=new T.PointLight(0xb0ff41,3,1.8);
  bead.add(glow);
  chain.add(bead);
  const trail=Array.from({length:22},(_,i)=>{
    const point=new T.Mesh(port,filament);
    point.scale.setScalar(1.7*(1-i/22));
    chain.add(point);
    return point;
  });
  const idle=new T.Color(0x859181),active=new T.Color(0xc2f45e);
  return {root,maps:[envMap],move({time,x,y,turn,speaking,scroll}){
    const t=(.17+time*.105)%1;
    chain.rotation.set(.56+.26*y+.1*Math.sin(time*.55),-.32+.22*x+turn,.32+time*.074+scroll*.6);
    chain.position.y=.064*Math.sin(time*1.2);
    path.getPointAt(t,bead.position);
    glow.intensity=speaking?4.5+1.2*Math.sin(time*9):3;
    trail.forEach((point,i)=>path.getPointAt((t+1-(i+1)*.003)%1,point.position));
    gates.forEach(({node,metal,enamel},i)=>{
      const distance=Math.abs(i/10-t);
      const pulse=Math.exp(-1000*Math.min(distance,1-distance)**2);
      node.scale.setScalar(.9+.12*pulse);
      enamel.color.copy(idle).lerp(active,pulse);
      metal.emissive.setRGB(.26*pulse,.51*pulse,.034*pulse);
    });
  }};
}
