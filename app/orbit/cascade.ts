import * as T from "three";
import type { Sculpture } from "../editions/stage";

export function build():Sculpture {
  const root=new T.Group(), globe=new T.Group();
  root.add(globe);
  const points:T.Vector3[]=[];
  const cables:number[]=[];
  const total=174;
  for(let i=0;i<total;i++){
    const y=1-(2*i+1)/total;
    const r=Math.sqrt(1-y*y);
    const a=i*2.399963;
    const point=new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r).multiplyScalar(2.12);
    for(const other of points){
      if(point.distanceTo(other)<.66)cables.push(...other.toArray(),...point.toArray());
    }
    points.push(point);
  }
  const frame=new T.BufferGeometry();
  frame.setAttribute("position",new T.Float32BufferAttribute(cables,3));
  globe.add(new T.LineSegments(frame,new T.LineBasicMaterial({color:0x485643})));
  const nodes=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial(),total);
  globe.add(nodes);
  const center=new T.Mesh(new T.IcosahedronGeometry(.65,1),new T.MeshBasicMaterial({color:0xc2f45e,wireframe:true}));
  globe.add(center);
  const origin=points[2];
  const ring=new T.Mesh(new T.TorusGeometry(1,.009,8,140),new T.MeshBasicMaterial({color:0xe3ffa0}));
  ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),origin.clone().normalize());
  globe.add(ring);
  const base=new T.Color(0xcacde1),warning=new T.Color(0xaff527),color=new T.Color();
  const matrix=new T.Matrix4();
  const sparks=new T.Group();
  for(let i=0;i<4;i++){
    const curve=new T.EllipseCurve(0,0,2.74,1.13);
    const orbit=new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(160)),new T.LineBasicMaterial({color:0x82995c}));
    orbit.rotation.set(.7+i*.19,.4-i*.17,-.32);
    const particle=new T.Mesh(new T.SphereGeometry(.035),new T.MeshBasicMaterial({color:0xe4ffae}));
    orbit.add(particle);sparks.add(orbit);
  }
  root.add(sparks);
  return {root,move({time,x,y,turn,scroll,speaking}){
    globe.rotation.set(.41+y*.53,time*.11+x*.62+turn,scroll*.35+.42);
    center.rotation.set(time*.63,-time*.64,0);
    center.scale.setScalar(1+.18*Math.sin(time*(speaking?9:2)));
    const front=(time*.22+.41)%1;
    const angle=front*Math.PI;
    ring.scale.setScalar(2.14*Math.sin(angle));
    ring.position.copy(origin).multiplyScalar(Math.cos(angle));
    points.forEach((point,i)=>{
      const age=front-point.angleTo(origin)/Math.PI;
      const size=.034+.056*Math.exp(-Math.abs(age)*36);
      matrix.makeScale(size,size,size).setPosition(point);
      nodes.setMatrixAt(i,matrix);
      nodes.setColorAt(i,color.copy(base).lerp(warning,age<0?0:Math.max(.2,1-age)));
    });
    nodes.instanceMatrix.needsUpdate=true;
    nodes.instanceColor!.needsUpdate=true;
    sparks.rotation.z=.16*Math.sin(time*.58);
    sparks.children.forEach((orbit,i)=>{
      const t=time*(.6+i*.16)+i*1.95;
      orbit.children[0].position.set(Math.cos(t)*2.74,Math.sin(t)*1.13,0);
    });
  }};
}
