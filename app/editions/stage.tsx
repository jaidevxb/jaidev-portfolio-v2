"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Group, Texture } from "three";
import { useRelay } from "./companion";
import { patterns } from "./kiln";

export type Motion = {time:number; x:number; y:number; turn:number; speaking:boolean; selected:number; scroll:number; pattern:number};
export type Sculpture = { root:Group; move:(motion:Motion)=>void; maps?:Texture[] };

type StageProps = {
  art:string;
  load:()=>Promise<{build:()=>Sculpture}>;
  label:string;
  selection?:number;
  pattern?:number;
  children?:ReactNode;
};

export function Stage({art, load, label, selection, pattern=0, children}:StageProps) {
  const {index,speaking}=useRelay();
  const ref=useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el=ref.current!;
    let disposed=false;
    let destroy: (()=>void) | undefined;
    async function mount() {
      if (!window.WebGL2RenderingContext) return;
      el.classList.add("loading");
      const [T,model]=await Promise.all([import("three"),load()]);
      if(disposed)return;
      const object:Sculpture=model.build();
      const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
      const scene=new T.Scene();
      const camera=new T.OrthographicCamera(-3,3,3,-3,.01,80);
      camera.position.z=15;
      scene.add(object.root);
      const canvas=renderer.domElement;
      el.append(canvas);
      const reduced=matchMedia("(prefers-reduced-motion: reduce)");
      const cursor=new T.Vector2();
      const aim=new T.Vector2();
      let drag:number|undefined;
      let turn=0,rotation=0;
      function down(e:PointerEvent) {
        drag=e.clientX;
        canvas.setPointerCapture(e.pointerId);
      }
      const up=()=>{drag=undefined;};
      function key(e:KeyboardEvent) {
        if (e.key!=="ArrowLeft" && e.key!=="ArrowRight") return;
        e.preventDefault();
        turn+=e.key==="ArrowLeft"?-.42:.42;
      }
      function move(e:PointerEvent) {
        const rect=el.getBoundingClientRect();
        aim.set((e.clientX-rect.left)/rect.width*2-1,(e.clientY-rect.top)/rect.height*2-1).clampScalar(-1,1);
        if(drag!==undefined){
          turn+=(e.clientX-drag)/rect.width*5;
          drag=e.clientX;
        }
      }
      canvas.onpointerdown=down;
      canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=up;
      el.addEventListener("keydown",key);
      window.addEventListener("pointermove",move,{passive:true});
      const resize=new ResizeObserver(()=>{
        const {clientWidth:w,clientHeight:h}=el;
        if(!w||!h)return;
        camera.left=-3*w/h;
        camera.right=3*w/h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(1.8,devicePixelRatio));
        renderer.setSize(w,h,false);
      });
      resize.observe(el);
      let last=-100;
      function draw(ms:number){
        if(ms-last<1000/45)return;
        last=ms;
        const still=reduced.matches;
        cursor.lerp(aim,.09);
        rotation+=(turn-rotation)*.09;
        object.move({time:still?0:ms*.001,x:still?0:cursor.x,y:still?0:cursor.y,turn:rotation,
          speaking:!still && el.dataset.speaking==="true",selected:Number(el.dataset.project),
          pattern:Number(el.dataset.pattern),scroll:still?0:Math.min(1,Math.max(0,-el.getBoundingClientRect().top/innerHeight))});
        renderer.render(scene,camera);
        el.classList.remove("loading");
        el.classList.add("rendered");
      }
      const observer=new IntersectionObserver(([entry])=>renderer.setAnimationLoop(entry.isIntersecting?draw:null));
      observer.observe(el);
      canvas.addEventListener("webglcontextlost",()=>el.classList.remove("rendered"));
      destroy=()=>{
        observer.disconnect();resize.disconnect();
        el.removeEventListener("keydown",key);
        window.removeEventListener("pointermove",move);
        renderer.setAnimationLoop(null);
        object.root.traverse(child=>{
          if(child instanceof T.Mesh || child instanceof T.Points || child instanceof T.Line) {
            if(child instanceof T.InstancedMesh)child.dispose();
            child.geometry.dispose();
            for(const material of [child.material].flat()) material.dispose();
          }
        });
        object.maps?.forEach(m=>m.dispose());
        renderer.dispose();canvas.remove();el.classList.remove("rendered");
      };
    }
    const near=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      near.disconnect();
      mount().catch(()=>el.classList.remove("loading","rendered"));
    },{rootMargin:"350px"});
    near.observe(el);
    return ()=>{disposed=true;near.disconnect();destroy?.();el.classList.remove("loading");};
  },[load]);
  return <div className={`art-stage art-${art}`} data-speaking={speaking} data-project={selection??index} data-pattern={pattern} ref={ref} role="img" tabIndex={0} aria-label={label}>
    {children}
    {art==="pottery" && <div className="flat-pot" style={{backgroundImage:`url(/kiln/${patterns[pattern][0]}.svg)`}}/>}
  </div>;
}
