/* Shared WebGL arena renderer: procedural, real 3D fantasy fighters. */
(function(){
  "use strict";
  const THREE=window.THREE;
  if(!THREE){window.arena3dStatus="three-missing";return;}
  const stage=document.getElementById("arenaStage");
  if(!stage){window.arena3dStatus="stage-missing";return;}
  const palette={
    "hero-blueflame":["#1d91ff","#ff7a22","#f6d28a"],
    "hero-lightning":["#f6c744","#7deaff","#f4f0d0"],
    "hero-sun":["#ffc65c","#f07a27","#fff0b0"],
    "hero-stormbeast":["#48c9b0","#356b82","#d7f3d9"],
    "hero-illusion":["#9e79ff","#472d83","#e4d5ff"],
    "foe-star":["#b6a0ff","#5367b8","#f5e8ff"],
    "foe-time":["#d6b66d","#53606f","#fff0c0"],
    "foe-night":["#9a6ad6","#251d42","#d8c5ff"],
    "foe-life":["#65c982","#285e42","#e3ffd6"],
    "foe-void":["#c15a82","#32223e","#f5b8d0"]
  };
  const fallback=["#65b8e8","#354d75","#e8d4a4"];
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}catch(error){window.arena3dStatus="webgl-unavailable";return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.domElement.className="arena3dCanvas";
  renderer.domElement.setAttribute("aria-hidden","true");
  stage.insertBefore(renderer.domElement,stage.firstChild);
  stage.classList.add("arena3dReady");
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(0,stage.clientWidth,stage.clientHeight,0,0.1,2000);
  camera.position.set(0,0,900);camera.lookAt(0,0,0);
  scene.add(new THREE.HemisphereLight(0xe7f3ff,0x57402a,2.0));
  const key=new THREE.DirectionalLight(0xffe4b7,2.1);key.position.set(-180,300,420);scene.add(key);
  const fill=new THREE.DirectionalLight(0x83cfff,1.05);fill.position.set(240,130,260);scene.add(fill);
  const rim=new THREE.PointLight(0xffd17a,55,650);rim.position.set(stage.clientWidth*.5,stage.clientHeight*.72,150);scene.add(rim);
  const fighters=new Map();
  const mat=(color,rough=.48,metal=.12,emissive=0x000000)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:.16});
  function mesh(geo,material,parent,x,y,z,sx=1,sy=1,sz=1){
    const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  function limb(parent,a,b,r1,r2,material){
    const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va);
    const m=mesh(new THREE.CylinderGeometry(r2,r1,d.length(),9),material,parent,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;
  }
  function makeFighter(id,index,side){
    const colors=palette[id]||fallback,primary=mat(colors[0],.32,.34, new THREE.Color(colors[0]).getHex()),secondary=mat(colors[1],.48,.22),gold=mat(colors[2],.3,.72),skin=mat("#d9a77f",.72,0),dark=mat("#171d2a",.68,.12),glow=new THREE.MeshBasicMaterial({color:colors[0],transparent:true,opacity:.25,side:THREE.DoubleSide});
    const root=new THREE.Group(),body=new THREE.Group();root.add(body);scene.add(root);
    const shadow=new THREE.Mesh(new THREE.CircleGeometry(.62,24),new THREE.MeshBasicMaterial({color:0x25170c,transparent:true,opacity:.36}));shadow.rotation.x=0;shadow.scale.set(1.25,.36,1);shadow.position.set(0,.025,-.12);root.add(shadow);
    // Legs, armored boots, waist and torso.
    limb(body,[-.22,.82,0],[-.25,.2,.02],.13,.105,dark);
    limb(body,[.22,.82,0],[.25,.2,.02],.13,.105,dark);
    mesh(new THREE.BoxGeometry(.32,.16,.34),secondary,body,-.25,.17,.05,1,1,1);
    mesh(new THREE.BoxGeometry(.32,.16,.34),secondary,body,.25,.17,.05,1,1,1);
    mesh(new THREE.CylinderGeometry(.29,.34,.32,8),gold,body,0,.9,0,1,1,.8);
    mesh(new THREE.CylinderGeometry(.3,.42,.78,9),primary,body,0,1.38,0,1,1,.7);
    mesh(new THREE.BoxGeometry(.66,.12,.12),gold,body,0,1.18,.28);
    // Chest crest.
    mesh(new THREE.OctahedronGeometry(.19,0),gold,body,0,1.48,.29,.72,1.25,.5);
    // Shoulders and arms.
    mesh(new THREE.SphereGeometry(.22,10,8),secondary,body,-.43,1.72,0,1.15,.85,1);
    mesh(new THREE.SphereGeometry(.22,10,8),secondary,body,.43,1.72,0,1.15,.85,1);
    const armL=new THREE.Group(),armR=new THREE.Group();armL.position.set(-.47,1.68,0);armR.position.set(.47,1.68,0);body.add(armL,armR);
    limb(armL,[0,0,0],[-.08,-.42,.02],.12,.085,primary);
    limb(armR,[0,0,0],[.1,-.42,.02],.12,.085,primary);
    mesh(new THREE.SphereGeometry(.11,8,7),gold,armL,-.08,-.42,.02);
    mesh(new THREE.SphereGeometry(.11,8,7),gold,armR,.1,-.42,.02);
    // Head, neck, helmet, crest.
    mesh(new THREE.CylinderGeometry(.105,.13,.16,8),skin,body,0,1.88,0);
    mesh(new THREE.SphereGeometry(.235,14,12),skin,body,0,2.13,.015,1,.98,.88);
    mesh(new THREE.BoxGeometry(.43,.17,.27),secondary,body,0,2.3,0,1,.75,1);
    mesh(new THREE.ConeGeometry(.12,.28,7),gold,body,0,2.5,0);
    // Cape with a tapered, faceted silhouette.
    const capeGeo=new THREE.BufferGeometry();
    const verts=new Float32Array([-.23,1.78,-.16,.23,1.78,-.16,-.42,.42,-.2,.42,.42,-.2, -.23,1.78,-.16,-.42,.42,-.2,0,.25,-.24,.23,1.78,-.16,.42,.42,-.2,0,.25,-.24]);
    capeGeo.setAttribute("position",new THREE.BufferAttribute(verts,3));capeGeo.computeVertexNormals();
    const cape=mesh(capeGeo,new THREE.MeshStandardMaterial({color:colors[1],side:THREE.DoubleSide,roughness:.75}),body,0,0,0);
    // Signature weapon: hilt, crossguard and luminous blade.
    const weapon=new THREE.Group();weapon.position.set(side==="player"?.52:-.52,.92,.14);weapon.rotation.z=side==="player"?-.12:.12;body.add(weapon);
    mesh(new THREE.CylinderGeometry(.035,.045,.3,7),gold,weapon,0,0,0);
    mesh(new THREE.BoxGeometry(.34,.055,.08),gold,weapon,0,.18,0);
    mesh(new THREE.ConeGeometry(.105,.78,6),primary,weapon,0,.69,0,1,1,.48).rotation.z=Math.PI;
    mesh(new THREE.ConeGeometry(.045,.22,6),gold,weapon,0,1.16,0);
    // Elemental aura ring around the feet.
    const aura=new THREE.Mesh(new THREE.TorusGeometry(.48,.025,6,32),glow);aura.rotation.x=Math.PI/2;aura.position.y=.045;root.add(aura);
    root.userData={body,armL,armR,aura,weapon,shadow,phase:index*.9+(side==="enemy"?1.7:0),id,side};
    return root;
  }
  function sync(){
    const sr=stage.getBoundingClientRect(),w=Math.max(1,sr.width),h=Math.max(1,sr.height);
    renderer.setSize(w,h,false);camera.left=0;camera.right=w;camera.top=h;camera.bottom=0;camera.updateProjectionMatrix();
    rim.position.set(w*.5,h*.72,150);
    stage.querySelectorAll(".arenaFighter").forEach((el,index)=>{
      const bodyEl=el.querySelector(".fighterBody");if(!bodyEl)return;
      const id=(el.querySelector("img")?.getAttribute("src")||"").match(/characters\/([^./]+)/)?.[1]||"hero-blueflame";
      const side=el.classList.contains("enemyFighter")?"enemy":"player";
      const key=side+":"+el.dataset.unitId;
      let item=fighters.get(key);
      if(!item){item={root:makeFighter(id,index,side),element:el,bodyEl};fighters.set(key,item);}
      item.element=el;item.bodyEl=bodyEl;
      const r=bodyEl.getBoundingClientRect(),scale=Math.max(34,Math.min(94,r.height*.39));
      const x=r.left-sr.left+r.width*.5,y= h-(r.bottom-sr.top)+3;
      item.root.position.set(x,y,side==="player"?22:0);
      item.root.scale.setScalar(scale);
      item.root.visible=!el.classList.contains("fallen");
      item.root.userData.body.rotation.y=side==="player"?-.16:.16;
      item.root.userData.aura.scale.setScalar(.8+Math.max(0,Math.sin(clock*2+index))*.08);
    });
    for(const [key,item] of fighters){if(!stage.contains(item.element)){scene.remove(item.root);item.root.traverse(o=>{if(o.geometry)o.geometry.dispose();});fighters.delete(key);}}
  }
  let clock=0,lastSync=0,raf=0,disposed=false;
  function frame(t){
    if(disposed)return;raf=requestAnimationFrame(frame);clock=t*.001;
    if(!stage.isConnected||stage.offsetParent===null)return;
    if(t-lastSync>180){sync();lastSync=t;}
    for(const item of fighters.values()){
      const d=item.root.userData,p=d.phase;
      d.body.position.y=Math.sin(clock*2.1+p)*.035;
      d.armL.rotation.z=Math.sin(clock*1.7+p)*.035-.06;
      d.armR.rotation.z=-Math.sin(clock*1.7+p)*.035+.06;
      d.weapon.rotation.z=(d.side==="player"?-.12:.12)+Math.sin(clock*1.4+p)*.035;
      d.aura.material.opacity=.18+.08*(.5+.5*Math.sin(clock*2+p));
      if(item.element.classList.contains("arenaDashToTarget"))d.body.rotation.y+=(d.side==="player"?-.25:.25);
    }
    renderer.render(scene,camera);
  }
  if("ResizeObserver" in window){const resize=new ResizeObserver(()=>{lastSync=0;});resize.observe(stage);}else{window.addEventListener("resize",()=>{lastSync=0;},{passive:true});}
  window.addEventListener("resize",()=>{lastSync=0;},{passive:true});
  window.arena3dStatus="ready";
  window.arena3dRefresh=()=>{lastSync=0;};
  frame(0);
})();