import * as T from "three";
import { patterns } from "./kiln";
import type { Sculpture } from "./stage";

// Profiles run from the foot up the outside and back down the inside of the pot.
const forms=[
  [[0,0],[.48,0],[.52,.06],[.54,.16],[.78,.52],[.81,1],[.68,1.42],[.36,1.91],[.32,2.22],[.43,2.34],[.43,2.39],[.36,2.39],[.26,2.22],[.29,1.91],[.61,1.42],[.74,1],[.71,.52],[.42,.16],[0,.14]],
  [[0,0],[.46,0],[.47,.12],[.86,.46],[1,.96],[.90,1.39],[.64,1.69],[.37,1.8],[.38,1.92],[.31,1.92],[.29,1.8],[.56,1.64],[.84,1.35],[.93,.96],[.8,.5],[.4,.19],[0,.18]],
  [[0,0],[.43,0],[.44,.13],[.72,.29],[.96,.56],[1.1,.99],[1.04,1.01],[.90,.62],[.67,.37],[.39,.22],[0,.18]],
];

export function build():Sculpture {
  const root=new T.Group();
  const loader=new T.TextureLoader();
  const maps=patterns.map(([key])=>{
    const map=loader.load(`/kiln/${key}.svg`);
    map.colorSpace=T.SRGBColorSpace;
    map.wrapS=T.RepeatWrapping;
    map.repeat.x=6;
    return map;
  });
  const glaze=new T.MeshPhysicalMaterial({map:maps[0],roughness:.26,clearcoat:1,clearcoatRoughness:.13});
  const lamp=new T.DirectionalLight(0xfff1d8,1.88);
  lamp.position.set(-3,5,4);
  const back=new T.DirectionalLight(0xddeaff,2.2);
  back.position.set(4,3,-2);
  root.add(lamp,back,new T.HemisphereLight(0xfffbf0,0xb2a490,1.65));

  const pieces=forms.map((form,index)=>{
    const lip=[9,8,5][index];
    const height=form[lip][1];
    const curve=new T.SplineCurve(form.map(([r,y])=>new T.Vector2(r,y)));
    const profile=curve.getPoints((form.length-1)*9);
    const clay=new T.LatheGeometry(profile,104);
    const {uv,position}=clay.attributes;
    // Use the outside wall for the illustration. The inner surface picks up the plain glaze.
    for(let i=0;i<uv.count;i++){
      uv.setY(i,i%profile.length>lip*9 ? .99 : T.MathUtils.clamp(position.getY(i)/height,0,1));
    }
    clay.translate(0,-height*.5,0);
    const piece=new T.Mesh(clay,glaze);
    root.add(piece);
    return piece;
  });
  let last=-1,changed=0;
  return {root,maps,move({selected,pattern,time,turn,y}){
    if(last!==selected){
      pieces.forEach((mesh,i)=>mesh.visible=i===selected);
      last=selected;changed=time;
    }
    const piece=pieces[selected];
    glaze.map=maps[pattern];
    const progress=time===0?1:Math.min(1,(time-changed)/.48);
    const rise=1-(1-progress)**3;
    piece.scale.setScalar([2.16,2.33,2.26][selected]*(.87+.13*rise));
    piece.rotation.set((selected===2 ? .48 : .16)+y*.10,time*.16+turn+.2+rise*.54,0);
  }};
}
