// Master Ultra-Fine Micro-Voxel Grand Snow Onsen Bathhouse ("Aburaya" / 巨大湯屋・油屋クラス v110)
// 360-degree four-storey landmark: continuous snow quilts, compiled union faces and dynamic steam.
// - Grounded 8-course multi-tone ashlar stone plinth + flush front stone staircase matching exact front road Y
// - 1F Grand Karahafu Entrance Porch w/ Gegyo, golden signboard, 7-panel vermilion/indigo Noren + PEEK-INSIDE Lobby
//   (timber Bandai reception, Getabako shoe racks, glowing Andon lanterns, steaming emerald-milky Grand Bath w/ tubs & stools)
//   + Cantilevered West Yukimi Rotenburo Deck (bamboo fence, boulder rock bath, steam plumes, Yukimi stone lantern)
// - 2F & 3F Deep Vermilion Open-Baluster 4-sided Galleries, 3F Projecting Karahafu Pavilion, ultra-fine Kumiko Shoji,
//   Circular Round Windows (丸窓), peek-inside Fusuma & Zataku guest rooms, and evenly spaced red round lanterns (emit 0.26..0.36)
// - 4F Crown Belvedere Tower (振鷺閣風) w/ verdigris-copper roof, Golden Hoju & 4 Golden Shachihoko
// - Ultra-dense 4-side Hon-gawara tile wave ribs, round eave tiles, double rafters, 3-tier Tokyō brackets,
//   continuous thick snow quilts (雪布団) & hanging crystalline icicles (つらら)
// - 360-degree side & rear detail: 3-story Exterior Vermilion Staircase Tower, Boiler Room w/ furnace glow & tall
//   single rear Brick/Copper Chimney with registered animated steam, rear covered service porch & firewood racks!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3 } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  // Compile the landmark's union surface before the normal district micro-box batching.
  // Shared joints and covered parts of coplanar faces are clipped, never depth-biased.
  // Rectangles are split only where needed; neighbouring edges keep identical positions.
  function finishSurfaces(boxes, start) {
    const input=boxes.splice(start), faces=[],bins=new Map(),patches=[];
    const eps=1e-7, axes=['cx','cy','cz'],sizes=['sx','sy','sz'];
    const cut=(pieces,b)=>{
      const out=[];
      for(const a of pieces){
        const x0=Math.max(a[0],b[0]),x1=Math.min(a[1],b[1]);
        const y0=Math.max(a[2],b[2]),y1=Math.min(a[3],b[3]);
        if(x1-x0<=eps||y1-y0<=eps){out.push(a);continue;}
        if(x0-a[0]>eps)out.push([a[0],x0,a[2],a[3]]);
        if(a[1]-x1>eps)out.push([x1,a[1],a[2],a[3]]);
        if(y0-a[2]>eps)out.push([x0,x1,a[2],y0]);
        if(a[3]-y1>eps)out.push([x0,x1,y1,a[3]]);
      }
      return out;
    };
    // All authored box rotations here are quarter-turns. Preserve face masks on conversion.
    for(const b of input) {
      const a=Math.round(b.yaw/(Math.PI/2));
      if(Math.abs(b.yaw-a*Math.PI/2)>eps||Math.abs(b.pitch)>eps||Math.abs(b.roll)>eps)continue;
      const c=Math.cos(b.yaw),s=Math.sin(b.yaw),old=b.faces??63;
      let mask=old&12;
      for(const [f,nx,nz]of [[0,1,0],[1,-1,0],[4,0,1],[5,0,-1]])if(old&(1<<f)){
        const x=nx*c+nz*s,z=-nx*s+nz*c;
        mask|=1<<(Math.abs(x)>.5?(x>0?0:1):(z>0?4:5));
      }
      if(Math.abs(a)%2)[b.sx,b.sz]=[b.sz,b.sx];
      b.yaw=0;b.faces=mask;
      // A shared 4cm construction lattice makes every distinct parallel layer at
      // least 0.04m apart. Snap endpoints, never centres, to keep quilt seams closed.
      for(let axis=0;axis<3;axis++) {
        const lo=Math.round((b[axes[axis]]-b[sizes[axis]]/2)/0.04)*0.04;
        let hi=Math.round((b[axes[axis]]+b[sizes[axis]]/2)/0.04)*0.04;
        if(hi-lo<0.039)hi=lo+0.04;
        b[axes[axis]]=(lo+hi)/2;b[sizes[axis]]=hi-lo;
      }
    }
    for(let bi=0;bi<input.length;bi++){
      const b=input[bi];if(Math.abs(b.yaw)>eps||Math.abs(b.pitch)>eps||Math.abs(b.roll)>eps)continue;
      for(let f=0;f<6;f++)if((b.faces??63)&(1<<f)){
        const ax=f>>1,sg=f%2?-1:1,uv=[0,1,2].filter(k=>k!==ax);
        const plane=b[axes[ax]]+sg*b[sizes[ax]]/2;
        const rect=[b[axes[uv[0]]]-b[sizes[uv[0]]]/2,b[axes[uv[0]]]+b[sizes[uv[0]]]/2,
          b[axes[uv[1]]]-b[sizes[uv[1]]]/2,b[axes[uv[1]]]+b[sizes[uv[1]]]/2];
        const face={bi,f,ax,sg,uv,plane,rect,parts:[rect]},seen=new Set();
        const key=ax+':'+Math.round(plane*1e6)+':';
        for(let v=Math.floor(rect[2]/2);v<=Math.floor((rect[3]-eps)/2);v++)for(let u=Math.floor(rect[0]/2);u<=Math.floor((rect[1]-eps)/2);u++){
          const k=key+u+':'+v,list=bins.get(k)||[];
          for(const j of list)if(!seen.has(j)){
            seen.add(j);const other=faces[j];
            if(Math.abs(other.plane-plane)>1e-6||other.bi===bi)continue;
            if(sg===other.sg)other.parts=cut(other.parts,rect);
            else {other.parts=cut(other.parts,rect);face.parts=cut(face.parts,other.rect);}
          }
          list.push(faces.length);bins.set(k,list);
        }
        faces.push(face);
      }
    }
    let clipped=0,fragments=0;
    for(const f of faces){
      if(f.parts.length===1&&f.parts[0]===f.rect)continue;
      clipped++;const b=input[f.bi];
      if(!f.parts.length){b.faces&=~(1<<f.f);continue;}
      const minU=b[axes[f.uv[0]]]-b[sizes[f.uv[0]]]/2;
      const minV=b[axes[f.uv[1]]]-b[sizes[f.uv[1]]]/2;
      (b.faceRects??={})[f.f]=f.parts.map(r=>[(r[0]-minU)/b[sizes[f.uv[0]]],
        (r[1]-minU)/b[sizes[f.uv[0]]],(r[2]-minV)/b[sizes[f.uv[1]]],(r[3]-minV)/b[sizes[f.uv[1]]]]);
      fragments+=f.parts.length;
    }
    for(const b of input)if(b.faces!==0)boxes.push(b);
    return {inputBoxes:input.length,outputBoxes:boxes.length-start,clippedFaces:clipped,faceFragments:fragments};
  }


  function buildMasterAburaya(cx, baseY, cz, yaw = 0) {
    const start = A.Scene.microBoxes.length;
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const roofAudit = [], gardenObjects = [];
    const steam = (name, x, y, z, profile = {}) => {
      const p = F.pt(x, y, z);
      A.Scene.steamSpots.push({x:p[0], y:p[1], z:p[2], snow:true,
        owner:'master_aburaya', name, profile:'soft-plume', count:6, height:3.2,
        period:5.8, width:0.5, size:0.55, phase:A.Scene.steamSpots.length*0.173, ...profile});
    };

    // Rich Spirited-Away / Dogo-Onsen winter palette (strictly balanced emit 0.24..0.36 -> ZERO whiteout!)
    const VERM       = '#b82c22';
    const VERM_DEEP  = '#8e2018';
    const VERM_HI    = '#cc3c2e';
    const CEDAR_DARK = '#341e12';
    const CEDAR_MID  = '#4e2f1c';
    const CEDAR_WARM = '#6e452a';
    const PLANK_COLS = ['#724a2b', '#7d5432', '#664125', '#845a36'];
    const PLASTER    = '#f1e8d6';
    const SLATE_DARK = '#252d3b';
    const SLATE_MID  = '#323d4f';
    const SLATE_RIB  = '#414f66';
    const SLATE_CAP  = '#54647d';
    const COPPER_DK  = '#254f45';
    const COPPER_MD  = '#316658';
    const COPPER_HI  = '#407e6e';
    const GOLD_DARK  = '#9a6e18';
    const GOLD_MATTE = '#d6a42c';
    const GOLD_LIGHT = '#ecc54a';
    const WASHI      = '#d79a4c';
    const AMBER = ['#c77d32','#d68f46','#dfa254','#ce8438'];
    const SNOW_HI    = '#f6faff';
    const SNOW_MID   = '#e6eff9';
    const SNOW_SHD   = '#d5e2f2';
    const ICE_COLS   = ['#cde8fa', '#dff2ff', '#b8dcf5'];
    const STONES     = ['#6e7480', '#7f8592', '#626874', '#8e94a0', '#767c88'];
    const MOSS_ROCK  = ['#5c6862', '#6b7670', '#505b56', '#76807b'];
    const BRICK_COLS = ['#7d3b2e', '#8e4536', '#6e3226', '#984d3d'];
    const ONSEN_W1   = '#72cbbd';
    const ONSEN_W2   = '#c6eee8';
    const INDIGO     = '#233654';

    // Strict non-coplanar Kumiko Shoji w/ recessed peek-inside room depth (Fusuma + Zataku!)
    const addGuestShoji = (lx, ly, lz, w, h, rotY = 0, emit = 0.30, withRoom = true) => {
      const c = Math.cos(rotY), s = Math.sin(rotY);
      const pt = (u, out) => [lx + u * c + out * s, lz - u * s + out * c];
      if (withRoom) {
        // Warm recessed interior room backing (-0.18m behind washi) + dark fusuma screen & low zataku table!
        const [rx, rz] = pt(0, -0.16);
        F.box(rx, ly, rz, w * 0.94, h * 0.92, 0.08, '#543520', 0, rotY);
        const [tx, tz] = pt(0, -0.09);
        F.box(tx, ly - h * 0.28, tz, w * 0.42, 0.14, 0.10, '#3a2012', 0, rotY);
      }
      const [wx, wz] = pt(0, 0);
      F.box(wx, ly, wz, w, h, 0.08, AMBER[Math.abs(Math.round(lx*3+ly))%AMBER.length], emit, rotY);
      const cols = Math.max(5, Math.round(w / 0.36));
      const rows = Math.max(4, Math.round(h / 0.42));
      for (let i = 0; i <= cols; i++) {
        const u = lerp(-w * 0.5, w * 0.5, i / cols);
        const [bx, bz] = pt(u, 0.125);
        F.box(bx, ly, bz, (i === 0 || i === cols) ? 0.12 : 0.055, h + 0.06, 0.07, CEDAR_DARK, 0, rotY);
      }
      for (let j = 0; j <= rows; j++) {
        const v = lerp(-h * 0.5, h * 0.5, j / rows);
        const [bx, bz] = pt(0, 0.23);
        F.box(bx, ly + v, bz, w + 0.06, (j === 0 || j === rows) ? 0.12 : 0.055, 0.07, CEDAR_DARK, 0, rotY);
      }
    };

    // Sculpted Circular Round Window (丸窓) w/ octagonal timber frame & radiating kumiko bars!
    const addRoundWindow = (lx, ly, lz, rad, rotY = 0, emit = 0.32) => {
      const c = Math.cos(rotY), s = Math.sin(rotY);
      const pt = (u, out) => [lx + u * c + out * s, lz - u * s + out * c];
      // Multi-slice circular glowing washi disc
      for (let k = -3; k <= 3; k++) {
        const v = (k / 3.4) * rad;
        const hw2 = Math.sqrt(Math.max(0.04, rad * rad - v * v));
        const [wx, wz] = pt(0, 0);
        F.box(wx, ly + v, wz, hw2 * 2, (rad * 2) / 7 - 0.015, 0.07, WASHI, emit, rotY);
      }
      // 12-segment circular dark-timber frame ring (+0.07m proud!)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const [fx, fz] = pt(Math.cos(a) * rad, 0.135);
        F.box(fx, ly + Math.sin(a) * rad, fz, 0.12, 0.12, 0.09, CEDAR_DARK, 0, rotY);
      }
      // Fine internal bamboo lattice crossbars
      for (const u of [-rad * 0.42, 0, rad * 0.42]) {
        const hh = Math.sqrt(Math.max(0.05, rad * rad - u * u)) * 1.92;
        const [bx, bz] = pt(u, 0.265);
        F.box(bx, ly, bz, 0.05, hh, 0.06, CEDAR_WARM, 0, rotY);
      }
      const [hx, hz] = pt(0, 0.36);
      F.box(hx, ly, hz, rad * 1.92, 0.05, 0.06, CEDAR_WARM, 0, rotY);
    };

    // Sculpted Red Round Hanging Lantern (赤い丸提灯, emit 0.30..0.34!)
    const addRedLantern = (lx, ly, lz, rad = 0.26, emit = 0.32) => {
      F.detail(lx, ly + rad * 1.45, lz, 0.05, rad * 0.8, 0.05, CEDAR_DARK);
      F.detail(lx, ly + rad * 1.00, lz, rad * 1.15, 0.08, rad * 1.15, CEDAR_DARK);
      F.detail(lx, ly + rad * 0.48, lz, rad * 1.55, rad * 0.65, rad * 1.55, '#e84a32', emit);
      F.detail(lx, ly,              lz, rad * 1.80, rad * 0.72, rad * 1.80, '#ff7a44', emit);
      F.detail(lx, ly - rad * 0.48, lz, rad * 1.55, rad * 0.65, rad * 1.55, '#e84a32', emit);
      F.detail(lx, ly - rad * 0.98, lz, rad * 1.10, 0.08, rad * 1.10, GOLD_DARK);
    };

    // ULTRA-FINE 4-SIDE HON-GAWARA CURVED ROOF + 3-TIER TOKYŌ BRACKETS + DOUBLE RAFTERS + 3D SNOW DRIFTS + ICICLES!
    const addUltraSnowRoof = (yEave, wallHW, wallHD, opt = {}) => {
      const tiers = opt.tiers || 8;
      const stepH = opt.stepH || 0.34;
      const eaveX = opt.eaveX ?? 2.1, eaveZ = opt.eaveZ ?? 2.0;
      const rHW = wallHW + eaveX, rHD = wallHD + eaveZ;
      const topHW = opt.topHW ?? Math.max(wallHW * 0.56, 2.2);
      const topHD = opt.topHD ?? 0.65;
      const liftMax = opt.upturn ?? 0.72;
      const copper = !!opt.copper;
      const cDark = copper ? COPPER_DK : SLATE_DARK;
      const cMid  = copper ? COPPER_MD : SLATE_MID;
      const cRib  = copper ? COPPER_HI : SLATE_RIB;
      const cCap  = copper ? '#569c8a' : SLATE_CAP;

      // 1. 3-Tier Tokyō Brackets (三手先斗組) around all 4 eaves
      const brkStepX = Math.max(2.0, (wallHW * 2) / Math.max(4, Math.round(wallHW * 0.85)));
      for (const sz of [-1, 1]) {
        for (let bx = -wallHW + 0.5; bx <= wallHW - 0.4; bx += brkStepX) {
          F.detail(bx, yEave - 0.68, sz * (wallHD + 0.24), 0.26, 0.16, 0.42, VERM_DEEP);
          F.detail(bx, yEave - 0.48, sz * (wallHD + 0.52), 0.74, 0.14, 0.38, VERM);
          F.detail(bx, yEave - 0.26, sz * (wallHD + 0.88), 0.28, 0.16, 0.66, CEDAR_DARK);
        }
        F.detail(0, yEave - 0.12, sz * (wallHD + 1.05), (wallHW + 1.2) * 2, 0.18, 0.22, CEDAR_DARK);
      }
      const brkStepZ = Math.max(2.0, (wallHD * 2) / Math.max(3, Math.round(wallHD * 0.85)));
      for (const sx of [-1, 1]) {
        for (let bz = -wallHD + 0.5; bz <= wallHD - 0.4; bz += brkStepZ) {
          F.detail(sx * (wallHW + 0.24), yEave - 0.68, bz, 0.42, 0.16, 0.26, VERM_DEEP);
          F.detail(sx * (wallHW + 0.52), yEave - 0.48, bz, 0.38, 0.14, 0.74, VERM);
          F.detail(sx * (wallHW + 0.88), yEave - 0.26, bz, 0.66, 0.16, 0.28, CEDAR_DARK);
        }
        F.detail(sx * (wallHW + 1.05), yEave - 0.12, 0, 0.22, 0.18, (wallHD + 1.2) * 2, CEDAR_DARK);
      }

      // 2. Double-Layer Exposed Timber Rafters (地垂木 + 飛檐垂木) on all 4 eaves
      const nRX = Math.max(20, Math.round((rHW * 2) / 0.48));
      for (const sz of [-1, 1]) {
        for (let i = 0; i <= nRX; i++) {
          const rx = lerp(-(rHW - 0.22), rHW - 0.22, i / nRX);
          F.detail(rx, yEave - 0.04, sz * (wallHD + eaveZ * 0.42), 0.08, 0.10, eaveZ * 0.82, CEDAR_MID);
          if (i % 2 === 0) F.detail(rx, yEave + 0.05, sz * (wallHD + eaveZ * 0.72), 0.075, 0.09, eaveZ * 0.58, CEDAR_WARM);
        }
      }
      const nRZ = Math.max(16, Math.round((rHD * 2) / 0.48));
      for (const sx of [-1, 1]) {
        for (let i = 0; i <= nRZ; i++) {
          const rz = lerp(-(rHD - 0.22), rHD - 0.22, i / nRZ);
          F.detail(sx * (wallHW + eaveX * 0.42), yEave - 0.04, rz, eaveX * 0.82, 0.10, 0.08, CEDAR_MID);
          if (i % 2 === 0) F.detail(sx * (wallHW + eaveX * 0.72), yEave + 0.05, rz, eaveX * 0.58, 0.09, 0.075, CEDAR_WARM);
        }
      }

      // A watertight 0.28m quilt. Every cell exists: no threshold, random holes or stripes.
      // Each snow underside is 0.08m above its own tile top; neighbouring columns overlap
      // vertically, so their shared internal faces can be removed without exposing dark ribs.
      const rBaseY=yEave+0.12, rise=(tiers-1)*stepH+stepH*0.5;
      const topY=rBaseY+rise;
      const sxSnow=rHW-0.34, szSnow=rHD-0.34;
      const nx=Math.ceil(sxSnow*2/0.28), nz=Math.ceil(szSnow*2/0.28);
      const dx=sxSnow*2/nx, dz=szSnow*2/nz;
      let cells=0, minimumGap=Infinity;
      for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++) {
        const x=-sxSnow+(ix+0.5)*dx, z=-szSnow+(iz+0.5)*dz;
        if(opt.ridge===false && Math.abs(x)+dx/2<topHW-0.15 && Math.abs(z)+dz/2<topHD-0.15)continue;
        const t=Math.max(0,Math.min(1,Math.max((Math.abs(x)-topHW)/(rHW-topHW),(Math.abs(z)-topHD)/(rHD-topHD))));
        const corner=Math.pow(Math.min(Math.abs(x)/rHW,Math.abs(z)/rHD),3);
        const surface=rBaseY+(1-t)*rise+liftMax*Math.pow(t,3)*corner+0.52;
        const thick=0.46+0.10*Math.pow(t,2), bottom=surface-thick, tileTop=bottom-0.08;
        const base=rBaseY-0.30, tileH=Math.max(0.12,tileTop-base);
        F.detail(x,base+tileH/2,z,dx,tileH,dz,cDark,0,0,NO_BOTTOM);
        Object.assign(A.Scene.microBoxes.at(-1),{abRoof:roofAudit.length,abCell:cells,abPart:'roof-tile'});
        F.detail(x,bottom+thick/2,z,dx,thick,dz,SNOW_HI,0,0,NO_BOTTOM);
        Object.assign(A.Scene.microBoxes.at(-1),{abRoof:roofAudit.length,abCell:cells,abPart:'roof-snow'});
        minimumGap=Math.min(minimumGap,bottom-tileTop);cells++;
      }
      roofAudit.push({eaveY:baseY+yEave,cells,cellX:dx,cellZ:dz,snowTileClearance:minimumGap});
      // Only the lowest tile course, round eave ends and timber remain exposed.
      for(const side of [-1,1]) {
        const countX=Math.ceil(rHW*2/0.24),countZ=Math.ceil(rHD*2/0.24);
        for(let i=0;i<countX;i++) {
          const x=(i+0.5-countX/2)*(rHW*2/countX), lift=Math.pow(Math.abs(x)/rHW,3)*liftMax;
          F.detail(x,rBaseY+0.04+lift,side*(rHD-0.10),0.14,0.12,0.46,cRib);
          F.detail(x,rBaseY+0.02+lift,side*(rHD+0.10),0.18,0.18,0.18,cCap);
          if(i%5===1)F.detail(x,rBaseY-0.24+lift,side*(rHD+0.16),0.05,0.42,0.05,ICE_COLS[i%3]);
        }
        for(let i=0;i<countZ;i++) {
          const z=(i+0.5-countZ/2)*(rHD*2/countZ), lift=Math.pow(Math.abs(z)/rHD,3)*liftMax;
          F.detail(side*(rHW-0.10),rBaseY+0.04+lift,z,0.46,0.12,0.14,cRib);
          F.detail(side*(rHW+0.10),rBaseY+0.02+lift,z,0.18,0.18,0.18,cCap);
        }
      }

      // 6. Four exposed corner eave finials; all mid-slope hip tiles stay under snow.
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        for (let k = 9; k < 10; k++) {
          const uk = k / 9;
          const hx = sx * lerp(topHW + 0.15, rHW + 0.20, uk);
          const hz = sz * lerp(topHD + 0.15, rHD + 0.20, uk);
          const hy = lerp(topY + 0.12, rBaseY + 0.16, uk) + Math.pow(uk, 2.4) * (liftMax + 0.16);
          F.detail(hx, hy, hz, 0.36, 0.24, 0.36, k === 9 ? GOLD_DARK : cDark);
        }
      }

      // 7. Main Ridge Beam (大棟) + Optional Golden Hoju / Shachihoko
      if (opt.ridge !== false) {
        F.detail(0, topY + 0.84, 0, topHW * 2 + 0.55, 0.42, 0.72, cDark);
        for (const sx of [-1, 1]) {
          F.detail(sx * (topHW + 0.24), topY + 1.14, 0, 0.44, 0.66, 0.58, cDark);
          if (opt.shachihoko) {
            // Sculpted Golden Shachihoko (金鯱)
            const ox = sx * (topHW + 0.24);
            F.detail(ox, topY + 1.60, 0, 0.34, 0.50, 0.36, GOLD_MATTE, 0.22);
            F.detail(ox + sx * 0.14, topY + 2.00, 0, 0.26, 0.46, 0.24, GOLD_LIGHT, 0.26);
            F.detail(ox + sx * 0.24, topY + 2.32, 0, 0.18, 0.28, 0.16, GOLD_LIGHT, 0.28);
          }
        }
      }
      return topY + 0.35;
    };

    // Sculpted Curved Karahafu Arch Roof Helper (唐破風庇 + 積雪 + つらら + 懸魚!)
    const addKarahafu = (yArch, zCenter, halfSpan, depth, segs = 25, withGegyo = true) => {
      for (let i = 0; i < segs; i++) {
        const u = (i + 0.5) * 2 / segs - 1;
        const arch = Math.cos(u * Math.PI * 0.5);
        const kx = u * halfSpan;
        const ky = yArch + arch * arch * 1.15;
        const sw = (halfSpan * 2) / segs;
        F.detail(kx, ky, zCenter, sw, 0.20, depth, i % 2 ? SLATE_DARK : SLATE_MID);
        // Sculpted curved snow cap
        {
          const st = 0.14 + arch * 0.10;
          F.detail(kx, ky + 0.18 + st * 0.5, zCenter, sw, st, depth * 0.90, SNOW_HI);
        }
        // Golden eave trim & underside rafters
        F.detail(kx, ky - 0.12, zCenter + depth * 0.50, sw * 0.85, 0.09, 0.08, GOLD_MATTE, 0.20);
        if (i % 2 === 0) F.detail(kx, ky - 0.18, zCenter + depth * 0.25, 0.07, 0.10, depth * 0.72, CEDAR_WARM);
        if (i % 4 === 1) F.detail(kx, ky - 0.32, zCenter + depth * 0.54, 0.05, 0.32, 0.05, ICE_COLS[i % ICE_COLS.length]);
      }
      F.detail(0, yArch + 1.32, zCenter, 0.44, 0.36, depth + 0.16, SLATE_DARK);
      F.detail(0, yArch + 1.66, zCenter + depth * 0.46, 0.34, 0.42, 0.34, GOLD_LIGHT, 0.24);
      if (withGegyo) {
        // Multi-part carved wooden & gilded Gegyo (懸魚)
        F.detail(0, yArch + 0.58, zCenter + depth * 0.46, 0.96, 0.88, 0.16, GOLD_MATTE, 0.22);
        F.detail(0, yArch + 0.06, zCenter + depth * 0.46, 0.48, 0.46, 0.14, GOLD_LIGHT, 0.24);
        F.detail(0, yArch - 0.26, zCenter + depth * 0.46, 0.20, 0.24, 0.12, GOLD_LIGHT, 0.26);
      }
    };

    // =========================================================================
    // 1. GROUNDED 8-COURSE ASHLAR STONE PLINTH + FLUSH FRONT STONE STEPS (exact yStart = 0.00!)
    // =========================================================================
    const plHW = 12.2, plHD = 10.0, plH = 2.40;
    // Deep foundation skirt (-1.2m below baseY -> ZERO floating on any terrain!)
    F.detail(0, (plH - 1.2) * 0.5, 0, (plHW - 0.18) * 2, plH + 1.2, (plHD - 0.18) * 2, '#5c626d', 0, 0, NO_BOTTOM);
    const pCourses = 12, pCh = plH / pCourses;
    for (let c = 0; c < pCourses; c++) {
      const y = (c + 0.5) * pCh;
      const off = (c % 2) * 0.45;
      for (let x = -plHW + off; x < plHW - 0.15; x += 0.90) {
        const seg = Math.min(0.84, plHW - x);
        if (seg < 0.25) continue;
        const mx = x + seg * 0.5;
        const colF = STONES[Math.floor(hash3(c * 13, Math.round(mx * 10), 7) * STONES.length)];
        const colB = STONES[Math.floor(hash3(c * 17, Math.round(mx * 10), 11) * STONES.length)];
        if (Math.abs(mx) > 2.45) F.detail(mx, y, plHD - 0.02, seg, pCh - 0.035, 0.28, colF);
        F.detail(mx, y, -plHD + 0.02, seg, pCh - 0.035, 0.28, colB);
      }
      for (let z = -plHD + off; z < plHD - 0.15; z += 0.90) {
        const seg = Math.min(0.84, plHD - z);
        if (seg < 0.25) continue;
        const mz = z + seg * 0.5;
        for (const sx of [-1, 1]) {
          const colS = STONES[Math.floor(hash3(c * 19 + (sx > 0 ? 5 : 1), Math.round(mz * 10), 3) * STONES.length)];
          F.detail(sx * (plHW - 0.02), y, mz, 0.28, pCh - 0.035, seg, colS);
        }
      }
    }
    // Dressed stone coping & Hinoki veranda planks on plinth deck (y = plH)
    F.detail(0, plH - 0.10, 0, plHW * 2 + 0.44, 0.22, plHD * 2 + 0.44, '#9298a4', 0, 0, NO_BOTTOM);
    // Snow drifts along plinth base perimeter
    for (const sx of [-1, 1]) {
      F.detail(sx * 7.6, 0.16, plHD + 0.34, 8.8, 0.30, 0.56, SNOW_HI, 0, 0, NO_BOTTOM);
      F.detail(sx * (plHW + 0.34), 0.16, 0, 0.56, 0.30, plHD * 2 + 0.4, SNOW_MID, 0, 0, NO_BOTTOM);
    }
    F.detail(0, 0.16, -(plHD + 0.34), plHW * 2 + 0.4, 0.30, 0.56, SNOW_SHD, 0, 0, NO_BOTTOM);

    // GRAND FLUSH FRONT STONE STAIRCASE (10 granite steps from local z = +14.6, y = 0.00 -> z = +10.2, y = 2.40!)
    const nSteps = 10;
    for (let s = 0; s < nSteps; s++) {
      const u = s / (nSteps - 1);
      const sz = lerp(14.4, 10.2, u);
      const sy = lerp(0.08, plH - 0.06, u);
      F.detail(0, sy * 0.5 - 0.04, sz, 4.6, sy + 0.02, 0.54, '#707682', 0, 0, NO_BOTTOM);
      F.detail(0, sy + 0.05, sz, 4.4, 0.10, 0.48, s % 2 ? '#a2a8b4' : '#949aa6', 0, 0, NO_BOTTOM);
      for (const side of [-1, 1]) {
        F.detail(side * 2.52, sy + 0.18, sz, 0.46, 0.48, 0.54, '#7d8390');
        if (s >= 2) F.detail(side * 2.52, sy + 0.46, sz, 0.38, 0.12, 0.44, SNOW_HI);
        if (s % 3 === 0) F.detail(side * 2.52, sy + 0.78, sz, 0.14, 0.64, 0.14, VERM);
      }
    }
    // Flush cut-stone ceremonial approach carpet linking front stairs (z=14.6) -> ceremonial courtyard road (z=19.8)!
    for (let az = 15.0; az <= 19.6; az += 0.92) {
      for (const ax of [-1.5, 0, 1.5]) {
        F.detail(ax, 0.04, az, 1.40, 0.08, 0.84, (Math.round(az * 2 + ax) % 2) ? '#b2b8c4' : '#9ea4b0', 0, 0, NO_BOTTOM);
      }
    }
    // Twin Stone Entrance Lanterns flanking the front stairs
    for (const sx of [-1, 1]) {
      const lx = sx * 3.45, lz = 14.6;
      F.detail(lx, 0.24, lz, 1.15, 0.48, 1.15, STONES[0]);
      F.detail(lx, 0.98, lz, 0.42, 1.04, 0.42, STONES[1]);
      F.detail(lx, 1.82, lz, 0.72, 0.64, 0.72, WASHI, 0.34);
      F.detail(lx, 2.28, lz, 1.30, 0.24, 1.30, STONES[3]);
      F.detail(lx, 2.53, lz, 1.10, 0.16, 1.10, SNOW_HI);
    }

    // 1F Perimeter Vermilion Open-Baluster Engawa Railing (open at front stairs x = -2.4..+2.4!)
    const r1Y = plH;
    for (const side of [-1, 1]) {
      F.detail(side * 7.25, r1Y + 0.92, plHD - 0.12, 9.5, 0.14, 0.16, VERM);
      F.detail(side * 7.25, r1Y + 0.50, plHD - 0.12, 9.4, 0.08, 0.07, VERM_DEEP);
      for (let i = 0; i <= 18; i++) {
        const px = side * lerp(2.55, plHW - 0.12, i / 18);
        const isMajor = (i === 0 || i === 18 || i === 9);
        F.detail(px, r1Y + 0.48, plHD - 0.12, isMajor ? 0.18 : 0.09, 0.84, isMajor ? 0.18 : 0.09, VERM);
        if (isMajor) F.detail(px, r1Y + 1.08, plHD - 0.12, 0.22, 0.18, 0.22, GOLD_LIGHT, 0.20);
      }
      // Side engawa railings (±X)
      F.detail(side * (plHW - 0.12), r1Y + 0.92, 0, 0.16, 0.14, plHD * 2 - 0.24, VERM);
      F.detail(side * (plHW - 0.12), r1Y + 0.50, 0, 0.07, 0.08, plHD * 2 - 0.32, VERM_DEEP);
      for (let z = -plHD + 0.5; z <= plHD - 0.5; z += 0.65) {
        if (side < 0 && z > -2.5 && z < 4.5) continue; // Clean opening onto West Yukimi Rotenburo Deck!
        F.detail(side * (plHW - 0.12), r1Y + 0.48, z, 0.09, 0.84, 0.09, VERM);
      }
    }

    // =========================================================================
    // 2. 1F GRAND BATHHOUSE: PEEK-INSIDE LOBBY, BANDAI, SHOE RACKS & STEAMING GRAND BATH!
    // =========================================================================
    const y1 = plH, h1 = 4.10, hw1 = 9.4, hd1 = 7.4;
    // Hinoki floor planks across entire 1F interior (visible through open front & side windows!)
    for (let px = -hw1 + 0.3; px <= hw1 - 0.3; px += 0.72) {
      F.detail(px, y1 + 0.06, 0, 0.66, 0.12, hd1 * 2 - 0.3, PLANK_COLS[Math.abs(Math.round(px * 2)) % PLANK_COLS.length], 0, 0, NO_BOTTOM);
    }
    // Recessed Back Hall Core (z = -7.4 .. -0.4) leaving HUGE 7.8m deep front-visible Lobby + Grand Bath Interior!
    F.detail(0, y1 + h1 * 0.5, -3.9, (hw1 - 0.22) * 2, h1, 6.8, '#3f2516', 0, 0, NO_BOTTOM);
    // Warm interior plaster backing wall behind the Grand Bath & Lobby
    F.detail(0, y1 + h1 * 0.52, -0.35, (hw1 - 0.4) * 2, h1 - 0.3, 0.12, '#e6d8be');
    // Flanking front 1F walls with wide open viewing bays into the Lobby (center) and Grand Bath (left & right!)
    for (const sx of [-1, 1]) {
      F.detail(sx * 7.6, y1 + h1 * 0.5, hd1 - 0.22, 3.4, h1, 0.28, VERM);
      F.detail(sx * 3.8, y1 + h1 - 0.55, hd1 - 0.22, 4.4, 1.10, 0.26, PLASTER);
      // Open-lattice wooden screen framing the peek-inside Grand Bath!
      for (let gx = 1.9; gx <= 5.6; gx += 0.42) {
        F.detail(sx * gx, y1 + 2.85, hd1 - 0.10, 0.06, 1.05, 0.08, CEDAR_DARK);
      }
      // Side walls (±X) with wide open lattice windows showing the steaming bath inside!
      F.detail(sx * (hw1 - 0.18), y1 + h1 * 0.5, -3.6, 0.28, h1, 7.2, VERM);
      F.detail(sx * (hw1 - 0.18), y1 + h1 - 0.55, 3.4, 0.28, 1.10, 7.6, PLASTER);
      F.detail(sx * (hw1 - 0.18), y1 + 0.55, 3.4, 0.28, 1.10, 7.6, CEDAR_MID);
      for (let gz = 0.0; gz <= 6.8; gz += 0.52) {
        F.detail(sx * (hw1 - 0.06), y1 + 2.05, gz, 0.08, 1.90, 0.07, CEDAR_DARK);
      }
    }
    // Stout 1F vermilion structural perimeter columns
    for (const cx0 of [-hw1, -5.8, -2.0, 2.0, 5.8, hw1]) {
      F.detail(cx0, y1 + h1 * 0.5, hd1, 0.36, h1, 0.36, VERM);
      F.detail(cx0, y1 + h1 * 0.5, -hd1, 0.36, h1, 0.36, VERM);
    }

    // PEEK-INSIDE 1A: CENTRAL TIMBER BANDAI (番台), SHOE RACKS (下駄箱) & GLOWING ANDON LANTERNS!
    // Timber Bandai Reception Counter (x = -1.8..+1.8, z = +1.8)
    F.detail(0, y1 + 0.62, 1.8, 3.2, 1.24, 1.15, CEDAR_MID);
    F.detail(0, y1 + 1.28, 1.8, 3.45, 0.12, 1.32, CEDAR_WARM);
    F.detail(0, y1 + 1.56, 1.8, 0.72, 0.44, 0.54, '#2b180e'); // Wooden money-box (帳場箱)
    F.detail(0.95, y1 + 1.62, 1.8, 0.34, 0.56, 0.34, WASHI, 0.34); // Warm Bandai desk lamp!
    // Wooden Getabako Shoe Cubby Racks (下駄箱) flanking the foyer
    for (const sx of [-1, 1]) {
      F.detail(sx * 2.55, y1 + 0.85, 4.6, 0.48, 1.70, 2.4, CEDAR_DARK);
      for (let gr = 0; gr < 4; gr++) {
        F.detail(sx * 2.34, y1 + 0.28 + gr * 0.38, 4.6, 0.14, 0.06, 2.25, CEDAR_WARM);
      }
      // Standing glowing Andon floor lantern (行灯, emit = 0.34)
      F.detail(sx * 1.45, y1 + 0.48, 5.2, 0.42, 0.96, 0.42, WASHI, 0.34);
      F.detail(sx * 1.45, y1 + 0.98, 5.2, 0.50, 0.08, 0.50, CEDAR_DARK);
    }

    // PEEK-INSIDE 1B: STEAMING EMERALD-MILKY GRAND INDOOR BATHS (左右大浴場: 石造湯船・湯口・木の桶・腰掛け・立体湯気!)
    for (const sx of [-1, 1]) {
      const bx = sx * 5.8, bz = 3.2;
      // Dressed stone bath tub rim (石造りの湯船)
      F.detail(bx,y1+0.16,bz,5.2,0.32,5.2,'#6f7782',0,0,NO_BOTTOM);
      for(const side of [-1,1]) {
        F.detail(bx+side*2.4,y1+0.38,bz,0.40,0.76,5.2,'#6f7782');
        F.detail(bx,y1+0.38,bz+side*2.4,4.4,0.76,0.40,'#7e8690');
      }
      const water=F.pt(bx,y1+0.64,bz);
      A.Scene.waterTiles.push({x:water[0],y:water[1],z:water[2],width:4.24,depth:4.24,thermal:true,scenic:true,foam:0.04});
      // Stone hot-water spout (湯口) pouring steaming spring water
      F.detail(bx, y1 + 1.15, bz - 2.35, 0.95, 1.25, 0.85, '#7e8690');
      F.detail(bx, y1 + 1.05, bz - 1.75, 0.24, 0.68, 0.24, ONSEN_W2, 0.28);
      // Wooden Hinoki Bath Buckets (木の桶) & Bath Stools (腰掛け) arranged on the stone washing floor
      for (let ti = 0; ti < 3; ti++) {
        const tx = bx + (ti - 1) * 1.25, tz = bz + 3.05;
        F.detail(tx, y1 + 0.20, tz, 0.36, 0.32, 0.36, '#b8844c'); // Hinoki bucket
        F.detail(tx, y1 + 0.22, tz, 0.39, 0.06, 0.39, GOLD_DARK); // Brass hoop!
        F.detail(tx + 0.48, y1 + 0.16, tz, 0.34, 0.26, 0.28, '#966536'); // Bath stool
      }
      steam(sx<0?'indoor-west':'indoor-east', bx, y1+0.96, bz-1.55,
        {count:4, height:1.75, period:4.8, size:0.34, width:0.36});
    }

    // 1F GRAND CURVED KARAHAFU ENTRANCE PORCH (唐破風玄関庇・金文字扁額・朱藍7連暖簾!)
    const porchZ = hd1 + 1.75;
    for (const sx of [-1, 1]) {
      F.detail(sx * 2.15, y1 + 2.05, porchZ + 0.45, 0.34, 4.1, 0.34, VERM);
      F.detail(sx * 2.15, y1 + 0.20, porchZ + 0.45, 0.62, 0.40, 0.62, STONES[0]);
      addRedLantern(sx * 2.65, y1 + 2.95, porchZ + 0.65, 0.32, 0.34);
    }
    // Golden Calligraphy Signboard (扁額: 「油屋 / 湯」)
    F.detail(0, y1 + 3.65, porchZ + 0.48, 1.95, 0.92, 0.14, CEDAR_DARK);
    F.detail(0, y1 + 3.65, porchZ + 0.63, 1.72, 0.72, 0.08, GOLD_DARK);
    F.detail(0, y1 + 3.65, porchZ + 0.73, 0.86, 0.48, 0.06, GOLD_LIGHT, 0.28);
    // 7-Panel Swaying Deep Vermilion & Indigo Noren (朱・藍の暖簾)
    for (let ni = -3; ni <= 3; ni++) {
      const colN = (Math.abs(ni) % 2 === 0) ? VERM_DEEP : INDIGO;
      F.detail(ni * 0.56, y1 + 2.55, porchZ + 0.42, 0.48, 1.12, 0.08, colN);
      F.detail(ni * 0.56, y1 + 2.55, porchZ + 0.52, 0.22, 0.32, 0.04, GOLD_LIGHT, 0.18); // Crest emblem!
    }
    addKarahafu(y1 + 4.18, porchZ - 0.15, 3.65, 2.85, 29, true);

    // =========================================================================
    // 2B. CANTILEVERED WEST YUKIMI ROTENBURO DECK (渓谷側せり出し雪見露天風呂デッキ!)
    // =========================================================================
    const rx0 = -13.2, rz0 = 1.0, rHWd = 2.0, rHDd = 4.6;
    // Cedar cliff stilt columns supporting cantilevered outdoor bath deck
    for (const sx of [-1.6, 1.4]) for (const sz of [-4.0, 0, 4.0]) {
      F.detail(rx0 + sx, (y1 - 1.0) * 0.5, rz0 + sz, 0.42, y1 + 1.0, 0.42, CEDAR_DARK);
    }
    // Hinoki wooden bath deck planks
    F.detail(rx0, y1 - 0.10, rz0, rHWd * 2 + 0.4, 0.22, rHDd * 2 + 0.4, CEDAR_DARK, 0, 0, NO_BOTTOM);
    for (let pz = -rHDd + 0.3; pz <= rHDd - 0.3; pz += 0.52) {
      F.detail(rx0, y1 + 0.06, rz0 + pz, rHWd * 2, 0.10, 0.46, PLANK_COLS[Math.abs(Math.round(pz * 3)) % PLANK_COLS.length], 0, 0, NO_BOTTOM);
    }
    // Woven Bamboo Privacy Fence (竹垣) w/ snow-capped top rail along outer edge
    for (let bz = -rHDd; bz <= rHDd; bz += 0.24) {
      F.detail(rx0 - rHWd + 0.08, y1 + 0.85, rz0 + bz, 0.08, 1.55, 0.16, (Math.round(bz * 5) % 2) ? '#84784a' : '#6f663e');
    }
    F.detail(rx0 - rHWd + 0.08, y1 + 1.72, rz0, 0.24, 0.16, rHDd * 2 + 0.3, SNOW_HI);
    // Natural Mossy Boulder Rock Bath (雪見岩風呂) filled with steaming milky-emerald onsen water!
    const rotenWater=F.pt(rx0+0.10,y1+0.66,rz0);
    A.Scene.waterTiles.push({x:rotenWater[0],y:rotenWater[1],z:rotenWater[2],width:2.4,depth:5.3,thermal:true,scenic:true,foam:0.05});
    for (let ri = 0; ri < 18; ri++) {
      const ang = (ri / 18) * Math.PI * 2;
      const bx = rx0 + 0.10 + Math.cos(ang) * 1.48;
      const bz = rz0 + Math.sin(ang) * 3.05;
      const rh = 0.72 + (ri % 3) * 0.22;
      F.detail(bx, y1 + rh * 0.5, bz, 0.74, rh, 0.78, MOSS_ROCK[ri % MOSS_ROCK.length]);
      if (ri % 2 === 0) F.detail(bx, y1 + rh + 0.13, bz, 0.56, 0.18, 0.58, SNOW_HI);
    }
    // Three independent, continuously drifting plumes over the western rock bath.
    for (const dz of [-1.8,0,1.8]) steam('rotenburo-'+dz,rx0+0.10,y1+0.96,rz0+dz,
      {count:7,height:3.8,period:6.6,size:0.58,width:0.48});
    F.detail(rx0 - 0.85, y1 + 0.45, rz0 + 3.85, 0.48, 0.90, 0.48, STONES[0]);
    F.detail(rx0 - 0.85, y1 + 1.15, rz0 + 3.85, 0.62, 0.52, 0.62, WASHI, 0.34);
    F.detail(rx0 - 0.85, y1 + 1.54, rz0 + 3.85, 1.28, 0.20, 1.28, STONES[3]);
    F.detail(rx0 - 0.85, y1 + 1.80, rz0 + 3.85, 1.14, 0.16, 1.14, SNOW_HI);

    // 1F Grand Eaves Roof
    const r1Top = addUltraSnowRoof(y1 + h1 + 0.06, hw1, hd1, {
      tiers: 6, stepH: 0.28, eaveX: 2.3, eaveZ: 2.2, topHW: 8.2, topHD: 6.2, upturn: 0.68, ridge: false, ribX: 84, ribZ: 64, bandsX: 9, bandsZ: 8,
    });
    // Row of warm Red Round Lanterns along 1F eaves
    for (let lx = -9.6; lx <= 9.6; lx += 3.2) {
      if (Math.abs(lx) < 2.2) continue;
      addRedLantern(lx, y1 + h1 - 0.45, hd1 + 1.55, 0.28, 0.32);
      addRedLantern(lx, y1 + h1 - 0.45, -(hd1 + 1.55), 0.28, 0.30);
    }

    // =========================================================================
    // 3. 2F & 3F VERMILION OPEN-BALUSTER GALLERIES, GUEST ROOMS, ROUND WINDOWS & 3F KARAHAFU PAVILION!
    // =========================================================================
    const buildUpperStory = (yFloor, fh, hw, hd, wallHex, is3F = false) => {
      // Recessed story core wall
      F.detail(0, yFloor + fh * 0.5, 0, (hw - 0.18) * 2, fh, (hd - 0.18) * 2, wallHex, 0, 0, NO_BOTTOM);
      // 4-sided timber floor veranda + Vermilion Open-Baluster Koran Railing (朱塗り高欄回廊!)
      const galD = 1.25, oW = hw + galD, oD = hd + galD;
      F.detail(0, yFloor + 0.06, 0, oW * 2, 0.16, oD * 2, CEDAR_DARK, 0, 0, NO_BOTTOM);
      for (const sz of [-1, 1]) {
        F.detail(0, yFloor + 0.96, sz * (oD - 0.08), oW * 2 + 0.16, 0.14, 0.16, VERM);
        F.detail(0, yFloor + 0.56, sz * (oD - 0.08), oW * 2,        0.08, 0.07, VERM_DEEP);
        const nB = Math.round((oW * 2) / 0.46);
        for (let i = 0; i <= nB; i++) {
          const px = lerp(-(oW - 0.10), oW - 0.10, i / nB);
          const isMaj = (i === 0 || i === nB || i % 10 === 0);
          F.detail(px, yFloor + 0.54, sz * (oD - 0.08), isMaj ? 0.16 : 0.075, 0.80, isMaj ? 0.16 : 0.075, VERM);
          if (isMaj) F.detail(px, yFloor + 1.12, sz * (oD - 0.08), 0.20, 0.16, 0.20, GOLD_LIGHT, 0.20);
        }
      }
      for (const sx of [-1, 1]) {
        F.detail(sx * (oW - 0.08), yFloor + 0.96, 0, 0.16, 0.14, oD * 2 - 0.16, VERM);
        F.detail(sx * (oW - 0.08), yFloor + 0.56, 0, 0.07, 0.08, oD * 2 - 0.24, VERM_DEEP);
        const nB = Math.round((oD * 2) / 0.46);
        for (let i = 1; i < nB; i++) {
          const pz = lerp(-(oD - 0.12), oD - 0.12, i / nB);
          const isMaj = (i % 8 === 0);
          F.detail(sx * (oW - 0.08), yFloor + 0.54, pz, isMaj ? 0.16 : 0.075, 0.80, isMaj ? 0.16 : 0.075, VERM);
          if (isMaj) F.detail(sx * (oW - 0.08), yFloor + 1.12, pz, 0.20, 0.16, 0.20, GOLD_LIGHT, 0.20);
        }
      }
      // Deep Vermilion structural bay columns around all 4 facades
      for (let i = 0; i <= 6; i++) {
        const px = lerp(-hw, hw, i / 6);
        F.detail(px, yFloor + fh * 0.5, hd,  0.30, fh, 0.30, VERM);
        F.detail(px, yFloor + fh * 0.5, -hd, 0.30, fh, 0.30, VERM);
      }
      for (let j = 1; j < 4; j++) {
        const pz = lerp(-hd, hd, j / 4);
        for (const sx of [-1, 1]) F.detail(sx * hw, yFloor + fh * 0.5, pz, 0.30, fh, 0.30, VERM);
      }
      // Ultra-Fine Kumiko Shoji Guest Rooms + Round Windows (丸窓) on ALL 4 facades!
      for (const sx of [-1, 1]) {
        addGuestShoji(sx * (hw * 0.58), yFloor + fh * 0.52, hd + 0.02, hw * 0.58, fh * 0.58, 0, 0.30, true);
        addGuestShoji(sx * (hw * 0.54), yFloor + fh * 0.52, -(hd + 0.02), hw * 0.58, fh * 0.56, Math.PI, 0.28, true);
        addGuestShoji(sx * (hw + 0.02), yFloor + fh * 0.52, -hd * 0.36, hd * 0.72, fh * 0.56, sx * Math.PI * 0.5, 0.30, true);
        // Sculpted Round Window (丸窓) on side facade!
        addRoundWindow(sx * (hw + 0.03), yFloor + fh * 0.54, hd * 0.46, 0.92, sx * Math.PI * 0.5, 0.32);
      }
      if (!is3F) {
        // 2F Center Round Window flanked by glowing shoji
        addRoundWindow(0, yFloor + fh * 0.56, hd + 0.03, 1.05, 0, 0.34);
      }
      // Evenly spaced Red Round Hanging Lanterns along ALL 4 eaves!
      for (let lx = -oW + 0.8; lx <= oW - 0.7; lx += 3.4) {
        addRedLantern(lx, yFloor + fh - 0.42, oD + 0.42, 0.25, 0.32);
        addRedLantern(lx, yFloor + fh - 0.42, -(oD + 0.42), 0.25, 0.30);
      }
      for (let lz = -oD + 1.8; lz <= oD - 1.7; lz += 3.6) {
        addRedLantern(oW + 0.42, yFloor + fh - 0.42, lz, 0.25, 0.30);
        addRedLantern(-(oW + 0.42), yFloor + fh - 0.42, lz, 0.25, 0.30);
      }
    };

    // 2F (Warm Ivory Plaster + Deep Vermilion Columns & Gallery!)
    const y2 = y1 + h1 + 1.15, h2 = 3.85, hw2 = 8.4, hd2 = 6.5;
    buildUpperStory(y2, h2, hw2, hd2, PLASTER, false);
    addUltraSnowRoof(y2 + h2 + 0.06, hw2, hd2, {
      tiers: 6, stepH: 0.28, eaveX: 2.2, eaveZ: 2.1, topHW: 7.2, topHD: 5.4, upturn: 0.72, ridge: false, ribX: 78, ribZ: 60, bandsX: 9, bandsZ: 8,
    });

    // 3F (Deep Vermilion Main Banqueting Floor + Signature Projecting Karahafu Pavilion!)
    const y3 = y2 + h2 + 1.15, h3 = 3.70, hw3 = 7.4, hd3 = 5.6;
    buildUpperStory(y3, h3, hw3, hd3, VERM_HI, true);
    // 3F Projecting Front Karahafu Balcony Pavilion (signature Aburaya detail!)
    F.detail(0, y3 + h3 * 0.5, hd3 + 0.95, 4.6, h3 - 0.2, 1.85, VERM);
    addGuestShoji(0, y3 + h3 * 0.50, hd3 + 1.92, 3.6, 2.25, 0, 0.34, true);
    addKarahafu(y3 + h3 + 0.05, hd3 + 1.55, 3.35, 2.35, 25, true);

    // 3F GRAND MAIN IRIMOYA ROOF (ultra-dense snow-draped grand roof + twin Chidori-hafu gables!)
    const r3Top = addUltraSnowRoof(y3 + h3 + 0.06, hw3, hd3, {
      tiers: 9, stepH: 0.31, eaveX: 2.5, eaveZ: 2.4, topHW: 5.0, topHD: 3.4, upturn: 0.85, ridge: false, ribX: 92, ribZ: 72, bandsX: 13, bandsZ: 10,
    });
    // Twin Side Chidori-hafu Dormer Gables on 3F Grand Roof
    for (const sx of [-1, 1]) {
      const gx = sx * 4.8, gz = hd3 + 0.95, gy0 = y3 + h3 + 0.55;
      for (let s = 0; s < 8; s++) {
        const u = s / 7, w = lerp(2.6, 0.25, u);
        F.detail(gx, gy0 + s * 0.26, gz, w * 2, 0.28, 1.8, SLATE_DARK);
        if (s > 0 && s < 7) F.detail(gx, gy0 + s * 0.26, gz + 0.94, (w - 0.22) * 2, 0.26, 0.10, PLASTER);
        F.detail(gx + w, gy0 + s * 0.26 + 0.14, gz + 0.98, 0.32, 0.24, 0.30, SNOW_HI);
        F.detail(gx - w, gy0 + s * 0.26 + 0.14, gz + 0.98, 0.32, 0.24, 0.30, SNOW_HI);
      }
      F.detail(gx, gy0 + 1.45, gz + 1.05, 0.54, 0.62, 0.16, GOLD_MATTE, 0.22);
    }

    // =========================================================================
    // 4. 4F CROWN BELVEDERE TOWER (最上階望楼・振鷺閣風: 青銅緑屋根＋金宝珠＋4金鯱!)
    // =========================================================================
    const y4 = r3Top - 0.15, h4 = 3.25, hw4 = 4.6, hd4 = 3.5;
    F.detail(0, y4 + h4 * 0.5, 0, (hw4 - 0.16) * 2, h4, (hd4 - 0.16) * 2, VERM_DEEP, 0, 0, NO_BOTTOM);
    // 4-sided golden clerestory shoji strip + vermilion & gold gallery parapet!
    addGuestShoji(0, y4 + h4 * 0.54,  hd4 + 0.02, hw4 * 1.66, h4 * 0.56, 0, 0.34, false);
    addGuestShoji(0, y4 + h4 * 0.54, -(hd4 + 0.02), hw4 * 1.66, h4 * 0.56, Math.PI, 0.32, false);
    for (const sx of [-1, 1]) {
      addGuestShoji(sx * (hw4 + 0.02), y4 + h4 * 0.54, 0, hd4 * 1.56, h4 * 0.56, sx * Math.PI * 0.5, 0.32, false);
      for (const sz of [-1, 1]) F.detail(sx * hw4, y4 + h4 * 0.5, sz * hd4, 0.32, h4, 0.32, VERM);
    }
    // 4F Wraparound Gold-Tipped Vermilion Belvedere Railing
    const bW = hw4 + 0.95, bD = hd4 + 0.95;
    F.detail(0, y4 + 0.06, 0, bW * 2, 0.16, bD * 2, CEDAR_DARK, 0, 0, NO_BOTTOM);
    for (const sz of [-1, 1]) {
      F.detail(0, y4 + 0.88, sz * (bD - 0.08), bW * 2, 0.12, 0.14, VERM);
      for (let i = -10; i <= 10; i++) {
        F.detail((i / 10) * (bW - 0.10), y4 + 0.48, sz * (bD - 0.08), 0.08, 0.72, 0.08, VERM);
      }
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * (bW - 0.08), y4 + 0.88, 0, 0.14, 0.12, bD * 2 - 0.16, VERM);
      for (let i = -7; i <= 7; i++) {
        F.detail(sx * (bW - 0.08), y4 + 0.48, (i / 7) * (bD - 0.12), 0.08, 0.72, 0.08, VERM);
      }
      for (const sz of [-1, 1]) {
        F.detail(sx * (bW - 0.08), y4 + 1.04, sz * (bD - 0.08), 0.22, 0.18, 0.22, GOLD_LIGHT, 0.24);
      }
    }
    // Verdigris-Copper / Deep-Jade Grand Belvedere Roof w/ Golden Shachihoko & Central Golden Hoju (宝珠)!
    const r4Top = addUltraSnowRoof(y4 + h4 + 0.06, hw4, hd4, {
      tiers: 9, stepH: 0.29, eaveX: 2.0, eaveZ: 1.9, topHW: 2.6, topHD: 0.62, upturn: 0.82, copper: true, shachihoko: true, ribX: 68, ribZ: 52, bandsX: 11, bandsZ: 9,
    });
    // Central Ornate Golden Hoju Finial (金色宝珠) crowning the Belvedere!
    F.detail(0, r4Top + 0.42, 0, 1.05, 0.38, 1.05, COPPER_DK);
    F.detail(0, r4Top + 0.84, 0, 0.72, 0.44, 0.72, GOLD_DARK);
    F.detail(0, r4Top + 1.38, 0, 0.66, 0.66, 0.66, GOLD_MATTE, 0.26);
    F.detail(0, r4Top + 1.94, 0, 0.34, 0.50, 0.34, GOLD_LIGHT, 0.30);
    F.detail(0, r4Top + 2.34, 0, 0.14, 0.34, 0.14, GOLD_LIGHT, 0.34);

    // =========================================================================
    // 5. RIGHT-SIDE 3-STORY EXTERIOR VERMILION STAIRCASE TOWER & COVERED CORRIDOR (+X!)
    // =========================================================================
    const stX = 13.0; // Entire stair flight clears the 1F eave (max local X=11.88).
    const buildExtStair = (yBot, zBot, yTop2, zTop2, nSt) => {
      for (let i = 0; i < nSt; i++) {
        const u = i / (nSt - 1);
        const sy = lerp(yBot, yTop2, u), sz = lerp(zBot, zTop2, u);
        F.detail(stX, sy, sz, 1.85, 0.22, 0.56, VERM);
        F.detail(stX + 0.88, sy + 0.48, sz, 0.10, 0.84, 0.10, VERM_HI);
        F.detail(stX + 0.88, sy + 0.90, sz, 0.14, 0.12, 0.62, VERM);
      }
    };
    buildExtStair(y1 + 0.20, 5.2, y2 + 0.06, -1.2, 16);
    buildExtStair(y2 + 0.20, -2.6, y3 + 0.06, 3.8, 16);
    // Landing towers & snow-capped kirizuma roofs on 2F & 3F exterior staircase landings!
    for (const [ly, lz] of [[y2, -2.2], [y3, 4.6]]) {
      F.detail(stX, ly - 0.06, lz, 2.25, 0.24, 2.4, CEDAR_WARM);
      for (const sx of [-0.95, 0.95]) for (const sz of [-1.05, 1.05]) {
        F.detail(stX + sx, ly + 1.65, lz + sz, 0.22, 3.3, 0.22, VERM);
      }
      for (let rt = 0; rt < 4; rt++) {
        F.detail(stX, ly + 3.35 + rt * 0.24, lz, 3.2 - rt * 0.6, 0.26, 3.4 - rt * 0.5, rt % 2 ? SLATE_DARK : SLATE_MID);
        F.detail(stX,ly+3.35+rt*0.24+0.37,lz,3.2-rt*0.6,0.32,3.4-rt*0.5,SNOW_HI,0,0,NO_BOTTOM);
      }
      addRedLantern(stX + 1.05, ly + 2.65, lz, 0.22, 0.30);
    }

    // =========================================================================
    // 6. REAR 360-DEGREE FULL DETAIL: BOILER ROOM, BRICK/COPPER STEAM CHIMNEY & SERVICE PORCH (-Z!)
    // =========================================================================
    const bX = -4.2, bZ = -11.4, brW = 4.6, brD = 3.2, brH = 3.6;
    // Brick & Timber Boiler House (ボイラー室) grounded solidly on the rear flank
    F.detail(bX, (brH - 1.0) * 0.5, bZ, brW, brH + 1.0, brD, '#5a3026', 0, 0, NO_BOTTOM);
    for (let r = 0; r < 9; r++) {
      const by = 0.22 + r * 0.38;
      for (let c = -3; c <= 3; c++) {
        F.detail(bX + c * 0.62 + (r % 2) * 0.18, by, bZ - brD * 0.5 - 0.04, 0.56, 0.32, 0.10, BRICK_COLS[(r + Math.abs(c)) % BRICK_COLS.length]);
      }
    }
    // Warm glowing furnace vent & stacked firewood rack beside boiler room
    F.detail(bX, 1.15, bZ - brD * 0.5 - 0.22, 1.35, 1.05, 0.10, '#ff8838', 0.34);
    for (let gx = -0.5; gx <= 0.5; gx += 0.25) F.detail(bX + gx, 1.15, bZ - brD * 0.5 - 0.34, 0.06, 1.10, 0.06, '#22262e');
    for (let rt = 0; rt < 4; rt++) {
      F.detail(bX, brH + 0.18 + rt * 0.26, bZ, brW + 1.2 - rt * 0.9, 0.28, brD + 1.0 - rt * 0.6, SLATE_DARK);
      F.detail(bX,brH+0.18+rt*0.26+0.38,bZ,brW+1.2-rt*0.9,0.32,brD+1.0-rt*0.6,SNOW_HI,0,0,NO_BOTTOM);
    }

    // TALL TAPERED BRICK & COPPER-BANDED STEAM CHIMNEY (湯気煙突: y = 0 -> 22.8m + rising 3D white steam!)
    const chX = -6.8, chZ = -11.6;
    for (let k = 0; k < 28; k++) {
      const u = k / 27;
      const w = lerp(2.15, 1.08, u);
      const cy = 0.4 + k * 0.80;
      const isBand = (k % 5 === 4);
      F.detail(chX, cy, chZ, isBand ? w + 0.18 : w, 0.78, isBand ? w + 0.18 : w, isBand ? COPPER_MD : BRICK_COLS[k % BRICK_COLS.length]);
    }
    F.detail(chX, 23.0, chZ, 1.42, 0.32, 1.42, COPPER_DK);
    // One masonry chimney only; its outlet feeds the shared animated steam registry.
    F.detail(chX,23.25,chZ,1.64,0.12,1.64,COPPER_MD);
    F.detail(chX,23.34,chZ,0.84,0.08,0.84,'#242c2c');
    steam('chimney',chX,23.56,chZ,{count:14,height:13.5,period:12.8,
      width:0.45,size:0.86,driftX:2.8,driftZ:-1.15});

    // Rear Service Porch (裏口小屋根), Wooden Buckets & Lantern (x = +3.8, z = -11.2)
    const rpX = 3.8, rpZ = -11.2;
    F.detail(rpX, y1 * 0.5, rpZ, 4.2, y1, 2.4, '#6e7480', 0, 0, NO_BOTTOM);
    for (const sx of [-1.7, 1.7]) F.detail(rpX + sx, y1 + 1.45, rpZ - 0.95, 0.24, 2.9, 0.24, CEDAR_DARK);
    F.detail(rpX, y1 + 3.05, rpZ - 0.1, 4.8, 0.26, 2.8, SLATE_DARK);
    F.detail(rpX, y1 + 3.43, rpZ - 0.1, 4.5, 0.18, 2.5, SNOW_HI);
    addRedLantern(rpX, y1 + 2.35, rpZ - 1.15, 0.24, 0.30);

    // The front road is local z=20; its 1.7m swept corridor and the centre stairs
    // are kept clear. Small independent footprints avoid an oversized palace collider.
    const garden=(name,x,z,hw,hd,draw)=>{
      const first=A.Scene.microBoxes.length;draw();
      for(let i=first;i<A.Scene.microBoxes.length;i++)A.Scene.microBoxes[i].abGarden=name;
      const q=F.pt(x,0,z);
      gardenObjects.push({name,minX:q[0]-hw,maxX:q[0]+hw,minZ:q[2]-hd,maxZ:q[2]+hd,
        boxStart:first-start,boxCount:A.Scene.microBoxes.length-first});
    };
    const andon=(x,z,h=0.9)=>{
      F.detail(x,0.12,z,0.52,0.24,0.52,'#586264');
      F.detail(x,h*0.5+0.18,z,0.30,h,0.30,AMBER[1],0.28);
      for(const dx of [-0.21,0.21])for(const dz of [-0.21,0.21])F.detail(x+dx,h*0.5+0.18,z+dz,0.055,h+0.08,0.055,'#79673e');
      F.detail(x,h+0.31,z,0.64,0.12,0.64,'#34423a');
      F.detail(x,h+0.44,z,0.58,0.08,0.58,SNOW_HI);
    };
    for(const side of [-1,1]) {
      garden(side<0?'rock-footbath':'source-chozu',side*17.1,10.5,2.25,2.15,()=>{
        const x=side*17.1,z=10.5;
        F.detail(x,0.18,z,3.8,0.36,3.2,'#596461');
        F.detail(x,0.44,z,2.8,0.12,2.1,ONSEN_W1,0.24);
        for(let k=0;k<16;k++) {
          const a=k*Math.PI/8, bx=x+Math.cos(a)*1.72,bz=z+Math.sin(a)*1.42;
          const h=0.46+(k%3)*0.10;
          F.detail(bx,h/2,bz,0.62,h,0.56,MOSS_ROCK[k%4]);
          if(k%3===0)F.detail(bx,h+0.13,bz,0.48,0.18,0.42,SNOW_HI);
        }
        F.detail(x,0.86,z-1.15,1.6,0.16,0.18,'#a39452');
        F.detail(x+0.52,0.68,z-0.78,0.10,0.64,0.10,ONSEN_W2,0.24);
        andon(x-side*1.55,z+1.65,0.78);
        steam(side<0?'entry-footbath':'source-basin',x,0.64,z,
          {count:6,height:2.9,period:6.6,width:0.58,size:0.46});
      });
      // A low red felt bench and sculpted wagasa leave the entrance and river sightline open.
      garden('nodate-'+side,side*8.6,15.5,2.0,2.1,()=>{
        const x=side*8.6,z=15.5;
        for(const dx of [-1.35,1.35])F.detail(x+dx,0.32,z+0.9,0.16,0.64,0.64,CEDAR_DARK);
        F.detail(x,0.70,z+0.9,3.3,0.18,0.80,CEDAR_MID);
        F.detail(x,0.87,z+0.9,3.42,0.10,0.86,'#b62e35');
        F.detail(x+0.95,1.01,z+0.9,0.26,0.12,0.26,'#e5cfac');
        // The shaft reaches the radial canopy hub; the red face remains visible
        // below a single snow patch on the rear third of the wagasa.
        F.detail(x,1.70,z-0.65,0.10,3.40,0.10,CEDAR_DARK);
        const n=20,rad=1.8,cell=rad*2/n;
        for(let iz=0;iz<n;iz++)for(let ix=0;ix<n;ix++) {
          const xx=(ix+0.5-n/2)*cell,zz=(iz+0.5-n/2)*cell,r=Math.hypot(xx,zz);
          if(r>rad-0.04)continue;
          const top=2.90+0.50*(1-r/rad),angle=Math.atan2(zz,xx);
          const rib=Math.abs(Math.sin(angle*8))<0.12;
          F.detail(x+xx,top-0.06,z-0.65+zz,cell,0.12,cell,rib?'#b48549':'#b62c38');
          if(zz<-.54&&r<rad-.18)F.detail(x+xx,top+0.12,z-0.65+zz,cell,0.08,cell,SNOW_HI);
        }
        F.detail(x,3.46,z-0.65,0.26,0.16,0.26,GOLD_DARK);
      });
      for(const [x,z]of [[5.1,12.8],[12.0,14.8],[15.2,7.2]])garden('bamboo-andon-'+side+'-'+z,side*x,z,0.36,0.36,()=>andon(side*x,z));
      // Asymmetric, bent black pine: connected timber limbs and broad, layered snow pads.
      garden('snow-black-pine-'+side,side*18.0,-7.8,2.6,2.65,()=>{
        const x=side*18,z=-7.8;
        for(let k=0;k<12;k++)F.detail(x+side*k*0.055,0.22+k*0.32,z+Math.sin(k*0.3)*0.12,0.27,0.44,0.29,'#463b30');
        for(let b=0;b<5;b++) {
          const d=b%2?1:-1, by=1.8+b*0.45, reach=1.15+(b%3)*0.28;
          for(let k=0;k<7;k++)F.detail(x+side*0.38+d*reach*k/6,by+k*0.05,z+(b%3-1)*0.54,0.32,0.17,0.20,'#53452f');
          const tx=x+side*0.38+d*reach,tz=z+(b%3-1)*0.54;
          F.detail(tx,by+0.28,tz,1.15,0.32,1.25,'#254d3b');
          F.detail(tx,by+0.59,tz,1.12,0.18,1.18,SNOW_HI);
        }
      });
    }
    garden('weeping-winter-tree',17.4,-2.6,2.1,2.1,()=>{
      const x=17.4,z=-2.6;
      F.detail(x,1.85,z,0.26,3.7,0.26,'#5b4036');
      for(let k=0;k<12;k++) {
        const a=k*Math.PI/6,r=1.25+(k%3)*0.18;
        for(let j=0;j<=4;j++) {
          const u=j/4;
          F.detail(x+Math.cos(a)*r*0.45*u,3.75+0.05*u,z+Math.sin(a)*r*0.45*u,0.20,0.15,0.20,'#5b4036');
        }
        for(let j=0;j<9;j++) {
          const u=j/8,px=x+Math.cos(a)*r*(0.45+0.55*u),pz=z+Math.sin(a)*r*(0.45+0.55*u);
          F.detail(px,3.8-u*u*2.3,pz,0.13,0.29,0.13,j<2?'#5b4036':(j%3?'#dbc4d6':SNOW_HI));
        }
      }
    });

    // Warm architectural uplighting & collider
    F.light(0, 4.5, 11.5, 1.0, 0.62, 0.25, 20.0, true, 0, 0.24);
    F.light(0, 12.5, 9.5, 1.0, 0.66, 0.27, 18.0, true, 0, 0.24);
    F.light(-13.2, 4.5, 1.0, 1.0, 0.69, 0.35, 9.0, true, 0, 0.24);
    F.light(0, 5.0, -12.5, 1.0, 0.68, 0.30, 12.0, true, 0, 0.24);
    for(const side of [-1,1])F.light(side*16.8,1.6,11.3,1,0.62,0.28,5.4,true,0,0.24);

    const hwOut = 15.2, hdOut = 14.6;
    F.collider(hwOut, hdOut, 0.5);

    const surfaceAudit = finishSurfaces(A.Scene.microBoxes,start);
    for(const g of gardenObjects) {
      const items=A.Scene.microBoxes.slice(start).filter(b=>b.abGarden===g.name);
      g.minX=Math.min(...items.map(b=>b.cx-b.sx/2));g.maxX=Math.max(...items.map(b=>b.cx+b.sx/2));
      g.minZ=Math.min(...items.map(b=>b.cz-b.sz/2));g.maxZ=Math.max(...items.map(b=>b.cz+b.sz/2));
    }
    return {
      x: cx, y: baseY, z: cz,
      hw: hwOut, hd: hdOut,
      kind: 'grand_yuya_palace',
      audit: {
        roofAudit, gardenObjects, surfaceAudit,
        steamEmitters:A.Scene.steamSpots.filter(s=>s.owner==='master_aburaya'),
        frontStairStartY: +baseY.toFixed(3),
        frontStairTopY: +(baseY + plH).toFixed(3),
        frontStairWorldZ: +(cz + 14.4).toFixed(2),
      },
    };
  }

  H.MasterAburaya = { build: buildMasterAburaya };
})();
