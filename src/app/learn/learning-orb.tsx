"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const palettes:Record<string,{core:number;accent:number}> = {
  M01:{core:0x8b5cf6,accent:0x67e8f9}, M02:{core:0xa855f7,accent:0xf0abfc},
  M03:{core:0x6366f1,accent:0x22d3ee}, M04:{core:0x0ea5e9,accent:0x8b5cf6},
  M05:{core:0x8b5cf6,accent:0x34d399}, M06:{core:0x7c3aed,accent:0xf59e0b},
  M07:{core:0x0d9488,accent:0x8b5cf6}, M08:{core:0x2563eb,accent:0x22d3ee},
  M09:{core:0x9333ea,accent:0xf472b6}, M10:{core:0x0891b2,accent:0xa78bfa},
  M11:{core:0x7c3aed,accent:0x38bdf8}, M12:{core:0x4f46e5,accent:0x2dd4bf},
  M13:{core:0x0f766e,accent:0xfbbf24}, M14:{core:0x7c3aed,accent:0x38bdf8}
};

export default function LearningOrb({moduleCode="M01",className=""}:{moduleCode?:string;className?:string}) {
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element=host.current;
    if(!element) return;
    const palette=palettes[moduleCode]||palettes.M01;
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);
    camera.position.set(0,0,7.2);
    let renderer:THREE.WebGLRenderer;\n    try { renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"}); } catch { element.dataset.webgl="unavailable"; return; }\n    element.dataset.webgl="ready";
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setClearColor(0x000000,0);
    element.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden","true");
    const root=new THREE.Group();
    scene.add(root);
    scene.add(new THREE.AmbientLight(0xffffff,1.3));
    const key=new THREE.PointLight(palette.core,24,18);key.position.set(3,3,5);scene.add(key);
    const rim=new THREE.PointLight(palette.accent,18,16);rim.position.set(-4,-2,2);scene.add(rim);

    const coreGeometry=new THREE.IcosahedronGeometry(1.15,2);
    const coreMaterial=new THREE.MeshPhysicalMaterial({color:palette.core,metalness:.22,roughness:.22,transparent:true,opacity:.82,clearcoat:1,clearcoatRoughness:.12,wireframe:false});
    const core=new THREE.Mesh(coreGeometry,coreMaterial);root.add(core);
    const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.2,1),new THREE.MeshBasicMaterial({color:palette.accent,wireframe:true,transparent:true,opacity:.24}));
    root.add(wire);
    [1.65,2.0].forEach((radius,index)=>{
      const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.008,8,160),new THREE.MeshBasicMaterial({color:index?palette.accent:palette.core,transparent:true,opacity:.48}));
      ring.rotation.x=index?.92:1.22;ring.rotation.y=index?-.25:.5;root.add(ring);
    });
    const positions:THREE.Vector3[]=[];
    const count=28;
    for(let i=0;i<count;i++){
      const y=1-(i/(count-1))*2;
      const radius=Math.sqrt(1-y*y);
      const theta=Math.PI*(3-Math.sqrt(5))*i;
      positions.push(new THREE.Vector3(Math.cos(theta)*radius*1.5,y*1.5,Math.sin(theta)*radius*1.5));
    }
    const pointGeometry=new THREE.BufferGeometry().setFromPoints(positions);
    const points=new THREE.Points(pointGeometry,new THREE.PointsMaterial({color:palette.accent,size:.055,transparent:true,opacity:.9}));
    root.add(points);
    const linePositions:number[]=[];
    positions.forEach((point,i)=>positions.forEach((other,j)=>{if(j>i&&point.distanceTo(other)<.82){linePositions.push(point.x,point.y,point.z,other.x,other.y,other.z);}}));
    const lineGeometry=new THREE.BufferGeometry();lineGeometry.setAttribute("position",new THREE.Float32BufferAttribute(linePositions,3));
    const lines=new THREE.LineSegments(lineGeometry,new THREE.LineBasicMaterial({color:palette.accent,transparent:true,opacity:.23}));
    root.add(lines);

    let frame=0;let pointerX=0;let pointerY=0;let targetX=0;let targetY=0;
    const onPointer=(event:PointerEvent)=>{const rect=element.getBoundingClientRect();pointerX=((event.clientX-rect.left)/rect.width-.5)*2;pointerY=((event.clientY-rect.top)/rect.height-.5)*2;};
    const resize=()=>{const w=Math.max(1,element.clientWidth);const h=Math.max(1,element.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
    const observer=new ResizeObserver(resize);observer.observe(element);resize();
    element.addEventListener("pointermove",onPointer);
    const animate=()=>{frame=requestAnimationFrame(animate);targetX+=(pointerY*.22-targetX)*.035;targetY+=(pointerX*.3-targetY)*.035;root.rotation.x=targetX+Math.sin(performance.now()*.00025)*.06;root.rotation.y+=.0025;root.rotation.y+=targetY*.012;wire.rotation.x=-root.rotation.x*.6;wire.rotation.y=-root.rotation.y*.7;renderer.render(scene,camera);};
    animate();
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();element.removeEventListener("pointermove",onPointer);scene.traverse(object=>{const mesh=object as THREE.Mesh;if(mesh.geometry)mesh.geometry.dispose();const material=mesh.material;if(material){if(Array.isArray(material))material.forEach(m=>m.dispose());else material.dispose();}});renderer.dispose();if(renderer.domElement.parentNode===element)element.removeChild(renderer.domElement);};
  },[moduleCode]);
  return <div ref={host} className={`learning-orb relative h-44 w-44 shrink-0 sm:h-52 sm:w-52 ${className}`} role="img" aria-label={moduleCode+" interactive 3D learning visualization"}/>;
}
