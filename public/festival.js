import * as THREE from './vendor/three.module.min.js'

const $=selector=>document.querySelector(selector)
const canvas=$('#world'), stage=$('#stage')
const logo=$('.brand img')
async function restoreLogo(){
  try{const response=await fetch(logo.getAttribute('src'));if(response.ok)logo.src=URL.createObjectURL(new Blob([await response.text()],{type:'image/svg+xml'}))}catch{}
}
if(logo.complete&&!logo.naturalWidth)restoreLogo();else logo.addEventListener('error',restoreLogo,{once:true})
const scenes={
  christmas:{index:'01',name:'圣诞雪村',en:'CHRISTMAS VILLAGE',date:'12.24 · CHRISTMAS EVE',title:'等一场小雪',story:'围着亮起来的圣诞树，把礼物一件件摆好。摇一摇雪村，让雪花再下一次。',primary:'摇一摇雪景',secondary:'切换彩灯',icons:['❄','✦'],hint:'点击树下的礼物，发现一句祝福。'},
  newyear:{index:'02',name:'跨年零点',en:'THE MIDNIGHT CITY',date:'12.31 · NEW YEAR’S EVE',title:'零点的天空',story:'站在熟悉的小城，数完最后几个数字。当烟花升到夜空，就把新一年的愿望交给它。',primary:'开始倒计时',secondary:'放一束烟花',icons:['◷','✺'],hint:'点击河边的烟花筒，也可以点亮夜空。'},
  spring:{index:'03',name:'小时候的春节',en:'THE OLD COURTYARD',date:'LUNAR NEW YEAR · 故乡',title:'回到那座小院',story:'砖墙、红灯笼、门上的福字，还有快吃完年夜饭就迫不及待想放的鞭炮。院子外，雪还在轻轻地下。',primary:'放鞭炮',secondary:'点亮红灯笼',icons:['✷','福'],hint:'点击院门、灯笼、红鞭炮和红包，找回过年的记忆。'}
}
let renderer
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}
catch{ $('#fallback').hidden=false; document.querySelectorAll('.actions button,.stage-tools button,.scene-tab').forEach(button=>button.disabled=true) }
if(renderer) initialize(renderer)

function initialize(renderer){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.toneMapping=THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.25
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(38,1,.1,100)
  const ambient=new THREE.HemisphereLight('#c8e9ff','#755047',2.1)
  const key=new THREE.DirectionalLight('#ffe5bd',3.3)
  key.position.set(-5,10,7); key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:25})
  key.shadow.normalBias=.035
  const fill=new THREE.DirectionalLight('#8bb9ff',1.5); fill.position.set(6,5,-5)
  scene.add(ambient,key,fill)
  const groups={}, clickable=[], lightSets={christmas:[],spring:[]}
  const palette={snow:0xe3f1ed,ice:0x83b8be,wood:0x734133,green:0x23604c,red:0xc33837,gold:0xf4bb5b}
  const materials=new Map()
  const mat=(color,emissive=false)=>{
    const id=`${color}/${emissive}`
    if(!materials.has(id)) materials.set(id,new THREE.MeshStandardMaterial({color,roughness:.74,emissive:emissive?color:0,emissiveIntensity:emissive?1.7:0}))
    return materials.get(id)
  }
  const geometry={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,18,12),cone:new THREE.ConeGeometry(1,1,12),cylinder:new THREE.CylinderGeometry(1,1,1,48)}
  function mesh(parent,type,color,x,y,z,sx,sy,sz,glow=false){
    const object=new THREE.Mesh(geometry[type],mat(color,glow)); object.position.set(x,y,z); object.scale.set(sx,sy,sz); object.castShadow=!glow; object.receiveShadow=true; parent.add(object); return object
  }
  const box=(p,c,x,y,z,w,h,d,g)=>mesh(p,'box',c,x,y,z,w,h,d,g)
  const ball=(p,c,x,y,z,r,g)=>mesh(p,'sphere',c,x,y,z,r,r,r,g)
  const cone=(p,c,x,y,z,r,h)=>mesh(p,'cone',c,x,y,z,r,h,r)
  const cylinder=(p,c,x,y,z,r,h)=>mesh(p,'cylinder',c,x,y,z,r,h,r)
  function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
  function action(object,name){object.userData.action=name;clickable.push(object);return object}
  function platform(parent,color,trim){
    cylinder(parent,0x142a2a,0,-.5,0,3.46,.48)
    cylinder(parent,trim,0,-.245,0,3.53,.08)
    cylinder(parent,color,0,-.1,0,3.48,.25)
    const ring=new THREE.Mesh(new THREE.TorusGeometry(3.37,.028,8,96),mat(trim));ring.rotation.x=Math.PI/2;ring.position.y=.035;parent.add(ring)
  }
  function pine(parent,x,z,height=1.6,decorated=false){
    const tree=group(parent,x,0,z); cylinder(tree,0x73513a,0,.23,0,.13,.46)
    for(let i=0;i<4;i++){
      const radius=height*(.3-i*.057),y=height*(.30+i*.205)
      cone(tree,0x235b47,0,y,0,radius,height*.52)
      cone(tree,palette.snow,0,y+height*.07,0,radius*.81,height*.40)
    }
    if(decorated){
      for(let i=0;i<34;i++){
        const t=i/34,angle=t*Math.PI*12,radius=height*(.29*(1-t)+.04)
        const colors=[0xffb558,0xf35d75,0x78e3c1,0x91cafb]
        const light=ball(tree,colors[i%4],Math.cos(angle)*radius,height*(.27+t*.68),Math.sin(angle)*radius,.055,true)
        light.material=light.material.clone();lightSets.christmas.push(light.material)
      }
      const star=new THREE.Shape()
      for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.11:.27;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?star.lineTo(x,y):star.moveTo(x,y)}star.closePath()
      const starMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(star,{depth:.05,bevelEnabled:false}),mat(palette.gold,true));starMesh.position.set(0,height*1.12,0);tree.add(starMesh)
      action(tree,'tree')
    }
    return tree
  }
  function cabin(parent,x,z,width,height,rotation=0,spring=false){
    const house=group(parent,x,0,z);house.rotation.y=rotation
    box(house,spring?0x8e5c48:0xb68061,0,height/2,0,width,height,width*.8)
    const roofColor=spring?0x34383b:0x77453e
    for(const side of [-1,1]){
      const roof=box(house,roofColor,side*width*.26,height+width*.20,0,width*.67,.15,width*.99); roof.rotation.z=side*-.58
      const snow=box(house,palette.snow,side*width*.26,height+width*.20+.084,0,width*.66,.075,width*.97);snow.rotation.z=side*-.58
    }
    box(house,0x4c3027,0,.31,width*.406,.26,.62,.045)
    for(const side of [-1,1]){
      const wx=side*width*.30,wy=height*.60
      box(house,0x50372d,wx,wy,width*.41,.34,.36,.045)
      box(house,0xffbf6e,wx,wy,width*.44,.25,.27,.025,true)
      box(house,0x694536,wx,wy,width*.46,.035,.29,.025)
      box(house,0x694536,wx,wy,width*.46,.27,.035,.025)
    }
    box(house,0x62493d,width*.27,height+width*.48,-width*.17,.18,.43,.21)
    return house
  }
  function gift(parent,x,z,color,angle=0){
    const g=group(parent,x,.02,z);g.rotation.y=angle
    box(g,color,0,.19,0,.45,.38,.43);box(g,palette.gold,0,.2,0,.09,.39,.445);box(g,palette.gold,0,.40,0,.46,.035,.09)
    for(const side of [-1,1]){const ribbon=mesh(g,'sphere',palette.gold,side*.10,.46,0,.11,.035,.06);ribbon.rotation.z=side*-.4}
    return action(g,'gift')
  }
  function lantern(parent,x,y,z){
    const g=group(parent,x,y,z)
    const shade=mesh(g,'sphere',0xc32b22,0,0,0,.21,.26,.21,true);shade.material=shade.material.clone();shade.material.emissiveIntensity=.65;lightSets.spring.push(shade.material)
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4;const rib=new THREE.Mesh(new THREE.TorusGeometry(.205,.012,6,28),mat(0xffb657));rib.rotation.y=t;rib.scale.y=1.23;g.add(rib)
    }
    cylinder(g,palette.gold,0,.25,0,.11,.06);cylinder(g,palette.gold,0,-.25,0,.11,.055);cylinder(g,0xe8ac51,0,-.38,0,.018,.18)
    return action(g,'lantern')
  }
  function sign(parent,text,x,y,z,width,height,flower=false){
    const c=document.createElement('canvas');c.width=512;c.height=256
    const ctx=c.getContext('2d');ctx.fillStyle=flower?'#b42327':'#102d34';ctx.fillRect(0,0,512,256)
    ctx.strokeStyle='#f6c475';ctx.lineWidth=7;ctx.strokeRect(10,10,492,236)
    ctx.font=`bold ${flower?145:102}px Georgia, Microsoft YaHei, serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffe2a2';ctx.fillText(text,256,132)
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace
    const object=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));object.position.set(x,y,z);parent.add(object);return object
  }
  function path(parent,x,z,angle,length){const p=box(parent,0xb6d0cc,x,.035,z,.55,.04,length);p.rotation.y=angle}
  function christmas(){
    const g=group(scene);platform(g,palette.snow,0x7eaaa8)
    path(g,0,1.27,0,2.9);pine(g,0,-.2,2.9,true)
    cabin(g,-1.77,-1.1,1.25,1.08,.16);cabin(g,1.74,-1.34,1.08,.91,-.22)
    for(const [x,z,h] of [[-2.5,.25,1.45],[2.55,.18,1.6],[-.9,-2.5,1.5],[1.05,-2.55,1.25],[-2.35,-1.5,1.3]])pine(g,x,z,h)
    gift(g,-.8,.75,0xc6424d,.15);gift(g,.76,.85,0x448f8e,-.2);gift(g,1.05,.28,0xdba64e,.35)
    const snowman=group(g,-1.65,1.9);ball(snowman,palette.snow,0,.32,0,.34);ball(snowman,palette.snow,0,.81,0,.25);cylinder(snowman,0x273536,0,1.04,0,.29,.07);cylinder(snowman,0x273536,0,1.17,0,.17,.23)
    for(const side of [-1,1])ball(snowman,0x293a38,side*.09,.87,.21,.035)
    const nose=cone(snowman,0xe88443,0,.80,.27,.06,.18);nose.rotation.x=Math.PI/2
    cylinder(snowman,0xd14b46,0,.61,0,.25,.09)
    sign(g,'NOËL',0,-.42,3.47,1.15,.35)
    return g
  }
  function building(parent,x,z,width,height,depth,color){
    const b=group(parent,x,0,z);box(b,color,0,height/2,0,width,height,depth);box(b,0x93adbf,0,height+.035,0,width*1.06,.07,depth*1.06)
    for(let row=.3;row<height-.09;row+=.31)for(let col=-width/2+.17;col<width/2-.07;col+=.25){
      if(Math.random()>.2)box(b,Math.random()>.75?0x98d0ed:0xffc46e,col,row,depth*.504,.105,.15,.02,true)
    }
    return b
  }
  function tube(parent,x,z){const g=group(parent,x,.02,z);cylinder(g,0x993935,0,.25,0,.14,.5);cylinder(g,palette.gold,0,.51,0,.15,.045);cylinder(g,0x241c23,0,.54,0,.08,.03);return action(g,'firework')}
  function newyear(){
    const g=group(scene);platform(g,0x6b9caa,0xb0bfcb)
    const water=box(g,0x235471,0,.05,.2,5.7,.06,1.5);water.material=water.material.clone();water.material.roughness=.28;water.material.metalness=.32
    for(let i=0;i<20;i++){const line=box(g,i%2?0x8ebdc8:0x426e8b,(Math.random()-.5)*4.5,.092,.2+(Math.random()-.5)*1.1,.20+Math.random()*.55,.009,.025);line.material=mat(i%2?0x8ebdc8:0x426e8b,true)}
    const rows=[[-2.13,-1.25,.65,1.43],[-1.35,-1.65,.69,2.16],[-.45,-2,.76,1.65],[.53,-1.75,.81,2.53],[1.51,-1.45,.75,1.93],[2.36,-.92,.57,1.35]]
    rows.forEach(([x,z,w,h],i)=>building(g,x,z,w,h,.65,[0x455f74,0x54758a,0x3b5068][i%3]))
    const tower=group(g,0,0,-.92);box(tower,0xb79c83,0,1.05,0,.55,2.1,.55);cone(tower,0x31475c,0,2.37,0,.43,.63);ball(tower,palette.gold,0,2.75,0,.09,true)
    const clock=mesh(tower,'cylinder',0xffd68a,0,1.87,.29,.19,.035,.19,true);clock.rotation.x=Math.PI/2
    box(tower,0x443a34,0,1.93,.315,.022,.12,.02);const hand=box(tower,0x443a34,-.045,1.9,.315,.11,.022,.02);hand.rotation.z=-.55
    for(const z of [-.35,1.06])box(g,0x718da0,0,.11,z,5.3,.12,.24)
    for(const x of [-2.1,-.4,1.5,2.25]){const pole=group(g,x,.15,1.1);cylinder(pole,0x374b57,0,.35,0,.025,.7);ball(pole,0xffd486,0,.73,0,.075,true)}
    for(const x of [-.6,.1,.8])tube(g,x,1.95)
    sign(g,'00:00',0,-.42,3.47,1.25,.35)
    return g
  }
  function spring(){
    const g=group(scene);platform(g,0xe5e9e2,0xc2a17a)
    box(g,0xb2a193,0,.04,-.15,4.9,.08,3.4)
    for(let x=-2.2;x<2.3;x+=.55)for(let z=-1.6;z<1.5;z+=.40)box(g,((Math.round((x+z)*10)%3)===0?0x9f9085:0xb9aea1),x,.09,z,.51,.035,.36)
    const main=cabin(g,0,-1.4,2.2,1.35,0,true)
    box(main,0xa62f2c,-.23,.55,.91,.12,.92,.045);box(main,0xa62f2c,.23,.55,.91,.12,.92,.045)
    sign(main,'福',0,.98,.93,.31,.31,true);action(main,'door')
    sign(main,'迎春',-.39,.56,.91,.16,.75,true);sign(main,'纳福',.39,.56,.91,.16,.75,true)
    for(const x of [-2.18,2.18]){box(g,0x97756a,x,.45,-.05,.23,.9,2.5);box(g,0x45454a,x,.96,-.05,.32,.14,2.56)}
    for(const x of [-1.6,1.6]){box(g,0x82675b,x,.65,1.1,.30,1.3,.30);box(g,0xc1b0a0,x,1.33,1.1,.42,.11,.42);lantern(g,x,1.05,1.42)}
    lantern(g,-.85,1.52,-.25);lantern(g,.85,1.52,-.25)
    const table=group(g,-1.12,.12,.42);cylinder(table,0x8b4e36,0,.33,0,.41,.10);cylinder(table,0x694735,0,.13,0,.10,.26)
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5;const bowl=cylinder(table,0xf4e6c7,Math.cos(a)*.23,.41,Math.sin(a)*.23,.10,.045);bowl.material=mat(0xf4e6c7);ball(table,0xe39568,Math.cos(a)*.23,.45,Math.sin(a)*.23,.055)}
    const crackers=group(g,.97,.13,.92)
    for(let row=0;row<3;row++)for(let col=0;col<5;col++){
      const cracker=cylinder(crackers,0xe43c30,(col-2)*.13,.10+row*.055,(row-1)*.16,.064,.29);cracker.rotation.z=Math.PI/2;cracker.rotation.y=.3
    }
    action(crackers,'crackers')
    const envelope=group(g,-.42,.13,1.34);const paper=box(envelope,0xba2b2d,0,.04,0,.27,.075,.43);paper.rotation.y=.32;const seal=cylinder(envelope,0xffc568,0,.085,0,.052,.015);seal.material=mat(0xffc568,true);action(envelope,'envelope')
    pine(g,-2.65,-.9,1.3);pine(g,2.65,-1,1.6)
    sign(g,'新春',0,-.42,3.47,1.15,.35,true)
    return g
  }
  groups.christmas=christmas();groups.newyear=newyear();groups.spring=spring()
  // Weather and celebration particles are real 3D points, independent of the camera.
  const snowCount=520, snowPositions=new Float32Array(snowCount*3), snowSpeeds=[]
  for(let i=0;i<snowCount;i++){
    snowPositions[i*3]=(Math.random()-.5)*8;snowPositions[i*3+1]=Math.random()*6;snowPositions[i*3+2]=(Math.random()-.5)*8;snowSpeeds.push(.25+Math.random()*.48)
  }
  const snowGeometry=new THREE.BufferGeometry();snowGeometry.setAttribute('position',new THREE.BufferAttribute(snowPositions,3))
  const sprite=document.createElement('canvas');sprite.width=sprite.height=32
  const spriteContext=sprite.getContext('2d'),glow=spriteContext.createRadialGradient(16,16,0,16,16,16)
  glow.addColorStop(0,'#fff');glow.addColorStop(.3,'#ffffffdd');glow.addColorStop(1,'#ffffff00');spriteContext.fillStyle=glow;spriteContext.fillRect(0,0,32,32)
  const particleTexture=new THREE.CanvasTexture(sprite)
  const snow=new THREE.Points(snowGeometry,new THREE.PointsMaterial({color:0xf4ffff,map:particleTexture,size:.075,transparent:true,opacity:.85,depthWrite:false}));snow.frustumCulled=false;scene.add(snow)
  const fireworks=[], colors=[0xffc766,0xff6f83,0x82d9ff,0xa6f4d1,0xe0a9ff]
  function burst(x,y,z,color,count=100,speed=1.5,gravity=.6){
    const position=new Float32Array(count*3),velocity=new Float32Array(count*3)
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,h=Math.random()*2-1,r=Math.sqrt(1-h*h),v=speed*(.86+Math.random()*.28)
      position.set([x,y,z],i*3);velocity.set([r*Math.cos(a)*v,h*v,r*Math.sin(a)*v],i*3)
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(position,3))
    const trailPositions=new Float32Array(count*6)
    const trailGeo=new THREE.BufferGeometry();trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPositions,3))
    const trailMaterial=new THREE.LineBasicMaterial({color,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false})
    const trails=new THREE.LineSegments(trailGeo,trailMaterial);trails.frustumCulled=false;scene.add(trails)
    const m=new THREE.PointsMaterial({color,map:particleTexture,size:.19,transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})
    const points=new THREE.Points(geo,m);points.frustumCulled=false;scene.add(points);fireworks.push({points,trails,trailPositions,position,velocity,age:0,duration:2.05,gravity})
  }
  function disposeBurst({points,trails}){
    scene.remove(points,trails);points.geometry.dispose();points.material.dispose();trails.geometry.dispose();trails.material.dispose()
  }
  const rockets=[]
  function launch(x=(Math.random()-.5)*3.8,z=-.35,color=colors[Math.floor(Math.random()*colors.length)]){
    const r=ball(scene,color,x,.45,z,.055,true);r.castShadow=false;rockets.push({mesh:r,target:3.2+Math.random()*.65,color,age:0})
  }
  const scheduled=[]
  function later(callback,delay){const id=setTimeout(()=>{scheduled.splice(scheduled.indexOf(id),1);callback()},delay);scheduled.push(id)}
  function cleanup(){
    scheduled.splice(0).forEach(clearTimeout)
    fireworks.splice(0).forEach(disposeBurst)
    rockets.splice(0).forEach(({mesh})=>scene.remove(mesh))
  }
  let mode='christmas',angle=.34,elevation=.46,distance=11.7,snowStorm=0,shaking=0,lightMode=0,lanternsOn=true,countdown=false
  const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const setStatus=text=>$('#status').textContent=text
  const buttonText=(button,text,icon)=>{button.replaceChildren(document.createTextNode(text),Object.assign(document.createElement('span'),{textContent:icon}))}
  function resetView(){angle=.27;elevation=.48;distance=stage.clientWidth<480?14.7:mode==='newyear'?12.7:12.3}
  function changeMode(next){
    cleanup();groups[mode].rotation.z=0;mode=next;countdown=false;shaking=0;snowStorm=0;resetView();renderer.shadowMap.needsUpdate=true
    for(const [name,g] of Object.entries(groups))g.visible=name===mode
    stage.dataset.scene=mode; snow.visible=mode!=='newyear'
    const data=scenes[mode]
    $('#scene-index').textContent=data.index+' / 03';$('#scene-name').textContent=data.name;$('#scene-en').textContent=data.en
    $('#scene-date').textContent=data.date;$('#scene-title').textContent=data.title;$('#scene-story').textContent=data.story
    buttonText($('#primary-action'),data.primary,data.icons[0]);buttonText($('#secondary-action'),mode==='spring'?(lanternsOn?'熄灭红灯笼':'点亮红灯笼'):data.secondary,data.icons[1])
    $('#primary-action').disabled=false;setStatus(data.hint)
    document.querySelectorAll('.scene-tab').forEach(b=>{const selected=b.dataset.scene===mode;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))})
    if(mode==='newyear'&&!prefersReduced)later(()=>{launch(-1.5);launch(1.3)},350)
  }
  function shake(){snowStorm=3;shaking=prefersReduced?0:1.2;setStatus('雪花纷纷落下。愿你身边总有暖暖的灯光。')}
  function lights(){
    lightMode=(lightMode+1)%3
    lightSets.christmas.forEach((m,i)=>{m.emissiveIntensity=lightMode===1?3:lightMode===2?(i%2?1:.1):1.7})
    setStatus(['圣诞树恢复了温柔的彩光。','彩灯亮起来了，圣诞快乐！','彩灯变成了星星般的微光。'][lightMode])
  }
  // 60 秒跨年倒计时：基于真实时间（Date.now），不依赖定时器累计误差
  const cdBox=document.createElement('div');cdBox.className='countdown-overlay';cdBox.hidden=true;cdBox.setAttribute('aria-hidden','true')
  stage.appendChild(cdBox)
  let cdTimer=0,cdEnd=0
  const nextMidnight=()=>{const d=new Date();return new Date(d.getFullYear()+1,0,1).getTime()}
  function finishCountdown(){
    clearInterval(cdTimer);cdTimer=0;cdBox.hidden=true;countdown=false;$('#primary-action').disabled=false
    if(mode!=='newyear')return
    setStatus('新年快乐！愿来年有惊喜、有温暖，也有想见的人。')
    for(let i=0;i<12;i++)later(()=>launch((Math.random()-.5)*4),i*180)
  }
  function tickCountdown(){
    if(mode!=='newyear'){clearInterval(cdTimer);cdTimer=0;cdBox.hidden=true;countdown=false;return}
    const left=Math.max(0,Math.ceil((cdEnd-Date.now())/1000))
    if(left<=0)return finishCountdown()
    cdBox.textContent=left;cdBox.hidden=false
    setStatus(`距离新年还有 ${left} 秒`)
    if(left<=10&&!prefersReduced)cdBox.classList.remove('pulse'),void cdBox.offsetWidth,cdBox.classList.add('pulse')
  }
  function startCountdown(end){
    if(countdown)return
    clearInterval(cdTimer);countdown=true;cdEnd=end;$('#primary-action').disabled=true
    tickCountdown();cdTimer=setInterval(tickCountdown,200)
  }
  // 点击按钮：从现在起真实计时 60 秒
  function countdownShow(){startCountdown(Date.now()+60000)}
  // 真实跨年：距下一个 1 月 1 日 0 点不足 60 秒时，在跨年场景自动开始
  setInterval(()=>{if(mode==='newyear'&&!countdown&&nextMidnight()-Date.now()<=60000)startCountdown(nextMidnight())},500)
  function firecracker(){
    setStatus('噼里啪啦！新年大吉，岁岁平安。')
    for(let i=0;i<8;i++)later(()=>{burst(.9+(Math.random()-.5)*.6,.35+Math.random()*.35,.9,palette.gold,40,1.15,1.4);if(i%2)burst(1,.5,.9,0xf04a36,24,.7,.8)},i*115)
  }
  function toggleLanterns(){
    lanternsOn=!lanternsOn;lightSets.spring.forEach(m=>m.emissiveIntensity=lanternsOn?.65:0)
    buttonText($('#secondary-action'),lanternsOn?'熄灭红灯笼':'点亮红灯笼','福');setStatus(lanternsOn?'院子亮了，家里的人都在等你吃团圆饭。':'灯笼暂时熄了，晚风还是从前的味道。')
  }
  const giftMessages=['愿你每个冬天都被温柔以待。','愿新的一年有许多值得记下的小事。','这一份礼物，送给仍然相信美好的人。']
  let giftIndex=0
  function interact(name){
    if(name==='gift'){setStatus(giftMessages[giftIndex++%giftMessages.length]);burst(0,1,.9,0xffd888,35,.55,.25)}
    if(name==='tree')lights()
    if(name==='firework'){launch();setStatus('把今晚的一束烟花送给你。')}
    if(name==='crackers')firecracker()
    if(name==='lantern')toggleLanterns()
    if(name==='envelope')setStatus('压岁钱到手啦！小时候收到红包，总想着攒起来买点想要的小玩意儿。')
    if(name==='door')setStatus('福到了！小时候推开门，最先闻到的是年夜饭的香味。')
  }
  $('#primary-action').onclick=()=>({christmas:shake,newyear:countdownShow,spring:firecracker}[mode]())
  $('#secondary-action').onclick=()=>({christmas:lights,newyear:()=>interact('firework'),spring:toggleLanterns}[mode]())
  document.querySelectorAll('.scene-tab').forEach(b=>b.addEventListener('click',()=>changeMode(b.dataset.scene)))
  const zoom=amount=>distance=THREE.MathUtils.clamp(distance+amount,8,18)
  $('#zoom-in').onclick=()=>zoom(-1);$('#zoom-out').onclick=()=>zoom(1);$('#reset-view').onclick=resetView
  const pointers=new Map();let moved=false;let pinch=0
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2()
  function pick(clientX,clientY){
    const r=canvas.getBoundingClientRect();pointer.set((clientX-r.left)/r.width*2-1,-(clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera)
    const candidates=clickable.filter(o=>{while(o.parent&&o.parent!==scene)o=o.parent;return o===groups[mode]})
    const hits=raycaster.intersectObjects(candidates,true)
    if(hits.length){let o=hits[0].object;while(o&&!o.userData.action)o=o.parent;if(o)interact(o.userData.action)}
  }
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pointers.size===1)moved=false
    if(pointers.size===2){const [a,b]=pointers.values();pinch=Math.hypot(a.x-b.x,a.y-b.y);moved=true}
  })
  canvas.addEventListener('pointermove',e=>{
    const previous=pointers.get(e.pointerId);if(!previous)return
    const dx=e.clientX-previous.x,dy=e.clientY-previous.y;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pointers.size===2){const [a,b]=pointers.values(),d=Math.hypot(a.x-b.x,a.y-b.y);zoom((pinch-d)*.025);pinch=d;return}
    if(Math.abs(dx)+Math.abs(dy)>2)moved=true
    angle-=dx*.008;elevation=THREE.MathUtils.clamp(elevation+dy*.006,.12,.95)
  })
  canvas.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);if(!moved&&!pointers.size)pick(e.clientX,e.clientY)})
  canvas.addEventListener('pointercancel',e=>pointers.delete(e.pointerId))
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY*.009)},{passive:false})
  canvas.addEventListener('keydown',e=>{
    const key=e.key
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(key))return
    e.preventDefault();if(key==='ArrowLeft')angle+=.15;if(key==='ArrowRight')angle-=.15
    if(key==='ArrowUp')elevation=Math.min(.95,elevation+.08);if(key==='ArrowDown')elevation=Math.max(.12,elevation-.08)
    if(key==='+')zoom(-1);if(key==='-')zoom(1);if(key==='Home')resetView()
  })
  function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  new ResizeObserver(resize).observe(stage);resize();changeMode(mode)
  const clock=new THREE.Clock();let elapsed=0
  function animate(){
    const dt=Math.min(clock.getDelta(),.12);elapsed+=dt
    const targetY=mode==='newyear'?1.9:1.0
    camera.position.set(Math.sin(angle)*Math.cos(elevation)*distance,targetY+Math.sin(elevation)*distance,Math.cos(angle)*Math.cos(elevation)*distance);camera.lookAt(0,targetY,0)
    if(shaking>0){shaking=Math.max(0,shaking-dt);groups[mode].rotation.z=Math.sin(elapsed*20)*shaking*.035;renderer.shadowMap.needsUpdate=true}else groups[mode].rotation.z=0
    if(snow.visible){
      snowStorm=Math.max(0,snowStorm-dt)
      for(let i=0;i<snowCount;i++){
        const j=i*3;snowPositions[j]+=Math.sin(elapsed+i)*dt*(.09+snowStorm*.25);snowPositions[j+1]-=dt*snowSpeeds[i]*(1+snowStorm);snowPositions[j+2]+=Math.cos(elapsed*.8+i)*dt*.09
        if(snowPositions[j+1]<.02){snowPositions[j+1]=5.8;snowPositions[j]=(Math.random()-.5)*8}
      }snowGeometry.attributes.position.needsUpdate=true
    }
    for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.age+=dt;r.mesh.position.y+=dt*4.7;if(r.mesh.position.y>=r.target){const {x,y,z}=r.mesh.position;burst(x,y,z,r.color,140,1.7,.7);scene.remove(r.mesh);rockets.splice(i,1)}}
    for(let i=fireworks.length-1;i>=0;i--){
      const f=fireworks[i];f.age+=dt;const remaining=1-f.age/f.duration
      if(remaining<=0){disposeBurst(f);fireworks.splice(i,1);continue}
      for(let j=0;j<f.position.length;j+=3){
        f.velocity[j+1]-=f.gravity*dt
        for(let axis=0;axis<3;axis++){
          const k=j+axis;f.position[k]+=f.velocity[k]*dt
          f.trailPositions[j*2+axis]=f.position[k]
          f.trailPositions[j*2+3+axis]=f.position[k]-f.velocity[k]*Math.min(.15,f.age)
        }
      }
      f.points.geometry.attributes.position.needsUpdate=true;f.trails.geometry.attributes.position.needsUpdate=true
      const opacity=Math.min(1,remaining*2.4);f.points.material.opacity=opacity;f.trails.material.opacity=opacity*.75
    }
    renderer.render(scene,camera);requestAnimationFrame(animate)
  }
  animate()
}
