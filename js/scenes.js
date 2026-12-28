/* Procedural original food models, independently rendered with locally bundled Three.js (MIT).
   Static photo by default; the user can enable a scene on demand. */
(() => {
'use strict';
let pending;
function loadThree(){if(window.THREE)return Promise.resolve(window.THREE);if(!pending)pending=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='assets/vendor/three.js';s.onload=()=>window.THREE?resolve(window.THREE):reject(new Error('Three indisponível'));s.onerror=reject;document.head.append(s)});return pending}
const active=new Map(), motion=matchMedia('(prefers-reduced-motion: reduce)');
function startScene(el,T){
 const canvas=el.querySelector('canvas'), renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const s=new T.Scene();s.background=new T.Color('#eadcca');s.fog=new T.Fog('#eadcca',13,35);
 const camera=new T.PerspectiveCamera(35,1,.1,40);camera.position.set(4.8,3.9,6.8);camera.lookAt(0,.67,0);
 s.add(new T.HemisphereLight(0xfff8eb,0x9a6551,.72)); const key=new T.DirectionalLight(0xffe6c5,1.9);key.position.set(-4,6,3);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.bias=-.00015;key.shadow.normalBias=.012;key.shadow.radius=4;s.add(key);const fill=new T.DirectionalLight(0xfff6ec,.65);fill.position.set(4,3,-4);s.add(fill);
 const ground=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0xeadbc3,roughness:.88}));ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;s.add(ground);
 const root=new T.Group();s.add(root);
 const mat=(c,r=.6,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 let seed=371; const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 // A local HDR studio: broad window, gentle overhead reflector and dark warm room.
 // Three prefilters the equirectangular map for roughness-dependent reflections.
 function studioEnvironment(){
   const w=256,h=128,pixels=new Float32Array(w*h*4);
   const lights=[
     {dir:new T.Vector3(-.82,.65,.62).normalize(),power:4.6,width:15,tint:[1,.90,.78]},
     {dir:new T.Vector3(.50,.79,-.48).normalize(),power:2.0,width:10,tint:[.98,.94,.86]},
     {dir:new T.Vector3(.92,.2,.4).normalize(),power:.9,width:9,tint:[1,.97,.93]}
   ];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const theta=(y+.5)/h*Math.PI,phi=(x+.5)/w*Math.PI*2-Math.PI;
     const dx=Math.cos(phi)*Math.sin(theta),dy=Math.cos(theta),dz=Math.sin(phi)*Math.sin(theta);
     const floor=dy<0?.13:.24+.12*dy,rgb=[floor*1.08,floor*.99,floor*.87];
     for(const l of lights){const dot=dx*l.dir.x+dy*l.dir.y+dz*l.dir.z,glow=l.power*Math.exp((dot-1)*l.width);for(let k=0;k<3;k++)rgb[k]+=glow*l.tint[k]}
     const i=(y*w+x)*4;pixels[i]=rgb[0];pixels[i+1]=rgb[1];pixels[i+2]=rgb[2];pixels[i+3]=1;
   }
   const texture=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
   texture.mapping=T.EquirectangularReflectionMapping;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearFilter;texture.needsUpdate=true;return texture;
 }
 s.environment=studioEnvironment();

 // Small tileable color/roughness relief maps built locally, no external HDR or photos.
 function surfaceTexture(kind,dim=256){
   const pixels=new Uint8Array(dim*dim*4),relief=new Uint8Array(dim*dim*4);
   for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
     const u=x/dim*Math.PI*2,v=y/dim*Math.PI*2;
     const broad=Math.sin(u*7+Math.cos(v*5)*1.8)*Math.cos(v*9+Math.sin(u*4)*1.3);
     const medium=Math.sin(u*31+v*17)*Math.cos(v*23-u*11);
     const fine=rand(), grain=rand();
     let color,bump;
     if(kind==='cocoa'){color=208+broad*15+medium*12+(fine-.5)*35;bump=125+medium*18+fine*82;}
     else if(kind==='gold'){color=232+broad*8+(fine-.5)*22;bump=115+medium*20+fine*65;}
     else if(kind==='paper'){color=226+medium*6+(fine-.5)*17;bump=130+(x%3===0?42:0)+fine*28;}
     else if(kind==='linen'){color=224+broad*7+(fine-.5)*10-((x%4===0||y%4===0)?9:0);bump=100+(x%4===0?55:0)+(y%4===0?45:0)+fine*20;}
     else if(kind==='nut'){color=222+broad*15+medium*9+(fine-.5)*27;bump=119+medium*27+fine*66;}
     else {color=235+broad*8+medium*8+(fine-.5)*19;bump=130+medium*15+grain*30;}
     const i=(y*dim+x)*4;for(let k=0;k<3;k++){pixels[i+k]=Math.min(255,Math.max(0,color));relief[i+k]=Math.min(255,Math.max(0,bump));}pixels[i+3]=relief[i+3]=255;
   }
   const make=(buf,srgb)=>{const t=new T.DataTexture(buf,dim,dim,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;};
   return {map:make(pixels,true),bumpMap:make(relief,false)};
 }
 const tex={};const surface=kind=>tex[kind]||(tex[kind]=surfaceTexture(kind));
 function foodMat(color,roughness,kind,bump=.022,metalness=0,clearcoat=0){
   const maps=surface(kind);
   return new T.MeshPhysicalMaterial({color,roughness,metalness,clearcoat,clearcoatRoughness:.36,map:maps.map,bumpMap:maps.bumpMap,bumpScale:bump,envMapIntensity:.95});
 }
 // Soft ambient contact shadows pick out each candy where it meets the plate.
 const shadowTex=(()=>{const d=64,arr=new Uint8Array(d*d*4);for(let y=0;y<d;y++)for(let x=0;x<d;x++){
   const r=Math.hypot((x+.5-d/2)/(d/2),(y+.5-d/2)/(d/2)),a=Math.max(0,1-r*r);const k=(y*d+x)*4;arr[k]=58;arr[k+1]=27;arr[k+2]=15;arr[k+3]=Math.round(190*a*a);}
   const t=new T.DataTexture(arr,d,d,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;})();
 function contactShadow(x,z,rx,rz,y=.014,parent=root,opacity=.5){
   const sh=new T.Mesh(new T.PlaneGeometry(rx*2,rz*2),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
   sh.rotation.x=-Math.PI/2;sh.position.set(x,y,z);parent.add(sh);return sh;
 }
 function mesh(geo,material,x,y,z,parent=root){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 const disk=(r,h,c,y,parent=root)=>mesh(new T.CylinderGeometry(r,r,h,80),mat(c,.63),0,y,0,parent);
 function plate(r=2.15){disk(r,.11,0xf9eee0,-.07);const lip=mesh(new T.TorusGeometry(r-.08,.036,16,96),mat(0xc29963,.35,.2),0,.0,0);lip.rotation.x=Math.PI/2}
 // Custom corrugated surfaces, used by the paper cups and molded pralines.
 // The ring profile is in radius/height coordinates; each ring has a smooth fluted contour.
 function fluted(profile,flutes=20,depth=.055){
  const n=flutes*10,stride=n+1,vertices=[],indices=[],uv=[];
  for(let j=0;j<profile.length;j++){const [r,y]=profile[j];for(let i=0;i<=n;i++){
   const a=i/n*Math.PI*2,t=j/(profile.length-1),rr=r*(1+depth*(.64+.36*Math.sin(t*Math.PI))*Math.cos(a*flutes));vertices.push(rr*Math.cos(a),y,rr*Math.sin(a));uv.push(i/n,t);
  }}
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){
   const a=j*stride+i,b=a+1,c=(j+1)*stride+i,d=c+1;indices.push(a,c,b,b,c,d);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();return geo;
 }
 function smoothProfile(points,subdiv=6){
   const result=[];for(let i=0;i<points.length-1;i++){const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
   for(let j=0;j<subdiv;j++){const t=j/subdiv,t2=t*t,t3=t2*t;result.push(p1.map((_,k)=>Math.max(0,.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3))))}}
   result.push(points.at(-1));return result;
 }
 function wrapper(x,z,r,color=0x4a211b){
   const rings=[[r*.65,.015],[r*.73,.035],[r*.88,.20],[r*.99,.32],[r*.985,.34],[r*.92,.335],[r*.80,.19],[r*.69,.04]];
   const paper=foodMat(color,.89,'paper',.014);paper.side=T.DoubleSide;
   mesh(fluted(rings,24,.07),paper,x,0,z);
 }
 function roundCandy(x,z,r,color,roughness=.65,withCup=true,kind='chocolate'){
  contactShadow(x+.03,z+.02,r*1.05,r*.93,.016,root,.68);
  if(withCup)wrapper(x,z,r);
  const y=r+(withCup?.15:.025);
  const geometry=new T.SphereGeometry(r,56,40),pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   const u=pos.getX(i)/r,v=pos.getY(i)/r,w=pos.getZ(i)/r;
   const ripple=1+.012*Math.sin(u*18+v*7)*Math.cos(w*22-v*10)+.008*Math.sin(w*38+u*12);
   pos.setXYZ(i,pos.getX(i)*ripple,pos.getY(i)*ripple*.96,pos.getZ(i)*ripple);
  }
  geometry.computeVertexNormals();mesh(geometry,foodMat(color,roughness,kind,kind==='cocoa'?.045:.018,0,kind==='chocolate'?.22:0),x,y,z);
  return {x,y,z,r};
 }
 // Distributed coating: a golden-angle pattern avoids bare patches while retaining natural irregularity.
 // Instancing keeps the hundreds of individual pistachio pieces and cocoa grains efficient.
 function coating(c,{palette,count,geo,size,stretch=[1,1,1],roughness=.78,minY=-.60,maxY=1,shadow=false,offset=0,kind='nut'}){
  const inst=new T.InstancedMesh(geo,foodMat(0xffffff,roughness,kind,kind==='nut'?.018:.008),count);
  const dummy=new T.Object3D(),axis=new T.Vector3(0,1,0),direction=new T.Vector3(),color=new T.Color();
  for(let i=0;i<count;i++){
   const v=minY+(maxY-minY)*(i+.5)/count+(rand()-.5)*.035,a=i*2.399963229728653+(rand()-.5)*.19;
   const yy=Math.max(-1,Math.min(1,v)),xz=Math.sqrt(1-yy*yy);
   direction.set(Math.cos(a)*xz,yy,Math.sin(a)*xz);
   const rr=c.r+offset+(rand()-.5)*size*.35, factor=size*(.68+rand()*.65);
   dummy.position.set(c.x+direction.x*rr,c.y+direction.y*rr*.96,c.z+direction.z*rr);
   dummy.quaternion.setFromUnitVectors(axis,direction);dummy.rotateY(rand()*Math.PI*2);dummy.rotateZ((rand()-.5)*.35);
   dummy.scale.set(factor*stretch[0]*(.83+rand()*.34),factor*stretch[1]*(.8+rand()*.4),factor*stretch[2]*(.8+rand()*.4));
   dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
   color.setHex(palette[Math.floor(rand()*palette.length)]);color.multiplyScalar(.82+rand()*.28);inst.setColorAt(i,color);
  }
  inst.castShadow=shadow;inst.receiveShadow=true;root.add(inst);
 }
 // Chopped pistachio has irregular rounded fracture surfaces, not uniform facets.
 function nutGeometry(){const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*4+y*6)*Math.cos(z*5-x*2)+.09*Math.sin(z*8+y*3);
   p.setXYZ(i,x*f,y*f*(.92+.08*Math.cos(x*5)),z*f);
 }g.computeVertexNormals();
 // Blend true fracture-plane normals with radial ones: edges keep their shape,
 // while softened corners catch the light like chopped kernels, rather than flat facets.
 const n=g.attributes.normal;
 for(let i=0;i<p.count;i++){
   const radial=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)).normalize();
   const face=new T.Vector3(n.getX(i),n.getY(i),n.getZ(i));
   face.lerp(radial,.66).normalize();n.setXYZ(i,face.x,face.y,face.z);
 }
 return g;}
 const nutGeo=nutGeometry(),chipGeo=new T.IcosahedronGeometry(1,0),crumbGeo=new T.IcosahedronGeometry(1,0);
 function pistachio(x,z,r=.49){
  const c=roundCandy(x,z,r,0x676436,.74,true,'nut');
  coating(c,{palette:[0x566325,0x76802d,0x9b9633,0xb9a347,0x8c873b,0x84643c,0x68492e,0xc5b66d],count:382,geo:nutGeo,size:.085,stretch:[1,.68,.91],offset:.010,shadow:true});
  coating(c,{palette:[0x7d8939,0xb9b34b,0xcbbc69,0x7b7041,0x5f572d],count:200,geo:chipGeo,size:.043,stretch:[1,.43,.8],offset:.018});
 }
 function cocoa(x,z,r=.48){
  const c=roundCandy(x,z,r,0x744322,.96,false,'cocoa');
  coating(c,{palette:[0x6a3c23,0x81512d,0x955c36,0x704123,0x542c1b],count:950,geo:crumbGeo,size:.012,stretch:[1,.4,.9],roughness:.99,minY:-.9,offset:.005,kind:'cocoa'});
 }
 function chocolateNuts(x,z,r=.48){
  const c=roundCandy(x,z,r,0x4c2519,.37,false);
  coating(c,{palette:[0x85943c,0xb9ad5d,0xa68b4d,0x7d7c38],count:95,geo:nutGeo,size:.067,stretch:[.95,.58,.8],minY:.48,offset:.009,shadow:true});
 }
 function molded(x,z,r=.46,h=.76){
   contactShadow(x+.025,z+.02,r*1.16,r*1.02,.016,root,.65);
   const profile=smoothProfile([[r*.86,.022],[r*.98,.04],[r,.12],[r*.98,h*.31],[r*.88,h*.53],[r*.69,h*.76],[r*.43,h*.94],[r*.16,h*.99],[.001,h]],5);
   const gold=foodMat(0xc18e35,.38,'gold',.017,.72,.16);gold.side=T.DoubleSide;
   mesh(fluted(profile,14,.083),gold,x,0,z);
 }
 function servingPlate(){
   // Rounded ceramic profile with a low foot and a fine metallic rim.
   const pts=[[0,-.095],[1.62,-.095],[1.87,-.11],[2.22,-.075],[2.42,.022],[2.445,.074],[2.40,.12],[2.30,.10],[2.16,.035],[1.82,.002],[0,.002]];
   mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),128),Object.assign(foodMat(0xf6ebd9,.35,'ceramic',.009,0,.25),{side:T.DoubleSide}),0,0,0);
   const rim=mesh(new T.TorusGeometry(2.408,.023,12,128),foodMat(0xbb965c,.34,'gold',.005,.62,.18),0,.09,0);rim.rotation.x=Math.PI/2;
 }
 function looseNut(x,z,ry,color){
   const m=mesh(new T.SphereGeometry(.14,28,18),foodMat(color,.76,'nut',.018),x,.066,z);m.scale.set(1,.40,.58);m.rotation.y=ry;
 }
 function berry(x,y,z,parent=root){const m=mesh(new T.SphereGeometry(.105,18,14),mat(0xbb1e1f,.42),x,y,z,parent);m.scale.set(.9,1.15,.9);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const leaf=mesh(new T.SphereGeometry(.05,10,6),mat(0x477544),x+Math.cos(a)*.04,y+.09,z+Math.sin(a)*.04,parent);leaf.scale.set(1,.2,.4);leaf.rotation.y=a}}
 let layerObjects=[];
 if(el.dataset.scene==='sweets'){
   servingPlate();
   // Arrange the same distinct styles as the reference platter:
   // pistachio in folded paper cups, cocoa-dusted truffles and golden molded shells.
   pistachio(-.98,.77,.52);
   pistachio(-.80,-.48,.50);
   pistachio(.17,1.18,.48);
   molded(1.22,.62,.48,.79);
   molded(.97,-.64,.44,.72);
   molded(-.02,-1.33,.44,.75);
   cocoa(-1.22,-1.35,.42);
   cocoa(1.32,-1.47,.42);
   chocolateNuts(.22,-.18,.45);
   looseNut(-.64,1.77,.8,0xa9a052);looseNut(.68,1.75,-.3,0x9aa443);
   looseNut(1.60,1.1,1.5,0xc0935b);looseNut(-1.72,.35,-.2,0xbda766);
   // A closer crop fills the arch like the original photograph, while allowing orbit.
   camera.position.set(4.8,4.1,7.5);camera.lookAt(0,.36,0);camera.zoom=1.47;
   // Linen under the platter: small folds rise around the edges but stay flat beneath the plate.
   ground.geometry.dispose();
   const cloth=new T.PlaneGeometry(24,24,110,110),clothPositions=cloth.attributes.position;
   for(let i=0;i<clothPositions.count;i++){
     const x=clothPositions.getX(i),z=clothPositions.getY(i),d=Math.hypot(x,z),edge=Math.min(1,Math.max(0,(d-2.48)/2.4));
     const fold=edge*(.09*Math.sin(x*2.5+z*.42)+.045*Math.cos(z*4.1+x*.85)+.03*Math.cos(x*5-z*.4));
     clothPositions.setZ(i,fold);
   }
   cloth.computeVertexNormals();ground.geometry=cloth;ground.material=foodMat(0xeee1cb,.94,'linen',.019);
   ground.material.map.repeat.set(80,80);ground.material.bumpMap.repeat.set(80,80);
   contactShadow(.18,.12,2.78,2.55,-.14,s,.60);
   // A burgundy satin ribbon in the distant background, separate from the rotating plate.
   const ribbonPath=new T.CatmullRomCurve3([new T.Vector3(-3.6,-.07,1.9),new T.Vector3(-3.2,.08,.3),new T.Vector3(-2.7,.22,-.9),new T.Vector3(-1.55,.28,-2.6),new T.Vector3(.1,.09,-3.2),new T.Vector3(2.35,-.07,-3.5)]);
   const rv=[],ri=[],ruv=[],steps=114;
   for(let i=0;i<=steps;i++){
     const t=i/steps,pt=ribbonPath.getPoint(t),dir=ribbonPath.getTangent(t),across=new T.Vector3(-dir.z,0,dir.x).normalize();
     for(let j=0;j<5;j++){const u=j/4-.5;rv.push(pt.x+across.x*u*.47,pt.y+.12*Math.sin(t*Math.PI*5)*u+.028*Math.cos(u*Math.PI),pt.z+across.z*u*.47);ruv.push(t,j/4);}
   }
   for(let i=0;i<steps;i++)for(let j=0;j<4;j++){const a=i*5+j;ri.push(a,a+5,a+1,a+1,a+5,a+6)}
   const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(rv,3));rg.setAttribute('uv',new T.Float32BufferAttribute(ruv,2));rg.setIndex(ri);rg.computeVertexNormals();
   const satin=foodMat(0x781e28,.47,'paper',.008,.05,.28);satin.side=T.DoubleSide;
   mesh(rg,satin,0,0,0,s);
 }else if(el.dataset.scene==='cake'){
   plate(1.9);
   const layers=[[.28,0xc19b69],[.12,0xf8ead8],[.26,0xcfab7a],[.12,0x9a3b35],[.28,0xc19b69],[.15,0xf9edde]];
   let y=.03;
   layers.forEach(([h,c],i)=>{const group=new T.Group();root.add(group);group.position.y=y+h/2;disk(1.39,h,c,0,group);const rim=mesh(new T.TorusGeometry(1.36,.025,12,72),mat(c),0,h/2,0,group);rim.rotation.x=Math.PI/2;layerObjects.push({group,base:group.position.y,i});y+=h;});
   const top=layerObjects.at(-1).group;for(let i=0;i<10;i++){const a=i*Math.PI*2/10;berry(Math.cos(a)*.99,.18,Math.sin(a)*.99,top);}
   camera.position.set(4.5,3.4,6.2);camera.lookAt(0,.85,0);
 }else{
   plate(1.65);
   const glassProfile=[new T.Vector2(.55,.08),new T.Vector2(.68,.17),new T.Vector2(.78,1.53),new T.Vector2(.78,1.59),new T.Vector2(.73,1.59),new T.Vector2(.72,1.51),new T.Vector2(.61,.2),new T.Vector2(.55,.15)];
   const glass=mesh(new T.LatheGeometry(glassProfile,80),new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.25,roughness:.06,metalness:.02,side:T.DoubleSide,depthWrite:false}),0,0,0);glass.castShadow=false;glass.renderOrder=4;
   const strata=[[.21,0xa66e39],[.27,0xf7ebcb],[.17,0xba282d],[.34,0xf6e7cc],[.14,0xe24c4e],[.22,0xffeee0]];
   let y=.17;strata.forEach(([h,c])=>{let r=.56+(y/1.7)*.13;mesh(new T.CylinderGeometry(r+.025,r,h,64),mat(c,.58),0,y+h/2,0);y+=h;});
   const lip=mesh(new T.TorusGeometry(.763,.025,16,80),mat(0xf6f0df,.12,.15),0,1.59,0);lip.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const a=i*2*Math.PI/5;berry(Math.cos(a)*.39,y+.05,Math.sin(a)*.39)}
   camera.position.set(3.6,2.7,5.1);camera.lookAt(0,.8,0);
 }
 let angle=0,tilt=0,target=0,drag=false,last=0,visible=true,enabled=true,raf=0;function resize(){const rect=el.getBoundingClientRect();if(!rect.width||!rect.height)return;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;if(el.dataset.scene==='sweets'){camera.fov=camera.aspect<.9?Math.min(51,35*.9/camera.aspect):35;camera.zoom=camera.aspect<.9?1.25:1.47;}camera.updateProjectionMatrix();renderOnce()}
 function renderOnce(){root.rotation.y=angle;renderer.render(s,camera)}
 function frame(){raf=0;if(!enabled||!visible)return;angle+= (target-angle)*.09;root.rotation.y=angle;root.rotation.x=tilt; if(layerObjects.length){const r=el.getBoundingClientRect(),progress=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));layerObjects.forEach(o=>o.group.position.y=o.base+(motion.matches?0:Math.sin(progress*Math.PI)*o.i*.07));}renderer.render(s,camera);if(!motion.matches&&!drag)target+=.0015;if(!motion.matches||drag||Math.abs(target-angle)>.001)raf=requestAnimationFrame(frame)}
 const begin=()=>{if(!raf&&enabled&&visible)raf=requestAnimationFrame(frame)};
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting; if(visible)begin();else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:.05});io.observe(el);
 const ro=new ResizeObserver(resize);ro.observe(el);
 canvas.addEventListener('pointerdown',e=>{drag=true;last=e.clientX;try{canvas.setPointerCapture(e.pointerId)}catch{}});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;target+=(e.clientX-last)*.01;last=e.clientX;begin()});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>{drag=false});
 el.addEventListener('keydown',e=>{if(!enabled||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();target+=(e.key==='ArrowLeft'?-.22:.22);begin()});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();enabled=false;el.classList.remove('active');const b=el.querySelector('.scene-control');b.textContent='3D indisponível';b.disabled=true;if(raf)cancelAnimationFrame(raf)});
 resize();begin();return {toggle(v){enabled=v;if(v){resize();begin()}else if(raf){cancelAnimationFrame(raf);raf=0}}};
}
document.querySelectorAll('.scene').forEach(el=>{const button=el.querySelector('.scene-control');button.addEventListener('click',async()=>{if(el.classList.contains('active')){el.classList.remove('active');active.get(el)?.toggle(false);button.textContent='Explorar 3D ↗';button.setAttribute('aria-pressed','false');return}button.disabled=true;button.textContent='Carregando…';try{const T=await loadThree();if(!active.has(el))active.set(el,startScene(el,T));el.classList.add('active');active.get(el).toggle(true);button.textContent='Voltar à foto';button.setAttribute('aria-pressed','true');button.disabled=false;}catch{el.classList.remove('active');button.textContent='3D indisponível';button.disabled=true;}})});
})();
