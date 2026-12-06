// World-space, serializable atmosphere shared by the terrain worker and renderer.
(() => {
  'use strict';
  const H=window.Hidamari,A=H.Arch;
  const C=['#ffe0a0','#ffc784','#bdf4da','#e5eeff','#ffd2e5','#f29b5b','#fff3d6'].map(H.Math.hexToRgb);
  const fract=x=>x-Math.floor(x),random=n=>fract(Math.sin(n*127.1+311.7)*43758.5453);
  function regionFor(x){return x<-100?'kyoto':x>330?'snow':'main';}
  function prepare(){
    if(A.Scene.archipelagoAtmosphere)return A.Scene.archipelagoAtmosphere;
    const k=A.Scene.kyotoSakuraNav,s=A.Scene.snowVillageNav;
    const regions=[{id:'main',x:158,z:157,rx:146,rz:146,y:8,paths:[]}];
    if(k)regions.unshift({id:'kyoto',x:k.ox,z:k.oz,rx:k.rx*.96,rz:k.rz*.96,y:k.yTown,paths:k.walkPaths});
    if(s)regions.push({id:'snow',x:s.ox,z:s.oz,rx:s.rx*.96,rz:s.rz*.96,y:s.yLow,paths:s.walkPaths});
    const highest={main:0,kyoto:0,snow:0};
    for(const b of A.Scene.microBoxes){
      const id=regionFor(b.cx),cp=Math.cos(b.pitch),sp=Math.sin(b.pitch),cr=Math.cos(b.roll),sr=Math.sin(b.roll);
      highest[id]=Math.max(highest[id],b.cy+(Math.abs(cp*sr)*b.sx+Math.abs(cp*cr)*b.sy+Math.abs(sp)*b.sz)/2);
      // Low-emission washi still illuminates its surroundings. Keep frame contrast.
      const [r,g,bl]=b.col,e=Math.abs(b.emit);
      if(id!=='main'&&e>=.24&&r>g*.95&&g>.22&&bl<g*.82){
        b.emit=Math.min(.38,Math.max(.24,.28+Math.min(e,2)*.035));b.warmFixture=true;
      }
    }
    for(const f of A.Scene.floatingIslets||[])highest.main=Math.max(highest.main,f.y+7);
    for(const f of A.Scene.floatingCrystals||[])highest.main=Math.max(highest.main,(f.y||0)+5);
    const ceiling=Math.max(...Object.values(highest)),particles=[],lanterns=[],pools=[],bins=new Set();
    const addPool=(id,x,y,z,rad=12,gain=.62)=>{
      const key=id+':'+Math.round(x/7)+':'+Math.round(z/7)+':'+Math.round(y/3);
      if(bins.has(key))return;bins.add(key);
      const l={x,y:y+2.1,z,r:1,g:.63+random(x+z)*.13,b:.25+random(z)*.08,rad,gain,atmosphere:id};
      A.Scene.staticLights.push(l);pools.push(l);
    };
    for(const reg of regions){
      if(reg.id!=='main'){
        // Follow the actual surveyed promenade, stage, terrace and stair elevations.
        for(const path of reg.paths)for(let j=1;j<path.length;j++){
          const a=path[j-1],b=path[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/11);
          for(let q=0;q<=n;q++){const u=q/Math.max(1,n);addPool(reg.id,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u);}
        }
      }
      const count=reg.id==='kyoto'?1350:reg.id==='snow'?1220:860;
      for(let i=0;i<count;i++){
        const seed=i+reg.x*13,angle=i*2.39996323,rad=Math.sqrt((i+.5)/count);
        let x=reg.x+Math.cos(angle)*reg.rx*rad,z=reg.z+Math.sin(angle)*reg.rz*rad,y=reg.y;
        const path=reg.paths[i%Math.max(1,reg.paths.length)];
        if(path&&i%3===0){const a=path[0],b=path[path.length-1],u=random(seed);x=a[0]+(b[0]-a[0])*u+(random(seed+1)-.5)*5;z=a[2]+(b[2]-a[2])*u+(random(seed+2)-.5)*5;y=a[1]+(b[1]-a[1])*u;}
        else if(reg.id==='snow')y=z<s.oz-83?s.yTop:z<s.oz-48?s.yThird:z<s.oz-12?s.yMid:s.yLow;
        else if(reg.id==='kyoto')y=z<k.oz-110?k.yPeak:z<k.oz-42?k.yUpper:z<k.oz+55?k.yTown:k.yPlaza;
        let kind=i%5===0?'star':i%2?'firefly':'mote';
        if(reg.id==='kyoto'&&i%3===1)kind=i%11===1?'leaf':'petal';
        if(reg.id==='snow'&&i%3!==0)kind='snow';
        particles.push({island:reg.id,kind,x,y:y+1.2+random(seed+3)*(kind==='star'?58:kind==='snow'?35:12),z,phase:random(seed+4)*Math.PI*2,size:kind==='snow'?.075+random(seed+5)*.09:kind==='petal'?.14+random(seed+5)*.12:.07+random(seed+5)*.11,color:i%7});
      }
    }
    // Water lanterns use actual water-tile elevations; keep them away from pool edges.
    const waterBins=new Set();
    for(const w of A.Scene.waterTiles){
      const id=regionFor(w.x);if(id==='main')continue;
      const isKyotoCanal=id==='kyoto'&&Math.abs(w.z-(k.oz+78))<7;
      const isMirror=id==='kyoto'&&Math.hypot((w.x-(k.ox+124))/39,(w.z-(k.oz-84))/26)<1;
      const isRice=id==='kyoto'&&w.z>k.oz+148&&w.z<k.oz+210;
      const isSnow=id==='snow'&&Math.abs(w.x-s.ox)<6&&w.z>146&&w.z<280;
      if(!(isKyotoCanal||isMirror||isRice||isSnow))continue;
      const key=id+':'+Math.floor(w.x/13)+':'+Math.floor(w.z/13);
      if(waterBins.has(key))continue;waterBins.add(key);
      // Existing snow lanterns already occupy the central river line.
      if(isSnow&&s.floatingLanterns?.some(l=>Math.hypot(l.x-w.x,l.z-w.z)<3))continue;
      const l={island:id,x:w.x,y:w.y+.15,z:w.z,phase:random(w.x+w.z)*6.28};lanterns.push(l);addPool(id,l.x,l.y-.3,l.z,10,.42);
    }
    // Falls and bathing courtyards receive reflection pools at their measured levels.
    for(const w of A.Scene.skyWaterfalls)if(w.x>330){addPool('snow',w.x-w.width*.55,w.bottomY,w.z,18,.60);addPool('snow',w.x+w.width*.55,w.bottomY,w.z,18,.60);}
    for(const st of A.Scene.steamSpots)if(st.owner==='master_aburaya'&&st.name!=='chimney')addPool('snow',st.x,st.y,st.z,11,.52);
    const data={version:120,regions:regions.map(({paths,...r})=>r),highest,ceiling,flightFloor:ceiling+16,particles,lanterns,pools};
    A.Scene.archipelagoAtmosphere=data;data.airspace=H.SkySimulation.buildAirspace();H.SkyFestival.prepare();return data;
  }
  function visible(x,y,z,r,cam,vp){
    if(cam&&Math.hypot(x-cam[0],y-cam[1],z-cam[2])>1300)return false;
    if(!vp)return true;
    const w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15],cx=vp[0]*x+vp[4]*y+vp[8]*z+vp[12],cy=vp[1]*x+vp[5]*y+vp[9]*z+vp[13];
    return w+r*3>0&&Math.abs(cx)<w+r*4&&Math.abs(cy)<w+r*4;
  }
  const AUTUMN_COLS=['#e85a34','#f5a638','#d93b2b','#ffd15c'].map(H.Math.hexToRgb);
  const SPRING_COLS=['#ffd2e8','#ffeaf4','#ffb8dc'].map(H.Math.hexToRgb);
  const SUMMER_COLS=['#aef7d8','#fff4b8','#8fe8ff'].map(H.Math.hexToRgb);
  function draw(push,t,night,cam,vp,season=0){
    const d=A.Scene.archipelagoAtmosphere;if(!d)return;
    const active={main:true,kyoto:true,snow:true};
    if(cam){
      for(let i=0;i<d.regions.length;i++){
        const r=d.regions[i];
        active[r.id]=Math.hypot(r.x-cam[0],r.z-cam[2])<r.rx+460;
      }
    }
    const list=d.particles;
    // Season-aware particle rendering across all 3 islands (even in bright daylight & twilight!)
    for(let i=0;i<list.length;i++){
      const p=list[i];
      if(!active[p.island])continue;
      // Adapt seasonal falling particles across Main & Kyoto while keeping Snow Island snowy
      let kind=p.kind;
      if(p.island!=='snow'&&(kind==='petal'||kind==='leaf'||kind==='snow')){
        if(season===0)kind='petal';
        else if(season===2)kind='leaf';
        else if(season===3)kind='snow';
        else kind='mote';
      }
      const falling=kind==='petal'||kind==='leaf'||kind==='snow';
      // Allow sunlit floating spirit motes to shimmer gently in daytime too!
      if(!falling&&night<.06&&(i%3!==0))continue;
      const a=p.phase,x=p.x+Math.sin(t*.13+a)*2.4,z=p.z+Math.cos(t*.11+a)*2.1;
      const y=p.y+(falling?((a*2-t*(kind==='snow'?.28:.43))%8+8)%8-4:Math.sin(t*.5+a)*1.15);
      if(!visible(x,y,z,1,cam,vp))continue;
      let col;
      if(kind==='snow')col=C[3];
      else if(kind==='petal')col=SPRING_COLS[i%3];
      else if(kind==='leaf')col=AUTUMN_COLS[i%4];
      else if(season===1)col=SUMMER_COLS[i%3];
      else col=C[p.color];
      const s=p.size*(falling&&season===2?1.25:1.0);
      const dayShimmer=falling?(kind==='snow'?.24:.15):(0.18+0.24*night)*(.55+.45*Math.sin(t*1.3+a));
      push(x,y,z,s,falling?s*.28:s,s*.72,t*.3+a,falling?Math.sin(t+a)*.65:0,falling?Math.cos(t*.7+a):0,col,dayShimmer);
      if(kind==='star'&&night>.35)push(x,y,z,s*.25,s*2.5,s*.25,0,0,0,C[6],dayShimmer*.72);
    }
    for(const l of d.lanterns){
      if(!visible(l.x,l.y,l.z,1,cam,vp))continue;
      const y=l.y+Math.sin(t*.7+l.phase)*.045,x=l.x+Math.sin(t*.1+l.phase)*.18;
      push(x,y,l.z,.62,.10,.62,0,0,0,C[5],0);
      push(x,y+.27,l.z,.36,.45,.36,0,0,0,C[1],.32);
      push(x,y+.53,l.z,.49,.07,.49,0,0,0,C[5],0);
      for(const side of [-1,1])push(x+side*.21,y+.27,l.z+.21,.045,.48,.045,0,0,0,C[5],0);
    }
  }
  H.ArchipelagoAtmosphere={prepare,draw,visible,regionFor};
})();
