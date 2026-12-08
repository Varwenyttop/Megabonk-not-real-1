// Bonk Coop — графика: модели героев, врагов, оружия, эффекты, мир и цикл отрисовки.
// Подключается до основного скрипта; пользуется его глобальными переменными (S, H, me, yaw...).
const THEMES=[{dh:0,s:.5,dl:0,tm:[1,1,1],sky:['#3f8fe0','#9fdcf5','#eaf7ff'],fog:0xc4e2f0,wt:0x3f9fd0},
 {dh:-.13,s:.6,dl:.02,tm:[2.2,1,.4],sky:['#c9742f','#f0b27a','#ffe9cc'],fog:0xf0cfa5,wt:0x3f8fb0},
 {dh:.3,s:.2,dl:.34,tm:[2.4,1.6,2.1],sky:['#5a7fb0','#b8d4ea','#f4fbff'],fog:0xdbe9f2,wt:0x7fc0e0}];
function initGfx(){
 // низкое разрешение и без сглаживания: «пиксельный» вид консолей 90-х, как у оригинала
 const R=new THREE.WebGLRenderer({antialias:false});R.domElement.style.imageRendering='pixelated';document.body.appendChild(R.domElement);
 const sc=new THREE.Scene(),cv=document.createElement('canvas');cv.width=2;cv.height=256;
 let cx=cv.getContext('2d'),gr=cx.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#3f8fe0');gr.addColorStop(.55,'#9fdcf5');gr.addColorStop(1,'#eaf7ff');cx.fillStyle=gr;cx.fillRect(0,0,2,256);
 sc.background=new THREE.CanvasTexture(cv);sc.fog=new THREE.Fog(0xc4e2f0,40,125);
 const cam=new THREE.PerspectiveCamera(60,1,.1,260);
 sc.add(new THREE.HemisphereLight(0xffffff,0x6f8f55,.95));const sun=new THREE.DirectionalLight(0xfff2cc,1);sun.position.set(30,60,20);sc.add(sun);
 const M=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
 // «мутная» низкополигональная текстура
 const gc=document.createElement('canvas');gc.width=gc.height=32;cx=gc.getContext('2d');cx.fillStyle='#e6e6e6';cx.fillRect(0,0,32,32);
 for(let i=0;i<60;i++){const g=170+Math.random()*85|0;cx.fillStyle=`rgb(${g},${g},${g})`;cx.fillRect(Math.random()*32,Math.random()*32,2+Math.random()*5|0,2+Math.random()*5|0)}
 const mud=new THREE.CanvasTexture(gc);mud.wrapS=mud.wrapT=THREE.RepeatWrapping;mud.magFilter=mud.minFilter=THREE.NearestFilter;
 const mudT=mud.clone();mudT.repeat.set(10,10);mudT.needsUpdate=true;
 const LM=M(0xffffff,{vertexColors:true,map:mud,flatShading:true}),IVM=new THREE.MeshBasicMaterial({vertexColors:true});
 const LV=[[6,4,6,4,8,2,6],[8,6,8,6,10,2,8],[10,8,10,6,14,3,10],[16,12,14,8,20,4,16]],V2=(x,y)=>new THREE.Vector2(x,y),
  TRP=[[0,0],[.78,0],[.83,.12],[.78,.32],[.88,.55],[1,.76],[.92,.9],[.55,.98],[.2,1]].map(p=>V2(p[0],p[1])),
  RBP=[[0,0],[1,0],[.92,.15],[.8,.4],[.72,.55],[.66,.62],[.75,.78],[.82,.9],[.5,.98],[.15,1]].map(p=>V2(p[0],p[1])),
  capG=s=>{const c=new THREE.CapsuleGeometry(.25,.5,s[5],s[6]);c.scale(2,1,2);return c},
  GS=LV.map(s=>({SP:new THREE.SphereGeometry(1,s[0],s[1]),CY:new THREE.CylinderGeometry(1,1,1,s[2]),TP:new THREE.CylinderGeometry(.8,1,1,s[2]),CO:new THREE.ConeGeometry(1,1,s[2]),
   TO:new THREE.TorusGeometry(1,.3,s[3],s[4]),IC:new THREE.IcosahedronGeometry(1,s[0]>9?1:0),CA:capG(s),TR:new THREE.LatheGeometry(TRP,s[2])})),
  TRB=new THREE.LatheGeometry(RBP,14),BX=new THREE.BoxGeometry(1,1,1),DO=new THREE.DodecahedronGeometry(1,0),OC=new THREE.OctahedronGeometry(1,0),IC=GS[0].IC,SP=GS[0].SP;
 let DET=2;const memo={},cached=(k,f)=>memo[k]||(memo[k]=f()),gk=k=>(...a)=>[GS[DET][k],...a],Sp=gk('SP'),Ca=gk('CA'),Tr=gk('TR'),XX=a=>DET>1?a:[],Cy=gk('CY'),Tp=gk('TP'),Co=gk('CO'),To=gk('TO'),Ic=gk('IC'),Bx=(...a)=>[BX,...a],X=a=>DET>0?a:[],
  mi=a=>a.map(p=>{const q=p.slice();q[1]=-q[1];if(q[8])q[8]=[q[8][0],-q[8][1],-q[8][2]];return q}),both=a=>a.concat(mi(a));
 // склейка примитивов в одну модель с цветами вершин
 function mrg(parts){const P=[],N=[],U=[],C=[],c=new THREE.Color(),o=new THREE.Object3D();
  for(const p of parts){let g=p[0].clone();o.position.set(p[1],p[2],p[3]);o.scale.set(p[4],p[5],p[6]);o.rotation.set(...(p[8]||[0,0,0]));o.updateMatrix();g.applyMatrix4(o.matrix);if(g.index)g=g.toNonIndexed();
   const pa=g.attributes.position.array,na=g.attributes.normal.array,ua=g.attributes.uv.array;c.setHex(p[7]);
   for(let i=0;i<pa.length;i++){P.push(pa[i]);N.push(na[i])}for(let i=0;i<ua.length;i++)U.push(ua[i]);for(let i=0;i<pa.length/3;i++)C.push(c.r,c.g,c.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g}
 const sv=document.createElement('canvas');sv.width=sv.height=64;cx=sv.getContext('2d');gr=cx.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=gr;cx.fillRect(0,0,64,64);
 const shM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),shG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const mkSh=s=>{const o=new THREE.Mesh(shG,shM);o.scale.setScalar(s);return o};
 // ---- персонажи: детальные модели в четырёх уровнях детализации (DET 3 — герои, 2 — враги вблизи, 1 — средние, 0 — вдали)
 const IC2=[0x44ff66,0xff5533,0x4ad8ff,0xffd24a],SK=0xf1ecd9,SKD=0xd8d0b4,STL=0xc9d3dd,STD=0x7f8a96,GLD=0xe2b84a,WD=0x6b4528,R9=1.5708;
 const CM=M(0xffffff,{vertexColors:true}); // гладкое освещение для персонажей
 const TMW=M(0xffffff,{vertexColors:true,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}),TMS=M(0xffffff,{vertexColors:true,transparent:true,opacity:.72});
 const sft=(a,x,y,z)=>a.map(p=>{const q=p.slice();q[1]+=x;q[2]+=y;q[3]+=z;return q});
 // оружие в руке: рукоять в начале координат, клинок/ствол смотрит вперёд (+z)
 const BOWG=new THREE.TorusGeometry(1,.05,4,16,Math.PI),BANG=new THREE.TorusGeometry(1,.3,6,12,Math.PI*.8);
 const WM={
  0:()=>[Bx(0,0,.78,.05,.17,1.15,STL),Bx(0,0,.75,.065,.05,1,0x9aa6b2),Co(0,0,1.45,.025,.28,.085,STL,[R9,0,0]),Bx(0,0,.13,.11,.52,.1,GLD),Sp(0,.27,.13,.065,.065,.065,GLD),Sp(0,-.27,.13,.065,.065,.065,GLD),
   Cy(0,0,-.04,.045,.26,.045,0x4a2a14,[R9,0,0]),Sp(0,0,-.2,.07,.07,.07,GLD)].concat(XX([0,1,2].map(i=>To(0,0,-.1+i*.07,.045,.045,.15,0x2e1a0c)))),
  2:()=>[Cy(0,0,.32,.05,.72,.05,SK,[R9,0,0]),Sp(.05,0,.7,.075,.075,.075,SK),Sp(-.05,0,.7,.075,.075,.075,SK),Sp(.05,0,-.05,.075,.075,.075,SK),Sp(-.05,0,-.05,.075,.075,.075,SK)],
  3:()=>[Cy(0,.35,0,.045,2,.045,WD),Cy(0,-.6,0,.055,.12,.055,GLD),Cy(0,1.28,0,.07,.08,.07,GLD),Sp(0,1.5,0,.16,.16,.16,0xff7a1a),Sp(0,1.5,0,.11,.11,.11,0xffe066)]
   .concat([0,1,2,3].map(i=>Co(Math.cos(i*R9)*.13,1.42,Math.sin(i*R9)*.13,.025,.32,.025,GLD,[Math.sin(i*R9)*.45,0,-Math.cos(i*R9)*.45])),XX([0,1].map(i=>To(0,.1+i*.25,0,.05,.05,.2,0x3a2412,[R9,0,0])))),
  4:()=>[Cy(0,.07,.36,.035,.52,.035,0x3a3a44,[R9,0,0]),Cy(0,.05,.12,.085,.18,.085,0x5a5a66,[R9,0,0]),Bx(0,-.1,-.03,.07,.28,.12,0x7a3e1e,[-.35,0,0]),Bx(0,.07,.2,.06,.13,.34,0x44444c),Bx(0,.16,-.04,.03,.06,.05,0x333333)],
  5:()=>[[BOWG,0,0,-.62,.65,.65,.65,0x8a5a2b,[0,R9,R9]],Cy(0,0,-.62,.008,1.3,.008,0xf0f0f0),Bx(0,0,.03,.07,.16,.07,0x3a2412)],
  7:()=>[Cy(0,.35,0,.045,2,.045,0x3a2a5a),Cy(0,1.25,0,.07,.08,.07,GLD),[OC,0,1.55,0,.14,.3,.14,0xfff06a],[OC,0,1.55,0,.08,.38,.08,0xffffff]].concat(XX([To(0,1.55,0,.22,.22,.12,0x8ad8ff,[R9,0,0])])),
  8:()=>[[BANG,0,0,.25,.32,.32,.32,0xf5d63a,[R9,0,0]],Sp(.32,0,.25,.05,.05,.05,0x5a3a1a),Sp(-.26,0,.45,.05,.05,.05,0x5a3a1a)],
  9:()=>[Sp(0,.08,.12,.15,.17,.15,0x63e36a),Cy(0,.28,.12,.05,.12,.05,0xd8f5e0),Cy(0,.36,.12,.055,.07,.055,0x8a5a2b)]};
 // голова-лицо стандартного гуманоида (центр головы ~2.02)
 function face(o){const sk=o.sk,ey=o.ey==null?0x3a6ad0:o.ey,hs=o.hs||1;
  return [Sp(0,2.04,0,.42*hs,.44*hs,.41*hs,sk),Sp(0,1.86,.06,.33*hs,.26,.32*hs,sk)].concat(
   o.noEyes?[]:both([Sp(.155,2.05,.335,.1,.12,.07,0xffffff),Sp(.16,2.04,.385,.062,.078,.035,ey),Sp(.165,2.04,.41,.034,.044,.02,0x0a0a0a)]),
   o.noEyes?[]:XX(both([Sp(.135,2.08,.43,.016,.016,.01,0xffffff)])),X(both([Bx(.16,2.2,.36,.17,.04,.05,o.br||0x3a2a1a,[0,0,.14*(o.ang||1)])])),
   X([Sp(0,1.97,.42,.065,.08,.08,o.ns||sk),Bx(0,1.83,.37,.15,.03,.03,0x7a2f2f)]),X(both([Sp(.41*hs,2.02,0,.07,.11,.08,sk)])))}
 function hum(o){const g=new THREE.Group(),bw=o.bw||1,aw=o.aw||1,lw=o.lw||1,sk=o.sk,id=o.id+DET,am=o.am||o.bd,dz=.3*(.6+.4*bw);g.rotation.order='YXZ';
  const V=(n,p,par,mat)=>{const q=new THREE.Mesh(cached(id+n,()=>mrg(p)),mat||CM);par.add(q);return q};
  const body=(o.body||[Tr(0,.8,0,.42*bw,.84,dz,o.bd),Sp(0,.9,0,.36*bw,.2,.26*(.6+.4*bw),o.pt),Cy(0,.98,0,.385*bw,.09,dz*1.28,o.bl||0x4a3320),
    Cy(0,1.66,0,.14,.2,.14,o.nk||sk)].concat(X([Bx(0,.98,dz*1.28,.1,.09,.03,GLD)]),both([Sp(.44*bw,1.5,0,.15*aw,.14*aw,.15*aw,am)])))
   .concat(o.noHead?[]:face(o),o.tx||[],o.hd||[]);
  V('b',body,g);
  const fing=XX([-.045,-.015,.015,.045].map(x=>Ca(x*aw,-.97,.05,.035*aw,.12,.035*aw,o.gl||sk)).concat([Ca(.075*aw,-.9,.07,.035*aw,.1,.035*aw,o.gl||sk,[.5,0,-.5])]));
  const arm=o.arm||[Ca(0,-.18,0,.24*aw,.5,.24*aw,am),Sp(0,-.4,0,.11*aw,.11*aw,.11*aw,am),Ca(0,-.6,0,.2*aw,.44,.2*aw,o.sk2||sk),Sp(0,-.86,.02,.1*aw,.1,.08*aw,o.gl||sk)].concat(fing,o.ax||[]),
   leg=o.leg||[Ca(0,-.18,0,.28*lw,.52,.28*lw,o.pt),Sp(0,-.43,0,.12*lw,.12*lw,.12*lw,o.pt),Ca(0,-.6,0,.23*lw,.42,.23*lw,o.pt2||o.pt),
    Ca(0,-.8,.08,.24*lw,.17,.38,o.bt),Cy(0,-.72,0,.135*lw,.08,.135*lw,o.bt)].concat(X([Bx(0,-.875,.08,.23*lw,.035,.38,0x1a1a1a)]),o.lx||[]);
  const L=(n,x,y,p)=>{const q=new THREE.Group();q.position.set(x,y,0);V(n,p,q);g.add(q);return q},ax=.44*bw+.18*aw;
  const u=g.userData={la:L('a',-ax,1.5,arm.concat(o.lhand||[])),ra:L('r',ax,1.5,arm.concat(o.hand||[])),ll:L('l',-.2*bw,.9,leg),rl:L('l',.2*bw,.9,leg),ph:0,qf:-1,sh:mkSh(1.8),c:o.c||o.bd};
  g.add(u.sh);g.scale.setScalar(o.s||1);return g}
 // скелет: тонкие кости с утолщениями суставов
 const bArm=c=>[Sp(0,0,0,.09,.09,.09,c),Ca(0,-.2,0,.08,.42,.08,c),Sp(0,-.41,0,.07,.07,.07,c),Ca(.03,-.6,0,.05,.38,.05,c),Ca(-.03,-.6,0,.05,.38,.05,c),Sp(0,-.82,.02,.08,.07,.06,c)]
  .concat(X([-.03,0,.03].map(x=>Ca(x,-.92,.03,.025,.12,.025,c)))),
  bLeg=c=>[Sp(0,0,0,.1,.1,.1,c),Ca(0,-.2,0,.09,.44,.09,c),Sp(0,-.43,0,.085,.085,.085,c),Ca(.035,-.62,0,.055,.38,.055,c),Ca(-.03,-.62,0,.045,.38,.045,c),Ca(0,-.84,.1,.12,.08,.3,c)],
  bBody=(c,gl,extra)=>[0,1,2,3,4].map(i=>To(0,.98+i*.11,0,.27-Math.abs(i-2)*.025,(.27-Math.abs(i-2)*.025)*.72,.42,c,[R9,0,0]))
   .concat([Ca(0,1.15,-.14,.07,.75,.07,c),Bx(0,1.18,.17,.05,.42,.03,c),Sp(0,.84,0,.22,.12,.15,c),Ca(0,1.62,-.02,.07,.22,.07,c),Cy(0,1.5,0,.5,.05,.12,c,[0,0,R9]),
    Sp(0,2.04,-.02,.38,.38,.36,c),Sp(0,1.86,.1,.26,.14,.22,c),Bx(0,1.79,.22,.26,.06,.12,c)],
    both([Sp(.15,2.03,.31,.11,.12,.08,0x161616),Sp(.15,2.03,.35,.045,.055,.03,gl)]),[Co(0,1.93,.34,.035,.08,.03,0x161616,[3.1416,0,0])],
    X([-3,-2,-1,0,1,2,3].map(i=>Bx(i*.045,1.84,.31,.035,.06,.03,0xfff8e0))),X(both([Sp(.3,1.98,.15,.08,.1,.08,c)])),extra||[]),
  skel=o=>hum(Object.assign({sk:SK,bd:SK,bw:.6,aw:.6,lw:.6,pt:SK,bt:SK,noHead:1,body:bBody(o.bc||SK,o.gl,o.tx),arm:bArm(o.bc||SK),leg:bLeg(o.bc||SK)},o));
 const CH=[
  // Сэр Уфи: рыцарь в латах, шлем с плюмажем, меч и щит
  ()=>hum({id:'oof',sk:0xe8b88a,bd:STL,am:STL,pt:0x5d6672,pt2:STL,bt:0x3a4048,gl:0x5d6672,sk2:STD,nk:STD,noHead:1,
   tx:[Bx(0,1.28,.29,.04,.5,.04,0x9aa6b2),Bx(0,.66,.27,.34,.56,.03,0xaa2222),Bx(0,.66,-.27,.34,.56,.03,0xaa2222),Bx(0,.66,.285,.36,.04,.02,GLD),Bx(0,.66,.29,.06,.3,.02,GLD),Bx(0,.72,.29,.2,.06,.02,GLD),Cy(0,1.66,0,.24,.16,.24,STD)]
    .concat(both([Sp(.47,1.56,0,.26,.16,.24,STL),Sp(.5,1.46,0,.24,.12,.22,0x9aa6b2)])),
   hd:[Cy(0,2.02,0,.4,.56,.4,STL),Sp(0,2.3,0,.4,.22,.4,STL),Bx(0,2.06,.39,.5,.055,.06,0x111111),Bx(0,1.9,.39,.04,.2,.05,0x111111),Bx(0,2.3,.37,.04,.4,.06,0x9aa6b2),Cy(0,1.75,0,.42,.05,.42,STD)]
    .concat([0,1,2,3,4].map(i=>Co(0,2.55+i*.02,-.05-i*.13,.11-i*.012,.32,.11-i*.012,i%2?0xdd2a2a:0xbb1a1a,[-.6-i*.25,0,0])),XX(both([0,1,2].map(i=>Sp(.2,1.95-i*.06,.38,.015,.015,.015,0x111111))))),
   lx:[Sp(0,-.43,.1,.13,.12,.09,STL)],ax:[Cy(0,-.42,0,.13,.06,.13,STD)],
   hand:sft(WM[0](),0,-.86,.05),lhand:[Sp(-.17,-.48,.05,.05,.44,.35,STL),Sp(-.19,-.48,.05,.045,.4,.31,0xaa2222),Bx(-.22,-.48,.05,.02,.5,.07,GLD),Bx(-.22,-.4,.05,.02,.07,.4,GLD),Sp(-.23,-.4,.05,.04,.04,.04,GLD)]}),
  // Мегачад: качок, помпадур, очки, пояс чемпиона
  ()=>hum({id:'chd',sk:0xd9a066,bd:0xd9a066,bw:1.45,aw:1.55,lw:1.2,pt:0x2255cc,bt:0xf0f0f0,ey:0x3a2a1a,br:0xd9b84a,hs:1.02,gl:0xd9a066,
   tx:both([Sp(.21,1.38,.24,.22,.16,.11,0xe3ad72),Sp(.3,1.62,-.02,.2,.12,.2,0xd9a066)]).concat([0,1,2].flatMap(r=>both([Sp(.085,1.18-.12*r,.29,.075,.055,.045,0xe3ad72)])),
    [Cy(0,.98,0,.57,.13,.43,GLD),Bx(0,.98,.43,.3,.2,.04,0xffd24a),Sp(0,.98,.45,.07,.07,.02,0xff3344)]),
   hd:[Sp(0,2.32,.02,.45,.22,.46,0xf2d04a),Sp(0,2.42,.22,.32,.16,.3,0xf2d04a),Sp(0,2.5,.36,.2,.1,.18,0xf7dd6a),Bx(0,2.06,.44,.46,.11,.05,0x111111),Sp(0,1.8,.14,.32,.18,.28,0xd9a066),Bx(0,1.83,.39,.16,.035,.03,0xffffff)]
    .concat(both([Bx(.39,2.06,.22,.03,.03,.42,0x111111),Sp(.14,2.06,.45,.11,.07,.03,0x223344)])),
   ax:[Cy(0,-.77,0,.12,.1,.12,0xdd2a2a)],leg:[Ca(0,-.18,0,.34,.5,.34,0x2255cc),Cy(0,-.36,0,.17,.05,.17,0xffffff),Ca(0,-.6,0,.25,.42,.25,0xd9a066),Ca(0,-.8,.08,.27,.2,.4,0xf0f0f0),Bx(0,-.87,.08,.27,.05,.4,0xdd2a2a)]}),
  // Кальций: скелет с синими огоньками в глазах и оранжевым шарфом, держит кость
  ()=>skel({id:'cal',gl:0x44ccff,tx:[To(0,1.62,0,.17,.17,.5,0xff8a2a,[R9,0,0]),Bx(.08,1.4,.16,.1,.32,.04,0xff8a2a,[0,0,.2])],hand:sft(WM[2](),0,-.88,.05)}),
  // Лис: лис-маг в синей мантии с пушистым хвостом и огненным посохом
  ()=>hum({id:'fox',sk:0xe8872a,bd:0x2f5fc0,am:0x2f5fc0,pt:0x3a2a1a,bt:0x3a2a1a,ey:0x3ac04a,ns:0x111111,gl:0x3a2a1a,sk2:0x2a52a8,
   body:[[TRB,0,.05,0,.5,1.55,.4,0x2f5fc0],Cy(0,.06,0,.5,.06,.4,GLD),Bx(0,.8,.39,.08,1.5,.02,GLD),Cy(0,1.02,0,.37,.08,.3,0x6a3a1a),Sp(0,1.6,-.05,.36,.12,.3,0x23489a),Cy(0,1.66,0,.13,.2,.13,0xffffff)]
    .concat(both([Sp(.46,1.5,0,.16,.15,.16,0x2f5fc0)]),[Sp(0,.95,-.42,.16,.16,.22,0xe8872a),Sp(0,.82,-.66,.2,.2,.26,0xe8872a),Sp(0,.75,-.94,.17,.17,.22,0xffffff)]),
   hd:[Sp(0,1.9,.4,.16,.12,.2,0xffffff),Sp(0,1.95,.56,.05,.045,.045,0x111111)].concat(both([Co(.25,2.5,-.02,.15,.4,.1,0xe8872a,[0,0,-.25]),Co(.25,2.47,.02,.09,.28,.05,0xffb6a0,[0,0,-.25]),Sp(.25,1.87,.2,.17,.12,.14,0xffffff)]),
    XX(both([Bx(.28,1.92,.42,.3,.008,.008,0x333333,[0,.35,0]),Bx(.28,1.88,.42,.28,.008,.008,0x333333,[0,.3,-.12])]))),
   arm:[Ca(0,-.18,0,.26,.5,.26,0x2f5fc0),Cy(0,-.52,0,.16,.36,.16,0x2f5fc0),Cy(0,-.72,0,.18,.06,.18,GLD),Sp(0,-.84,.02,.1,.1,.08,0x3a2a1a)],
   leg:[Ca(0,-.25,0,.24,.5,.24,0x3a2a1a),Ca(0,-.6,0,.2,.42,.2,0x3a2a1a),Ca(0,-.8,.08,.24,.17,.38,0x2a1a0a)],hand:sft(WM[3](),0,-.86,.05)})];
 // ---- враги
 function bee(){const g=new THREE.Group(),id='bee'+DET,K=0x1e1a14,Y=0xf5c518,V=(n,p,par)=>{const q=new THREE.Mesh(cached(id+n,()=>mrg(p)),n[0]=='w'?TMW:CM);par.add(q);return q};
  V('b',[Sp(0,0,.08,.25,.24,.24,0xc9961a),Sp(0,.02,.32,.19,.19,.19,K),Sp(0,-.04,-.24,.26,.25,.32,Y),To(0,-.04,-.12,.255,.255,.36,K),To(0,-.04,-.3,.23,.23,.36,K),To(0,-.05,-.46,.15,.15,.3,K),Co(0,-.05,-.62,.045,.18,.045,K,[-R9,0,0])]
   .concat(both([Sp(.11,.06,.42,.085,.1,.06,0x8a1010),Ca(.06,.22,.42,.02,.24,.02,K,[.5,0,.3]),Sp(.12,.33,.5,.03,.03,.03,K)]),X(both([Sp(.13,.09,.465,.022,.022,.015,0xffffff)])),
    X([0,1,2].flatMap(i=>both([Ca(.16,-.22,.14-i*.12,.025,.26,.025,K,[0,0,.55])])))),g);
  const W=s=>{const p=new THREE.Group();p.position.set(s*.12,.18,.1);V('w'+s,[Sp(s*.34,0,.02,.36,.015,.16,0xdff2ff),Sp(s*.26,-.02,-.2,.24,.012,.1,0xdff2ff)],p);g.add(p);return p},sh=mkSh(1);sh.position.y=-1.5;g.add(sh);
  g.userData={lw:W(-1),rw:W(1),fy:1.4,c:Y,sh};g.scale.setScalar(1.3);return g}
 function slime(mini){const g=new THREE.Group(),id='slm'+DET+(mini?'m':''),sh=mkSh(1.8);
  g.add(new THREE.Mesh(cached(id+'b',()=>mrg([Sp(0,.5,0,.72,.56,.72,0x5fd35f),Sp(0,.15,0,.78,.18,.78,0x5fd35f)].concat(X([Sp(.4,.2,.45,.12,.16,.12,0x5fd35f),Sp(-.5,.15,-.3,.1,.12,.1,0x5fd35f)])))),TMS),
   new THREE.Mesh(cached(id+'f',()=>mrg([Sp(0,.45,0,.3,.28,.3,0x2a8a2a)].concat(both([Sp(.22,.66,.52,.12,.14,.06,0xffffff),Sp(.22,.65,.57,.06,.075,.03,0x111111)]),X(both([Sp(.25,.69,.585,.02,.02,.01,0xffffff)])),
    [Sp(0,.42,.62,.14,.06,.03,0x1a4a1a)],X([Sp(-.25,.88,.35,.12,.06,.08,0xeaffea)])))),CM),sh);
  g.userData={c:0x5fd35f,sh};if(mini)g.scale.setScalar(.55);return g}
 const rockArm=[Ic(0,-.15,0,.32,.36,.32,0x7d838b),Ic(0,-.5,.02,.3,.34,.3,0x8d939b),Ic(0,-.88,.06,.36,.34,.36,0x6d737b)].concat(X([Bx(.18,-.5,.15,.03,.3,.03,0x44ddff),Ic(-.1,-.05,.1,.16,.1,.16,0x4a7a3a)])),
  rockLeg=[Ic(0,-.2,0,.36,.4,.36,0x7d838b),Ic(0,-.62,.05,.32,.3,.36,0x6d737b)];
 const EN=[
  // гоблин: длинные уши, нос, жёлтые глаза, дубина с шипами
  ()=>hum({id:'gob',s:.85,sk:0x78b83e,bd:0x8a5a30,bw:.9,pt:0x5a3a1f,bt:0x3a2a1a,ey:0xffd21a,ang:-1.8,br:0x2f4a1a,ns:0x6aa83a,
   hd:both([Co(.6,2.14,0,.12,.58,.08,0x78b83e,[0,0,-1.25]),Co(.58,2.12,.02,.07,.42,.04,0xd9a07a,[0,0,-1.25])]).concat([Co(0,1.95,.52,.09,.32,.09,0x6aa83a,[1.45,0,0])],X(both([Co(.1,1.78,.38,.025,.1,.025,0xfff8e0,[3.1416,0,0])]))),
   tx:[Bx(0,.62,.24,.34,.42,.03,0x6a4a2a),Bx(0,.62,-.24,.34,.42,.03,0x6a4a2a),Bx(0,1.15,.26,.05,.62,.03,0x3a2a1a,[0,0,.6])],
   hand:[Cy(0,-.86,.5,.06,.9,.06,0x6b4a2a,[R9,0,0]),Sp(0,-.86,1,.18,.18,.18,0x6b4a2a)].concat(X([0,1,2,3,4,5].map(i=>Co(Math.cos(i*1.047)*.17,-.86+Math.sin(i*1.047)*.17,1,.03,.12,.03,0xcccccc,[0,0,i*1.047-R9]))))}),
  bee,
  // голем: каменные глыбы, светящиеся трещины, мох
  ()=>hum({id:'gol',s:1.7,sk:0x8d939b,bd:0x7d838b,am:0x7d838b,bw:1.5,aw:1.5,lw:1.4,pt:0x6d737b,bt:0x5d636b,noHead:1,arm:rockArm,leg:rockLeg,
   body:[Ic(0,1.15,0,.62,.55,.45,0x7d838b),Ic(0,.78,0,.42,.3,.34,0x6d737b),Ic(.15,1.45,.15,.35,.25,.3,0x8d939b)].concat(both([Ic(.62,1.5,0,.32,.28,.32,0x6d737b),Ic(.5,1.72,-.1,.2,.14,.2,0x4a7a3a)]),
    [Bx(0,1.2,.44,.24,.05,.03,0x44ddff),Bx(.05,1.05,.43,.05,.22,.03,0x44ddff),Sp(0,1.15,.42,.1,.1,.05,0x9af0ff),Ic(0,1.95,.05,.32,.26,.3,0x8d939b),Ic(-.15,2.15,0,.15,.08,.15,0x4a7a3a)],
    both([Bx(.12,1.98,.3,.1,.05,.04,0x44ddff)]))}),
  // скелет-воин: красные глаза, ржавый меч, помятый шлем
  ()=>skel({id:'ske',s:.95,gl:0xff3333,bc:SKD,tx:[Sp(0,2.18,-.02,.4,.2,.38,0x7a6a5a),Cy(0,2.06,0,.42,.04,.42,0x6a5a4a)],
   hand:[Cy(0,-.88,.42,.025,.85,.025,0xaa9a88,[R9,0,0]),Bx(0,-.88,.42,.02,.1,.85,0xb8a898),Bx(0,-.88,.02,.25,.06,.06,0x6a4a2a)]}),
  ()=>slime(false),
  // Энт: ствол с корой, корни, ветви-руки, крона, светящиеся глаза
  ()=>hum({id:'ent',s:2.4,sk:0x7a5230,bd:0x6b4a2a,am:0x6b4a2a,bw:1.7,aw:1.9,lw:1.5,pt:0x5a3a20,bt:0x4a2f18,noHead:1,
   body:[Cy(0,1.35,0,.68,2.1,.52,0x6b4a2a),Sp(0,.5,0,.72,.3,.56,0x5a3a20)].concat([0,1,2,3,4,5,6,7,8,9].map(i=>Ca(Math.cos(i*.628)*.66,1.35,Math.sin(i*.628)*.5,.1,2.05,.1,0x4f3320)),
    [Sp(-.3,2.15,.46,.12,.1,.06,0x1a0c04),Sp(.3,2.15,.46,.12,.1,.06,0x1a0c04),Sp(-.3,2.15,.5,.07,.06,.03,0xffa024),Sp(.3,2.15,.5,.07,.06,.03,0xffa024),Bx(0,1.8,.5,.36,.12,.05,0x1a0c04)],
    [0,1,2,3,4,5,6].map(i=>Ic(Math.cos(i*.9)*.55,2.85+(i%2)*.2,Math.sin(i*.9)*.5,.5,.36,.5,i%2?0x3f8f3a:0x4fae45)),[Ic(0,3.25,0,.6,.4,.6,0x5abe4a)],
    X([Sp(.6,1.1,.3,.1,.04,.1,0xd8443a),Cy(.6,1.04,.3,.03,.1,.03,0xf0e0d0),Ic(-.5,.9,.35,.15,.1,.1,0x4a7a3a)]),both([Ca(.55,2.6,0,.12,.7,.12,0x5a3a20,[0,0,-.9])])),
   arm:[Ca(0,-.2,0,.24,.6,.24,0x6b4a2a),Ca(0,-.62,.05,.2,.5,.2,0x5a3a20),Ic(0,-.4,.12,.16,.12,.16,0x4fae45)].concat([0,1,2].map(i=>Co(-.06+i*.06,-.98,.1,.04,.28,.04,0x4f3320,[0,0,(i-1)*.4]))),
   leg:[Cy(0,-.35,0,.24,.7,.24,0x5a3a20)].concat([0,1,2,3].map(i=>Co(Math.cos(i*R9)*.2,-.78,Math.sin(i*R9)*.2,.08,.3,.08,0x4a2f18,[Math.sin(i*R9)*-1.4,0,Math.cos(i*R9)*1.4])))}),
  ()=>slime(true)];
 function mkEnemy(t){const l=new THREE.LOD(),us=[];[[2,0],[1,16],[0,38]].forEach(([d,dist])=>{DET=d;const m=EN[t]();l.addLevel(m,dist);us.push(m.userData)});DET=2;
  l.userData={us,c:us[0].c,fy:us[0].fy,big:t==5,t};return l}
 // модели снарядов
 DET=1;const FXG={bone:mrg(WM[2]()),arrow:mrg([Cy(0,0,0,.025,1,.025,0x8a5a2b,[R9,0,0]),Co(0,0,.55,.06,.16,.06,0xcfd8dc,[R9,0,0]),Bx(0,.05,-.42,.01,.1,.16,0xffffff),Bx(.05,0,-.42,.1,.01,.16,0xffffff)]),
  ban:mrg(WM[8]()),flask:mrg(WM[9]()),bullet:mrg([Ca(0,0,0,.08,.08,.4,0xffe066)])};
 // ---- предметы
 const IG=[[Bx(0,0,0,.7,.22,.22,0xff4466),Bx(0,0,0,.22,.7,.22,0xff4466)],[Sp(0,0,0,.35,.35,.35,0x222222),Cy(0,.4,0,.05,.18,.05,0x8a6a45),Sp(0,.52,0,.07,.07,.07,0xffaa00)],
  [Sp(-.3,0,0,.15,.15,.15,0x4ad8ff),Sp(.3,0,0,.15,.15,.15,0x4ad8ff),Sp(0,.3,0,.15,.15,.15,0x4ad8ff)],[[OC,0,0,0,.4,.55,.4,0xffd24a],[OC,0,0,0,.2,.8,.2,0xffe98a]]].map(a=>mrg(a)),bg=new THREE.CylinderGeometry(.12,.12,7,6);
 function mkItem(k){const g=new THREE.Group(),c=IC2[k];g.add(new THREE.Mesh(IG[k],IVM),new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending})));g.children[1].position.y=3.5;return g}
 const tm=[new THREE.MeshBasicMaterial({color:0xffee55}),new THREE.MeshBasicMaterial({color:0xff3333})];
 // ---- растительность (низкополигональная)
 DET=1;const PV={pine:mrg([Cy(0,.8,0,.22,1.6,.22,0x6b4528),Co(0,1.1,0,.38,.5,.38,0x5a3a20),Co(0,1.9,0,1.6,1.6,1.6,0x2a8445),Co(0,2.8,0,1.3,1.5,1.3,0x2f8f4a),Co(0,3.65,0,1,1.4,1,0x37a055),Co(0,4.45,0,.68,1.2,.68,0x3fae5e),Co(0,5.1,0,.35,.8,.35,0x48ba66)]),
  broad:mrg([Tp(0,1,0,.3,2,.3,0x7a5230),Co(.25,1.9,0,.09,.9,.09,0x7a5230,[0,0,-.7]),Co(-.25,2,.1,.08,.8,.08,0x7a5230,[0,0,.7]),[IC,0,3,0,1.5,1.25,1.5,0x5aa83a],[IC,.85,2.5,.3,.95,.8,.95,0x6bbd45],[IC,-.75,2.6,-.3,.85,.72,.85,0x4f9a34],[IC,.1,3.6,.4,.8,.6,.8,0x72c84e],[IC,-.3,2.4,.8,.7,.55,.7,0x5aa83a]]),
  bush:mrg([[IC,0,.4,0,.8,.55,.8,0x4a9a3a],[IC,.45,.3,.2,.55,.42,.55,0x5aa845],[IC,-.35,.32,-.25,.5,.4,.5,0x438f35],Sp(.3,.6,.5,.08,.08,.08,0xdd2a3a),Sp(-.2,.7,.45,.08,.08,.08,0xdd2a3a),Sp(.55,.45,-.2,.08,.08,.08,0xdd2a3a)]),
  mush:mrg([Cy(0,.25,0,.09,.5,.09,0xf0e6d0),Sp(0,.52,0,.3,.18,.3,0xd8382e),Sp(.12,.62,.15,.05,.03,.05,0xffffff),Sp(-.15,.6,.05,.05,.03,.05,0xffffff),Sp(.02,.68,-.12,.05,.03,.05,0xffffff),Cy(.35,.15,.1,.06,.3,.06,0xf0e6d0),Sp(.35,.32,.1,.16,.1,.16,0xc89048)]),
  log:mrg([Cy(0,.38,0,.38,2.6,.38,0x7a5230,[0,0,R9]),Cy(1.31,.38,0,.31,.02,.31,0xd9b07a,[0,0,R9]),Cy(-1.31,.38,0,.31,.02,.31,0xd9b07a,[0,0,R9]),[IC,.4,.75,0,.3,.15,.3,0x4a8a3a]]),rock:mrg([[DO,0,.5,0,.9,.6,.8,0x8d939b],[DO,.7,.25,.3,.5,.35,.45,0x7d838b]]),
  grass:mrg([Co(0,.3,0,.07,.6,.07,0x4aa83a),Co(.12,.22,.04,.06,.45,.06,0x5ab84a,[0,0,-.25]),Co(-.1,.25,-.05,.06,.5,.06,0x3a983a,[0,0,.2])]),
  stem:mrg([Cy(0,.2,0,.025,.4,.025,0x3a8a3a)]),flower:mrg([[IC,0,0,0,.14,.14,.14,0xffffff]]),crys:mrg([[OC,0,.7,0,.35,.9,.35,0xffffff],[OC,.35,.35,.2,.2,.5,.2,0xffffff]])};
 const OB=[0xffd24a,0xff3344,0xb06cff,0x44ffaa,0x66aaff],obG=new THREE.CylinderGeometry(.2,.2,14,6),
  obM=OB.map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.25,depthWrite:false,blending:THREE.AdditiveBlending})),
  OG={chest:mrg([Bx(0,.4,0,1.3,.8,.8,0x8a5a2b),Cy(0,.8,0,.4,1.3,.4,0x9a6a33,[0,0,1.5708]),Bx(-.45,.5,0,.14,.9,.84,0xd9b84a),Bx(.45,.5,0,.14,.9,.84,0xd9b84a),Bx(0,.62,.42,.2,.24,.06,0xffd24a)]),
   base:mrg([Cy(0,.15,0,1.3,.3,1.3,0x6d737b),Cy(0,.75,0,.5,1.2,.5,0x8d939b),Cy(0,1.4,0,.7,.2,.7,0x6d737b),Bx(0,.7,.5,.2,.5,.05,0x4a7a3a)]),
   cr:[1,2,3].map(i=>mrg([[OC,0,0,0,.5,.8,.5,OB[i]],[OC,0,0,0,.25,1.1,.25,0xffffff]])),
   pr:new THREE.TorusGeometry(2.4,.3,5,24).rotateX(Math.PI/2),pd:new THREE.CircleGeometry(2.2,20).rotateX(-Math.PI/2),po:mrg([[OC,0,0,0,.35,.6,.35,0xbfe0ff]])},
  pM=new THREE.MeshBasicMaterial({color:0x66ccff}),pdM=new THREE.MeshBasicMaterial({color:0x3a6aff,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 DET=2;const CAP={pine:700,broad:700,bush:500,rock:600,grass:7000,stem:2200,flower:2200,crys:150,sh:1200,mush:500,log:150},IM={};
 for(const k in CAP){const o=new THREE.InstancedMesh(k=='sh'?shG:PV[k],k=='sh'?shM:k=='crys'?IVM:LM,CAP[k]);o.frustumCulled=false;o.count=0;sc.add(o);IM[k]=o}
 let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,D=new THREE.Object3D(),tc=new THREE.Color(),dirt=new THREE.Color(0x8a6a45),sand=new THREE.Color(0xd9c88a);
 const rng=(a,b)=>{let s=((a*73856093^b*19349663)>>>0)%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647},CS=40,RAD=3,fl=[0xffffff,0xffe14a,0xff7aa8,0xff5544,0xb890ff];
 let TH=THEMES[0],curSt=1;const TM=new THREE.Color(1,1,1),gm=M(0xffffff,{vertexColors:true,map:mudT}),chunks={};let lcx=1e9,lcz=1e9,need=false;
 function mkChunk(cx,cz){const o=cx*CS,z0=cz*CS,g=new THREE.PlaneGeometry(CS,CS,20,20);g.rotateX(-Math.PI/2);g.translate(o+CS/2,0,z0+CS/2);
  const p=g.attributes.position,nm=g.attributes.normal,col=new Float32Array(p.count*3),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=H(x,z);p.setY(i,h);
   const gx=H(x+.5,z)-H(x-.5,z),gz=H(x,z+.5)-H(x,z-.5),l=Math.hypot(gx,1,gz),sl=Math.abs(gx)+Math.abs(gz),n=Math.sin(x*1.7)*Math.sin(z*1.3)*.5+.5,b=Math.sin(x*.02+1)*Math.cos(z*.025);
   nm.setXYZ(i,-gx/l,1/l,-gz/l);const t1=Math.max(0,Math.min(1,(b-.2)*2.5)),t2=Math.max(0,Math.min(1,(-b-.2)*2.5));
   c.setHSL(.27+TH.dh-.1*t1+.04*t2,TH.s,.33+TH.dl+.07*(h+2)/6+.06*n);if(sl>.5)c.lerp(dirt,Math.min(1,(sl-.5)*2));if(h<-1.7)c.lerp(sand,Math.min(1,(-1.7-h)*2));col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));const m=new THREE.Mesh(g,gm);sc.add(m);
  const r=rng(cx,cz),d={tree:[],rock:[],bush:[],grass:[],flower:[],crys:[],mush:[],log:[]},b0=Math.sin((o+20)*.02+1)*Math.cos((z0+20)*.025);
  const tint=()=>tc.setRGB(1-r()*.22,1-r()*.12,1-r()*.25).getHex();
  const spot=(n,near,f)=>{for(let i=0;i<n;i++){const x=o+r()*CS,z=z0+r()*CS,h=H(x,z);if(h<-1.8||(near&&Math.hypot(x,z)<10))continue;f(x,h,z)}};
  spot(11+(b0<-.3?16:0),1,(x,h,z)=>d.tree.push({x,y:h,z,s:.8+r()*.8,ry:r()*6.28,k:r()<.55?0:1,c:tint()}));
  spot(6,1,(x,h,z)=>d.rock.push({x,y:h,z,s:.7+r()*1.2,ry:r()*6.28,c:tint()}));
  spot(8,1,(x,h,z)=>d.bush.push({x,y:h,z,s:.7+r()*.7,ry:r()*6.28,c:tint()}));
  spot(120,0,(x,h,z)=>d.grass.push({x,y:h,z,s:.7+r()*.9,ry:r()*6.28,c:tint()}));
  spot(b0>0?34:14,0,(x,h,z)=>d.flower.push({x,y:h,z,c:fl[r()*5|0]}));
  spot(5,1,(x,h,z)=>d.mush.push({x,y:h,z,s:.7+r()*.8,ry:r()*6.28,c:tint()}));spot(r()<.6?1:0,1,(x,h,z)=>d.log.push({x,y:h,z,s:.8+r()*.5,ry:r()*6.28,c:tint()}));
  if(r()<.2)spot(2,1,(x,h,z)=>d.crys.push({x,y:h,z,s:1+r(),c:r()<.5?0xb06cff:0x4ad8ff}));
  return{m,d,cx,cz}}
 function rebuild(){const n={};for(const k in IM)n[k]=0;
  const put=(k,x,y,z,s,ry,c)=>{const o=IM[k],i=n[k];if(i>=CAP[k])return;D.position.set(x,y,z);D.rotation.set(0,ry||0,0);D.scale.set(s,s,s);D.updateMatrix();o.setMatrixAt(i,D.matrix);if(c!==undefined){tc.setHex(c);if(k=='pine'||k=='broad'||k=='bush'||k=='grass')tc.multiply(TM);o.setColorAt(i,tc)}n[k]++};
  for(const k in chunks){const d=chunks[k].d;
   for(const t of d.tree){put('sh',t.x,t.y+.08,t.z,3.4*t.s);put(t.k?'broad':'pine',t.x,t.y,t.z,t.s,t.ry,t.c)}
   for(const t of d.rock)put('rock',t.x,t.y,t.z,t.s,t.ry,t.c);for(const t of d.bush)put('bush',t.x,t.y,t.z,t.s,t.ry,t.c);
   for(const t of d.grass)put('grass',t.x,t.y,t.z,t.s,t.ry,t.c);for(const t of d.flower){put('stem',t.x,t.y,t.z,1,0);put('flower',t.x,t.y+.4,t.z,1,0,t.c)}
   for(const t of d.crys)put('crys',t.x,t.y,t.z,t.s,0,t.c);for(const t of d.mush)put('mush',t.x,t.y,t.z,t.s,t.ry,t.c);for(const t of d.log)put('log',t.x,t.y-.1,t.z,t.s,t.ry,t.c)}
  for(const k in IM){IM[k].count=n[k];IM[k].instanceMatrix.needsUpdate=true;if(IM[k].instanceColor)IM[k].instanceColor.needsUpdate=true}}
 function stream(x,z,force){const cx=Math.floor(x/CS),cz=Math.floor(z/CS);if(cx!=lcx||cz!=lcz){lcx=cx;lcz=cz;need=true}if(!need)return;
  let made=0,miss=false,gone=0;
  for(let dx=-RAD;dx<=RAD;dx++)for(let dz=-RAD;dz<=RAD;dz++){const a=cx+dx,b=cz+dz,k=a+','+b;if(a<-10||a>9||b<-10||b>9||chunks[k])continue;if(made>=(force?99:2)){miss=true;continue}chunks[k]=mkChunk(a,b);made++}
  if(!miss)for(const k in chunks){const c=chunks[k];if(Math.abs(c.cx-cx)>RAD+1||Math.abs(c.cz-cz)>RAD+1){sc.remove(c.m);c.m.geometry.dispose();delete chunks[k];gone++}}
  if(made||gone)rebuild();if(!miss)need=false}
 const wt=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x3f9fd0,transparent:true,opacity:.8}));wt.position.y=-2.4;sc.add(wt);
 const sunM=new THREE.Mesh(SP,new THREE.MeshBasicMaterial({color:0xfff6c8,fog:false}));sunM.scale.setScalar(14);sc.add(sunM);
 const cg=mrg([[SP,0,0,0,6,2.2,3.5,0xffffff],[SP,5,.5,.5,4,2,3,0xffffff],[SP,-5,0,-.5,3.5,1.8,3,0xffffff]]),cm=new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),clouds=[];
 for(let i=0;i<12;i++){const m=new THREE.Mesh(cg,cm);m.scale.setScalar(1+rnd());m.position.set((rnd()-.5)*400,55+rnd()*15,(rnd()-.5)*400);sc.add(m);clouds.push(m)}
 stream(0,0,1);
 function applyStage(st){TH=THEMES[(((st||1)-1)%3+3)%3];TM.setRGB(TH.tm[0],TH.tm[1],TH.tm[2]);
  const c2=cv.getContext('2d'),g2=c2.createLinearGradient(0,0,0,256);g2.addColorStop(0,TH.sky[0]);g2.addColorStop(.55,TH.sky[1]);g2.addColorStop(1,TH.sky[2]);c2.fillStyle=g2;c2.fillRect(0,0,2,256);
  sc.background.needsUpdate=true;sc.fog.color.setHex(TH.fog);wt.material.color.setHex(TH.wt);
  for(const k in chunks){const c=chunks[k];sc.remove(c.m);c.m.geometry.dispose();delete chunks[k]}lcx=1e9;need=true;
  const t=pm[me]?pm[me].position:{x:0,z:0};stream(t.x,t.z,1)}
 // ---- эффекты оружия
 const pa=[],pj=[],rgs=[],pmat={},gcv=document.createElement('canvas');gcv.width=gcv.height=64;cx=gcv.getContext('2d');gr=cx.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=gr;cx.fillRect(0,0,64,64);
 const glowT=new THREE.CanvasTexture(gcv),gmat={},glow=(c,s)=>{const m=new THREE.Sprite(gmat[c]||(gmat[c]=new THREE.SpriteMaterial({map:glowT,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));m.scale.setScalar(s);return m};
 const AM=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide},o||{}));
 const ringG=new THREE.RingGeometry(.82,1,40).rotateX(-R9),slashG=new THREE.RingGeometry(.55,1,20,1,0,Math.PI*.9).rotateX(-R9),discG=new THREE.CircleGeometry(1,28).rotateX(-R9);
 function burst(p,c,n,v,s){for(let i=0;i<n&&pa.length<260;i++){const m=new THREE.Mesh(IC,pmat[c]||(pmat[c]=new THREE.MeshBasicMaterial({color:c})));m.position.copy(p);
  m.userData={v:new THREE.Vector3((Math.random()-.5)*v,Math.random()*v*.8+2,(Math.random()-.5)*v),l:.5+Math.random()*.3,s:s||.35};sc.add(m);pa.push(m)}}
 // кольцо/вспышка, которое растёт и гаснет: g геометрия, c цвет, s0→s1 размер, d длительность
 function ring(g,c,p,s0,s1,d,ry,op){const m=new THREE.Mesh(g,AM(c,{opacity:op||.9}));m.position.copy(p);m.rotation.y=ry||0;m.scale.setScalar(s0);sc.add(m);rgs.push({m,s0,s1,d,t:0,op:op||.9})}
 function bolt(a,b){const pts=[],n=9;for(let i=0;i<=n;i++){const t=i/n,p=a.clone().lerp(b,t);if(i&&i<n)p.add(new THREE.Vector3((Math.random()-.5)*1.4,(Math.random()-.5)*.6,(Math.random()-.5)*1.4));pts.push(p)}
  for(const [c,w] of [[0x8ad8ff,1],[0xffffff,0]]){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(w?pts.map(p=>p.clone().add(new THREE.Vector3(.08,0,.08))):pts),new THREE.LineBasicMaterial({color:c,transparent:true}));sc.add(l);rgs.push({m:l,line:1,d:.2,t:0,op:1})}}
 function proj(m,a,b,d,k,end){m.position.copy(a);sc.add(m);pj.push({m,a,b,d,t:0,k,end})}
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 tracer=f=>{const a=V3(f[0],f[1],f[2]),b=V3(f[3],f[4],f[5]),t=f[6],k=f[7]||1,dir=Math.atan2(f[3]-f[0],f[5]-f[2]);
  if(t==0){proj(new THREE.Mesh(FXG.bone,CM),a,b,.14,'spin',()=>burst(b,SK,4,6,.25));return}
  if(t==1){const g=new THREE.Group();g.add(new THREE.Mesh(IC,pmat[0xff3322]||(pmat[0xff3322]=new THREE.MeshBasicMaterial({color:0xff3322}))),glow(0xff5533,1.6));g.children[0].scale.setScalar(.3);proj(g,a,b,.3,0,()=>burst(b,0xff5533,6,6));return}
  if(t==2){ring(slashG,0xffffff,V3(f[0],f[1]-.2,f[2]),2.2*k,3.2*k,.16,dir-R9*1.9,.85);ring(slashG,0x9fe8ff,V3(f[0],f[1]-.25,f[2]),2*k,2.9*k,.2,dir-R9*1.9,.5);return}
  if(t==3){ring(ringG,0xffb04a,a,.5,k,.35);ring(discG,0xff8a2a,a,.3,k*.8,.25,0,.35);burst(a,0xc8a070,14,12,.4);return}
  if(t==4){const g=new THREE.Group();g.add(new THREE.Mesh(FXG.bullet,IVM),glow(0xffe066,.9));g.rotation.y=dir;proj(g,a,b,.07,0,()=>burst(b,0xffe066,3,5,.2));return}
  if(t==5){const m=new THREE.Mesh(FXG.arrow,CM);m.rotation.y=dir;proj(m,a,b,.22,0);return}
  if(t==6){bolt(a,b);const gl=glow(0xbfe8ff,3*k);gl.position.copy(b);sc.add(gl);rgs.push({m:gl,sp:1,s0:3*k,s1:.5,d:.25,t:0,op:1});ring(ringG,0x8ad8ff,V3(b.x,b.y-.7,b.z),.3,2*k,.3);burst(b,0x9fe8ff,8,10,.3);return}
  if(t==7){const m=new THREE.Mesh(FXG.ban,CM);m.scale.setScalar(1.4*k);proj(m,a,b,.55,'boom');return}
  if(t==8){const m=new THREE.Mesh(FXG.flask,CM);proj(m,a,b,.45,'lob',()=>{burst(b,0x63e36a,12,8,.3);ring(ringG,0x63e36a,V3(b.x,b.y-.7,b.z),.3,2,.3)});return}
  if(t==9){ring(ringG,0x9fe8ff,a,.5,k,.45);ring(discG,0xdff6ff,a,.3,k*.9,.35,0,.4);burst(a,0xdff6ff,18,12,.3);return}
  if(t==11){const g=new THREE.Group(),c=new THREE.Mesh(IC,pmat[0xffd04a]||(pmat[0xffd04a]=new THREE.MeshBasicMaterial({color:0xffd04a})));c.scale.setScalar(.28);g.add(c,glow(0xff7a1a,2.2));
   proj(g,a,b,.22,'fire',()=>{burst(b,0xff8a2a,14,10,.4);burst(b,0xffe066,6,7,.3);ring(discG,0xff6a1a,b,.4,3.2*k,.3,0,.6)});return}
  if(t==13)burst(b,0xffffff,3,6,.18)};
 // числа урона (пул спрайтов с подписью)
 const DNP=[];let dni=0;for(let i=0;i<48;i++){const c=document.createElement('canvas');c.width=96;c.height=40;const tx=new THREE.CanvasTexture(c);tx.minFilter=THREE.LinearFilter;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));s.visible=false;s.renderOrder=9;sc.add(s);DNP.push({s,c,tx,l:0})}
 dnum=f=>{const d=DNP[dni=(dni+1)%DNP.length],c=d.c.getContext('2d'),t=String(f[3]);c.clearRect(0,0,96,40);c.font='bold '+(f[4]?34:28)+'px monospace';c.textAlign='center';c.lineWidth=6;
  c.strokeStyle='#000';c.strokeText(t,48,32);c.fillStyle=f[4]?'#ffd21a':'#ffffff';c.fillText(t,48,32);d.tx.needsUpdate=true;d.s.position.set(f[0]+(Math.random()-.5)*.6,f[1],f[2]+(Math.random()-.5)*.6);
  d.k=f[4]?1.35:1;d.s.scale.set(1.9*d.k,.8*d.k,1);d.s.visible=true;d.l=.75;d.s.material.opacity=1};
 function fxTick(dt){
  for(let i=pj.length-1;i>=0;i--){const p=pj[i],m=p.m;p.t+=dt;const u=Math.min(1,p.t/p.d);
   if(p.k=='boom'){m.position.lerpVectors(p.a,p.b,Math.sin(u*Math.PI));m.rotation.y+=dt*22}else{m.position.lerpVectors(p.a,p.b,u);if(p.k=='lob')m.position.y+=Math.sin(u*Math.PI)*3;if(p.k=='spin'||p.k=='lob')m.rotation.x+=dt*18}
   if(p.k=='fire'&&Math.random()<.6)burst(m.position,0xff9a3a,1,2,.22);
   if(u>=1){p.end&&p.end();sc.remove(m);pj.splice(i,1)}}
  for(let i=rgs.length-1;i>=0;i--){const r=rgs[i],m=r.m;r.t+=dt;const u=Math.min(1,r.t/r.d);
   if(r.line)m.material.opacity=Math.random()<.3?.2:1-u;else{m.scale.setScalar(r.s0+(r.s1-r.s0)*(1-(1-u)*(1-u)));m.material.opacity=r.op*(1-u)}
   if(u>=1){sc.remove(m);if(m.geometry!==ringG&&m.geometry!==slashG&&m.geometry!==discG&&!r.sp)m.geometry.dispose();if(!r.sp)m.material.dispose();rgs.splice(i,1)}}
  for(let i=pa.length-1;i>=0;i--){const m=pa[i],u=m.userData;u.v.y-=22*dt;m.position.addScaledVector(u.v,dt);u.l-=dt;m.scale.setScalar(Math.max(.01,u.l*u.s));m.rotation.x+=dt*8;if(u.l<=0){sc.remove(m);pa.splice(i,1)}}
  for(const d of DNP)if(d.l>0){d.l-=dt;d.s.position.y+=dt*2.2;const s=d.k*(1+Math.max(0,d.l-.6)*2);d.s.scale.set(1.9*s,.8*s,1);d.s.material.opacity=Math.min(1,d.l*3);if(d.l<=0)d.s.visible=false}}
 // зоны: ядовитая лужа и торнадо
 const tornG=mrg([0,1,2,3,4].map(i=>[new THREE.CylinderGeometry(1,.75,1,10,1,true),0,.3+i*.75,0,.35+i*.32,.8,.35+i*.32,i%2?0xdfe8ee:0xb8c6d0,[0,i*.7,0]])),
  tornM=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}),poisM=AM(0x58e060,{opacity:.4,blending:THREE.NormalBlending}),
  bubG=new THREE.SphereGeometry(1,8,6),bubM=new THREE.MeshLambertMaterial({color:0x8af08a,transparent:true,opacity:.8});
 function mkZone(q){const g=new THREE.Group();g.userData.k=q[4];
  if(q[4]==1){const t=new THREE.Mesh(tornG,tornM);g.add(t,glow(0xdfefff,3));g.children[1].position.y=1.5;g.userData.t=t}
  else{g.add(new THREE.Mesh(discG,poisM));for(let i=0;i<5;i++){const b=new THREE.Mesh(bubG,bubM),a=i*1.26;b.position.set(Math.cos(a)*.5,.05,Math.sin(a)*.5);b.scale.setScalar(.12);g.add(b)}}
  return g}
 function updZone(m,q){m.position.set(q[1],H(q[1],q[2])+.1,q[2]);const u=m.userData;
  if(u.k==1){u.t.rotation.y+=.35;m.scale.setScalar(q[3]/1.8)}else{m.scale.setScalar(q[3]);m.children.forEach((b,i)=>{if(i){b.position.y=.05+((NOW/600+i*.2)%1)*.2;b.scale.setScalar(.06+.06*Math.sin(NOW/200+i))}})}}
 // ауры у игроков (оружие «Аура»)
 const auraM=AM(0xb06cff,{opacity:.22}),auraE=AM(0xd8a8ff,{opacity:.6});
 const rs=()=>{R.setPixelRatio(Math.min(1,560/innerHeight));R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',rs);rs();
 const pm={},em={},im={},om={},zm={};let NOW=0;
 function sync(map,list,mk,upd,gone){const seen={};for(const q of list){let m=map[q[0]];if(!m){m=map[q[0]]=mk(q);sc.add(m)}seen[q[0]]=1;upd(m,q)}
  for(const id in map)if(!seen[id]){gone&&gone(map[id]);sc.remove(map[id]);delete map[id]}}
 const ang=(m,x,z,k)=>{const d=Math.atan2(x,z)-m.rotation.y;m.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*k};
 // анимация конечностей «как в покадровой»: поза обновляется ~12 раз в секунду
 function limbs(u,hv,dt,st){u.ph+=dt*Math.min(hv,14)*1.1;const qf=Math.floor(NOW/83);if(u.qf===qf)return;u.qf=qf;const sw=Math.sin(u.ph)*Math.min(1,hv/6)*.9;
  u.ll.rotation.x=st==1?.5:st==2?-.7:sw;u.rl.rotation.x=st==1?-.4:st==2?-.5:-sw;u.la.rotation.x=st==1?-2.4:st==2?.9:-sw;u.ra.rotation.x=st==1?-2.4:st==2?.9:sw}
 const IS=[[.75,1.25],[.6,.55],[1.5,2.2],[.7,1.25],[.85,.65],[2,3.4],[.45,.38]],iceM=new THREE.MeshLambertMaterial({color:0xbfe8ff,transparent:true,opacity:.45,depthWrite:false});
 function mkObj(q){const t=q[3],g=new THREE.Group(),b=new THREE.Mesh(obG,obM[t]),sh=mkSh(t==4?5:2.4);b.position.y=7;sh.position.y=.08;g.userData={t};
  if(t==0){g.add(new THREE.Mesh(OG.chest,LM),b,sh);const cv2=document.createElement('canvas');cv2.width=128;cv2.height=64;const tx=new THREE.CanvasTexture(cv2),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.scale.set(2.2,1.1,1);sp.position.y=2.4;g.add(sp);g.userData.lab={cv:cv2,tx,key:''}}
  else if(t<4){const c=new THREE.Mesh(OG.cr[t-1],IVM);c.position.y=2.3;g.add(new THREE.Mesh(OG.base,LM),c,b,sh);g.userData.cr=c}
  else{const sp=new THREE.Group(),dk=new THREE.Mesh(OG.pd,pdM);for(let i=0;i<6;i++){const o=new THREE.Mesh(OG.po,IVM),a=i*1.047;o.position.set(Math.cos(a)*2.4,1.2,Math.sin(a)*2.4);sp.add(o)}
   g.add(new THREE.Mesh(OG.pr,pM),dk,sp,b);g.userData.sp=sp;g.userData.dk=dk}
  return g}
 function updObj(m,q){const u=m.userData;m.position.set(q[1],H(q[1],q[2])+(q[3]==4?.2:0),q[2]);
  if(u.lab){const k=q[5]+(S.g>=q[5]?'y':'n');if(u.lab.key!==k){u.lab.key=k;const c=u.lab.cv.getContext('2d');c.clearRect(0,0,128,64);c.font='bold 40px monospace';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#000';c.strokeText('$'+q[5],64,44);c.fillStyle=S.g>=q[5]?'#ffe14a':'#ff6a5a';c.fillText('$'+q[5],64,44);u.lab.tx.needsUpdate=true}}
  if(u.cr){u.cr.position.y=2.3+Math.sin(NOW/400+q[0])*.2;u.cr.rotation.y+=.03;u.cr.scale.setScalar(q[4]?1.4+.2*Math.sin(NOW/120):1)}
  if(u.sp){u.sp.rotation.y+=.04;u.dk.rotation.y-=.02;u.sp.position.y=Math.sin(NOW/300)*.3}}
 const goneObj=m=>burst(new THREE.Vector3(m.position.x,m.position.y+1,m.position.z),OB[m.userData.t],m.userData.t==4?30:14,8);
 function render(dt){const f=Math.min(1,dt*12),now=performance.now();NOW=now;if(S.st&&S.st!==curSt){curSt=S.st;applyStage(S.st)}dt=Math.max(dt,.001);
  sync(pm,S.p,q=>{DET=2;const m=CH[q[15]|0]();m.position.set(q[1],q[2],q[3]);return m},(m,q)=>{
   const u=m.userData;if(Math.abs(q[1]-m.position.x)+Math.abs(q[3]-m.position.z)>25)m.position.set(q[1],q[2],q[3]);const px=m.position.x,pz=m.position.z,k=Math.min(1,dt*15);
   m.position.x+=(q[1]-px)*k;m.position.z+=(q[3]-pz)*k;m.position.y+=(q[2]-m.position.y)*k;
   const dx=m.position.x-px,dz=m.position.z-pz,hv=Math.hypot(dx,dz)/dt,dead=q[4]<=0;if(hv>.8&&!dead)ang(m,dx,dz,Math.min(1,dt*12));
   limbs(u,dead?0:hv,dt,q[2]-H(q[1],q[3])>.4?1:q[5]?2:0);
   const aw=(q[16]||[]).find(w=>w[0]==6);if(aw&&!u.au){u.au=new THREE.Group();u.au.add(new THREE.Mesh(discG,auraM),new THREE.Mesh(ringG,auraE));m.add(u.au)}
   if(u.au){u.au.visible=!!aw&&!dead;if(aw){u.au.scale.setScalar(3.5*aw[2]*((q[13]&&q[13].rg)||20)/20*(1+.04*Math.sin(NOW/150)));u.au.rotation.y+=dt;u.au.position.y=H(m.position.x,m.position.z)-m.position.y+.12}}m.rotation.x+=((dead?-1.5:q[5]?-.5:0)-m.rotation.x)*Math.min(1,dt*10);u.sh.position.y=H(m.position.x,m.position.z)-m.position.y+.08});
  sync(em,S.e,q=>{const m=mkEnemy(q[3]);m.position.set(q[1],H(q[1],q[2]),q[2]);return m},(m,q)=>{const u=m.userData,px=m.position.x,pz=m.position.z;
   m.position.x+=(q[1]-px)*f;m.position.z+=(q[2]-pz)*f;m.position.y=H(m.position.x,m.position.z)+(u.fy||0);
   const dx=m.position.x-px,dz=m.position.z-pz,hv=Math.hypot(dx,dz)/dt;if(hv>.3)ang(m,dx,dz,Math.min(1,dt*8));
   const w=Math.sin(Math.floor(now/83)*1.1+q[0])*.7;let sq=1;if(!q[4])for(const v of u.us){if(v.ll)limbs(v,hv,dt,0);else if(v.lw){v.lw.rotation.z=-w;v.rw.rotation.z=w}else sq=1+.08*Math.sin(Math.floor(now/83)+q[0])}
   if(q[5]&&!(u.pt>0))u.pt=.12;u.pt=(u.pt||0)-dt;const pk=u.pt>0?1+1.6*u.pt:1;m.scale.set(pk,sq*pk,pk);
   if(q[4]&&!u.ice){const s=IS[u.t];u.ice=new THREE.Mesh(GS[1].IC,iceM);u.ice.scale.set(s[0],s[1],s[0]);u.ice.position.y=s[1]*.85-(u.fy||0);m.add(u.ice)}if(u.ice)u.ice.visible=!!q[4]},
   m=>burst(new THREE.Vector3(m.position.x,m.position.y+.8,m.position.z),m.userData.c,m.userData.big?40:9,9));
  sync(om,S.o||[],mkObj,updObj,goneObj);sync(zm,S.z||[],mkZone,updZone,m=>m.userData.k==0&&burst(m.position,0x63e36a,5,4,.2));
  sync(im,S.i,q=>{const m=mkItem(q[3]);m.position.set(q[1],0,q[2]);return m},(m,q)=>{m.children[0].rotation.y+=dt*3;m.position.set(q[1],H(q[1],q[2])+1+Math.sin(now/300+q[0])*.2,q[2])});
  fxTick(dt);
  clouds.forEach(g=>{g.position.x+=dt*1.5;if(g.position.x>220)g.position.x=-220});
  const mq=S.p.find(a=>a[0]==me),t=pm[me]?pm[me].position:cam.position;stream(t.x,t.z);wt.position.x=t.x;wt.position.z=t.z;
  cam.fov+=((mq&&mq[5]?72:60)-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix();
  cam.position.set(t.x+Math.sin(yaw)*Math.cos(pit)*13,t.y+Math.sin(pit)*13+3,t.z+Math.cos(yaw)*Math.cos(pit)*13);
  cam.position.y=Math.max(cam.position.y,H(cam.position.x,cam.position.z)+1.5);cam.lookAt(t.x,t.y+1.4,t.z);sunM.position.set(cam.position.x+90,cam.position.y+180,cam.position.z+60)}
 const deco=new THREE.Group();deco.visible=false;
 {const ch=new THREE.Mesh(OG.chest,LM);ch.position.set(-3.2,H(-3.2,-2.5),-2.5);ch.rotation.y=.5;const sb=new THREE.Mesh(OG.base,LM),cr=new THREE.Mesh(OG.cr[0],IVM);sb.position.set(4,H(4,-3.5),-3.5);cr.position.set(4,H(4,-3.5)+2.3,-3.5);sb.scale.setScalar(.8);cr.scale.setScalar(.6);deco.add(ch,sb,cr);deco.userData.cr=cr;sc.add(deco)}
 let pv=null,mk=2.4,mkT=2.4;
 window.setPrev=(h,k)=>{if(pv){sc.remove(pv);pv=null}deco.visible=h>=0;if(k!==undefined)mkT=k;if(h<0)return;DET=2;pv=CH[h]();pv.position.set(0,H(0,0),0);sc.add(pv)};
 function menuCam(now,dt){const a=Math.sin(now/4500)*.6,hy=H(0,0);mk+=(mkT-mk)*Math.min(1,dt*4);cam.fov=45;cam.updateProjectionMatrix();
  cam.position.set(Math.sin(a)*6.5,hy+2.6,Math.cos(a)*6.5);const d=new THREE.Vector3(-cam.position.x,0,-cam.position.z).normalize(),r=new THREE.Vector3(-d.z,0,d.x);
  cam.lookAt(r.x*mk,hy+1.4,r.z*mk);pv&&(pv.rotation.y=Math.sin(now/1400)*.35);deco.userData.cr.rotation.y+=dt*2;sunM.position.set(cam.position.x+90,cam.position.y+180,cam.position.z+60)}
 let last=performance.now(),acc=0,ac=0;
 function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
  if(keys.q)yaw+=dt*2;if(keys.e)yaw-=dt*2;
  if(running){const m=mv(),j=fj||keys[' ']?1:0,s=fs||keys.shift||keys.c?1:0;
   if(host){inp[0]={x:m[0],z:m[1],j,s};if(multi||$('ui').style.display=='none')step(dt);acc+=dt;
    if(acc>=.066){acc=0;snap();S.f.forEach(tracer);S.dn.forEach(dnum);const str=peers.length?JSON.stringify(S):'';peers.forEach(p=>p.dc.readyState=='open'&&p.dc.send(str));S.f=[]}}
   else{ac+=dt;if(ac>=.05&&cdc&&cdc.readyState=='open'){ac=0;cdc.send(JSON.stringify({k:'i',x:m[0],z:m[1],j,s}))}}
   render(dt);hud()}else if(pv)menuCam(now,dt);
  R.render(sc,cam)}
 requestAnimationFrame(loop)}
