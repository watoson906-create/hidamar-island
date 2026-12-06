// Main Application Controller: Camera, Interaction, Persistence, UI & Smooth 60FPS Render Loop
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, hexToRgb, m4 } = H.Math;
  const E = H.Engine;
  const A = H.Arch;
  const W = H.World;
  const Life = H.Life;
  const Cr = H.Creatures;
  const Int = H.Interiors;
  const Sfx = H.Audio;

  const SAVE_KEY = 'hidamari_island_v13_main_focus';
  const MAX_LEVEL = W.FOCUS_MAIN_ISLAND_ONLY ? 30 : 1000000;
  const SEASON_NAMES = ['春', '夏', '秋', '冬'];
  const WEATHER_LABELS = { clear: '晴れ', petals: '花びら', snow: '雪', rain: '小雨' };

  const evoState = {
    level: 1,
    activeIslandId: 0,
    seed: Math.floor(10000 + Math.random() * 89999),
    buildingCount: 0,
    growInterval: 0,
    nextTimer: 15,
  };
  const worldState = {
    timeOfDay: 14.0,
    timeSpeed: 0.22,
    dayCount: 0,
    season: 0,
    seasonProgress: 0.0,
    weather: 'petals',
    weatherTimer: 32.0,
    fogEnabled: false,
  };

  // Frame the canal and summit together on arrival.
  const arrival = W.SCENIC_VIEWS.find(view => view.id === 'market');
  const cam = {
    target: [...arrival.target], goalTarget: [...arrival.target],
    yaw: arrival.yaw, goalYaw: arrival.yaw,
    pitch: arrival.pitch, goalPitch: arrival.pitch,
    dist: arrival.dist, goalDist: arrival.dist,
  };
  let savedExteriorCam = null;
  let followedVillager = null;
  let lastFollowText = '';
  let lastInteractionTime = performance.now();
  let lastInvVP = m4.identity();
  let autoSaveAccum = 0;
  let hudTimer = 0;

  const canvas = document.getElementById('gl-canvas');
  const stageEl = document.getElementById('stage');
  const doorFadeEl = document.getElementById('door-fade');
  const journal = document.getElementById('journal');
  const journalPages = document.getElementById('journal-pages');
  const journalTitle = document.getElementById('journal-title');
  const personCard = document.getElementById('person-card');
  const stageLvEl = document.getElementById('stage-lv');
  if (stageLvEl) {
    stageLvEl.style.cursor = 'pointer';
    stageLvEl.title = 'タップで今すぐレベルアップ！';
  }

  function showFatalError(msg) {
    document.getElementById('webgl-error').classList.remove('hidden');
    document.getElementById('webgl-error-msg').textContent = msg;
  }

  if (!E.init(canvas)) {
    showFatalError('お使いのブラウザでは WebGL2 を初期化できませんでした。');
    return;
  }

  let whisperTimer = null;
  function showWhisper(text, duration = 4200) {
    if (!text) return;
    const box = document.getElementById('whisper-toast');
    document.getElementById('whisper-text').textContent = text;
    box.classList.remove('opacity-0', 'translate-y-2');
    clearTimeout(whisperTimer);
    whisperTimer = setTimeout(() => box.classList.add('opacity-0', 'translate-y-2'), duration);
  }

  let birthBannerTimer=null, pendingBirthIslandId=null;
  const developmentNotices=[];
  let lastDevelopmentBatch=[];
  function hideBirthBanner() {
    const banner=document.getElementById('island-birth-banner');
    if (!banner) return;
    clearTimeout(birthBannerTimer);
    pendingBirthIslandId=null;
    banner.classList.add('opacity-0','translate-y-2');
    setTimeout(()=>{
      if (pendingBirthIslandId!==null) return;
      banner.style.display='none';
      showNextDevelopmentNotice();
    },350);
  }

  function developmentMessage(meta,tier) {
    if(tier===1)return `新地区「${meta.name}」が開拓されました！`;
    if(meta.scenicView&&tier===3) {
      const change={
        sake_canal:'二艘目の川舟が運河を行き交います',
        firefly_kawadoko:'夕暮れの清流を舞う蛍が増えました',
        kiln_hillside:'登り窯に勢いよく火が入りました',
      }[meta.themeId];
      return `${meta.name}が Tier 3 に発展。 ${change}！`;
    }
    const change=tier===2?'通りに新しい店と屋台が並びました':
      tier===3?`「${meta.identity[1]}」が始まりました`:
      tier===4?'商家が増築され、並木道に灯りが増えました':
      tier===5?'祠や花壇、祭りの広場が整いました':'季節の市と通りの飾り付けが新しくなりました';
    return `${meta.name}が Tier ${tier} に発展。 ${change}！`;
  }

  function showNextDevelopmentNotice() {
    if (!developmentNotices.length || pendingBirthIslandId!==null || Int.state.active || Int.state.transitioning) return;
    const banner=document.getElementById('island-birth-banner');
    const txt=document.getElementById('birth-banner-text');
    if (!banner||!txt) return;
    const event=developmentNotices.shift();
    const meta=W.getIslandMeta(evoState.seed,evoState.level,event.id);
    pendingBirthIslandId=event.id;
    txt.textContent=developmentMessage(meta,event.tier)+(event.more?` ほか ${event.more} 地区`: '');
    banner.style.display='inline-flex';
    requestAnimationFrame(()=>banner.classList.remove('opacity-0','translate-y-2'));
    birthBannerTimer=setTimeout(hideBirthBanner,developmentNotices.length?6200:11000);
  }

  {
    const bannerEl = document.getElementById('island-birth-banner');
    const goBtn = document.getElementById('birth-banner-go');
    const closeBtn = document.getElementById('birth-banner-close');
    if (bannerEl) {
      bannerEl.addEventListener('pointerdown', (e) => e.stopPropagation());
      bannerEl.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    }
    if (goBtn) {
      goBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof pendingBirthIslandId === 'number') startDistrictTour(pendingBirthIslandId);
        hideBirthBanner();
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); hideBirthBanner(); });
  }

  let ledger = {};
  let lastIslandSeed = null;
  function residentKey(v) {
    return v.residentKey || (v.isKeeper ? [v.role,v.homeX,v.homeZ].join('/') : v.name);
  }
  function recordTown() {
    for (const v of Life.residents) ledger[residentKey(v)] = {name:v.name,memories:v.memories, sales:v.station?.sales || 0};
  }
  function saveState() {
    recordTown();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 13, ledger, level: evoState.level, seed: evoState.seed,
        activeIslandId: evoState.activeIslandId,
        growInterval: evoState.growInterval,
        fogEnabled: !!worldState.fogEnabled,
        timeOfDay: worldState.timeOfDay, timeSpeed: worldState.timeSpeed,
        dayCount: worldState.dayCount,
        season: worldState.season, seasonProgress: worldState.seasonProgress, weather: worldState.weather,
      }));
    } catch (_) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && (d.v === 12 || d.v === 13)) {
          ledger = d.ledger || {};
          evoState.level = clamp(Math.floor(d.level || 1), 1, MAX_LEVEL);
          evoState.seed = Math.floor(d.seed || evoState.seed);
          evoState.activeIslandId = Math.max(0, Math.floor(d.activeIslandId || 0));
          if (typeof d.growInterval === 'number') evoState.growInterval = clamp(d.growInterval, 0, 120);
          evoState.nextTimer = evoState.growInterval > 0 ? evoState.growInterval : 15.0;
          if (typeof d.fogEnabled === 'boolean') worldState.fogEnabled = d.fogEnabled;
          worldState.timeOfDay = typeof d.timeOfDay === 'number' ? d.timeOfDay % 24 : 14.0;
          if (typeof d.timeSpeed === 'number') worldState.timeSpeed = clamp(d.timeSpeed, 0, 1.2);
          worldState.dayCount = d.dayCount || 0;
          worldState.season = clamp(Math.floor(d.season || 0), 0, 3);
          worldState.seasonProgress = typeof d.seasonProgress === 'number' ? clamp(d.seasonProgress, 0, 0.999) : 0.0;
          worldState.weather = d.weather || (worldState.season === 3 ? 'snow' : 'petals');
          return;
        }
      }
      const oldRaw = localStorage.getItem('hidamari_island_v10_fantasia');
      if (oldRaw) {
        const od = JSON.parse(oldRaw);
        if (od && od.ledger) ledger = od.ledger;
        if (od && od.seed) evoState.seed = Math.floor(od.seed);
      }
    } catch (_) {}
  }

  let districtTour = null;
  let worker = null;
  try { if(typeof Worker==='function')worker=new Worker('./js/world-worker.js?v=180'); } catch (_) {}
  const chunks=new Map();
  let plan=null, inFlight=null, pendingUpload=null, lastStreamX=Infinity, lastStreamZ=Infinity;
  let lastPlanCheck=-Infinity, sceneSyncAt=Infinity, activeCapital=null, activeSceneKey='';
  let fixtureJob=null, lastMarineCount=0, marineToRestore=null;

  function syncResidents(prepared=null, capitalChanged=true) {
    const sameIsland=lastIslandSeed===evoState.seed;
    const followKey=sameIsland&&followedVillager?residentKey(followedVillager):null;
    if(sameIsland) recordTown();
    else if(lastIslandSeed!==null) ledger={};
    lastIslandSeed=evoState.seed;
    followedVillager=null;
    Life.populateTown(evoState,worldState,prepared);
    for(const v of Life.residents) {
      const key=residentKey(v);
      const oldKey=v.isKeeper?[v.station?.kind||v.role,v.homeX,v.homeZ].join('/'):v.name;
      const saved=ledger[key]||ledger[oldKey];
      if(saved?.memories)v.memories=saved.memories;
      if(v.station){v.station.sales=saved?.sales||0;if(saved?.name)v.name=saved.name;}
      if(followKey===key)followedVillager=v;
    }
    if(!worker)Cr.snapCreaturesToGround();
    else if(capitalChanged)Cr.snapCreaturesToGround(false);
    updateHud();
  }

  function rebuildWorld(focus=cam.target) {
    if(!worker) {
      W.generateWorld(evoState,worldState,focus);
      E.rebuildExteriorMeshes(A.Scene.microBoxes,A.Scene.waterTiles,A.Scene.shoreIslands,A.Scene.city.bounds,true,A.Scene.skyWaterfalls);
      E.uploadExteriorLights(A.Scene.staticLights,A.Scene.microBoxes);
      syncResidents();
      return;
    }
    lastStreamX=focus[0];lastStreamZ=focus[2];
    const retain=plan?.seed===evoState.seed?plan.detailIds:[];
    const next=W.chunkPlan(evoState,worldState,lastStreamX,lastStreamZ,retain);
    next.seed=evoState.seed;
    next.lookup=new Map(next.jobs.map(j=>[j.key,j]));
    plan=next;
    E.setVisibleChunks(next.lookup);
    if(A.Scene.city){A.Scene.city.level=evoState.level;A.Scene.city.count=next.count;A.Scene.city.bounds=next.bounds;}
    worldState.activeTheme=evoState.activeIslandId?W.getIslandMeta(evoState.seed,evoState.level,evoState.activeIslandId):null;
    sceneSyncAt=Math.min(sceneSyncAt,performance.now()+180);
    dispatchWorldWork();
  }

  function dispatchWorldWork() {
    if(!worker||inFlight||pendingUpload||!plan)return;
    const needed=j=>chunks.get(j.key)?.stamp!==j.stamp;
    const job=plan.jobs.find(j=>(j.kind==='capital'||j.kind==='district')&&needed(j))||
      (!fixtureJob&&plan.jobs.find(needed));
    if(job) {
      inFlight=job;
      worker.postMessage({job,evo:{...evoState},world:{...worldState}});
    } else if(fixtureJob) {
      const fixtures=fixtureJob;fixtureJob=null;
      inFlight=fixtures;
      worker.postMessage(fixtures);
    }
  }

  function useLegacyWorld(error) {
    console.warn('Terrain worker:',error);
    worker?.terminate();worker=null;inFlight=null;
    if(pendingUpload)pendingUpload.stage.cancel();
    pendingUpload=null;
    for(const key of chunks.keys())E.removeChunk(key);
    chunks.clear();
    rebuildWorld();
  }

  function assembleScene() {
    const capital=chunks.get('0');
    if(!capital)return;
    const desired=plan.jobs.map(j=>chunks.get(j.key)).filter(Boolean);
    const readyDetails=desired.filter(c=>c.job.kind==='district' && plan.detailIds.includes(c.job.id));
    const readyIds=new Set([0,...readyDetails.map(c=>c.job.id)]);
    const live=[capital,...readyDetails,...desired.filter(c=>c.job.kind==='seam'&&
      c.scene.districtLinks?.some(link=>readyIds.has(link.fromId)&&readyIds.has(link.toId)))];
    const nextKey=live.map(c=>c.job.key+'='+c.stamp).join(';');
    if(nextKey!==activeSceneKey) {
      activeSceneKey=nextKey;
      A.clearScene();
      const colliders=[];
      for(const c of live) {
        for(const [name,value] of Object.entries(c.scene)){
          if(Array.isArray(A.Scene[name]) && name!=='capitalWorks') {
            for(const item of value)A.Scene[name].push(item);
          } else if(c===capital) A.Scene[name]=Array.isArray(value)?[...value]:value;
        }
        for(const b of c.colliders)colliders.push(b);
      }
      const capitalChanged=activeCapital!==capital;
      if(capitalChanged) {
        E.restoreWorldGrid(capital.grid);
        Object.assign(W.NAV_NODES,capital.nav);
        activeCapital=capital;
      }
      E.restoreColliders(colliders);
      A.Scene.city={count:plan.count,level:evoState.level,bounds:plan.bounds,detailIds:[...readyIds],visibleIds:plan.visibleIds,
        capitalStamp:capital.stamp};
      evoState.buildingCount=A.Scene.enterableBuildings.length;
      syncResidents(new Map(live.flatMap(c=>c.graphs||[]).map(g=>[g.id,g])),capitalChanged);
      if(capital.marine&&(capitalChanged||lastMarineCount!==plan.count)){
        marineToRestore=capital.marine;
        lastMarineCount=plan.count;
      }
      fixtureJob={type:'fixtures',key:nextKey,fixtures:live.flatMap(c=>c.scene.staticLights||[])};
    }
    const shores=desired.filter(c=>c.job.kind==='outline'||c.job.kind==='district')
      .flatMap(c=>c.scene.shoreIslands||[]);
    E.setShoreFocus(shores);
    // Keep active meshes and a small LRU fringe for reversing direction.
    for(const key of plan.lookup.keys()) {
      const c=chunks.get(key);
      if(c){chunks.delete(key);chunks.set(key,c);}
    }
    for(const key of chunks.keys()) {
      if(chunks.size<=plan.jobs.length+7)break;
      if(!plan.lookup.has(key)){chunks.delete(key);E.removeChunk(key);}
    }
  }

  function serviceWorld(now) {
    if(!worker)return;
    if(now>=sceneSyncAt && !Int.state.active && !Int.state.transitioning){
      sceneSyncAt=Infinity;
      assembleScene();
      dispatchWorldWork();
      return;
    }
    if(pendingUpload){
      const {job,data,stage}=pendingUpload;
      if(plan.lookup.get(job.key)?.stamp!==job.stamp) {
        stage.cancel();pendingUpload=null;
      } else if(stage.step()) {
        stage.commit(job.key);
        chunks.set(job.key,{...data,stamp:job.stamp});
        pendingUpload=null;
        if(job.kind==='capital'||job.kind==='district'||job.kind==='seam')
          sceneSyncAt=Math.min(sceneSyncAt,now+(activeCapital?210:0));
        else if(job.kind==='outline')sceneSyncAt=Math.min(sceneSyncAt,now+260);
      }
    }
    if(marineToRestore){Cr.restoreMarineRoutes(marineToRestore);marineToRestore=null;}
    dispatchWorldWork();
  }

  if(worker) {
    worker.onerror=event=>useLegacyWorld(event.message);
    worker.onmessage=({data})=>{
      inFlight=null;
      if(data.error){useLegacyWorld(data.error);return;}
      if(data.type==='fixtures'){
        if(data.key===activeSceneKey)E.uploadFixtureField(data.field,A.Scene.staticLights);
      } else if(plan?.lookup.get(data.job.key)?.stamp===data.job.stamp) {
        const {meshes,...meta}=data;
        pendingUpload={job:data.job,data:meta,stage:E.stageChunk(meshes)};
      }
    };
  }

  function levelUpIsland(isAuto = false) {
    if (evoState.level >= MAX_LEVEL) {
      evoState.growInterval = 0;
      updateHud();
      saveState();
      if (!isAuto) showWhisper(`Lv.${MAX_LEVEL} 本島はすでに完成しています`, 3200);
      return;
    }
    const previous=evoState.level;
    evoState.level = Math.min(MAX_LEVEL, evoState.level + 1);
    if (evoState.level >= MAX_LEVEL) evoState.growInterval = 0;
    evoState.nextTimer=evoState.growInterval>0?evoState.growInterval:15;
    const events=W.prosperityEvents(evoState.level);
    if(previous<15 || evoState.level>=26 || events.length)rebuildWorld();
    if(A.Scene.city)A.Scene.city.level=evoState.level;
    updateHud();
    saveState();
    if (events.length) {
      lastDevelopmentBatch=events;
      if(events.length>3 || developmentNotices.length>=4) {
        const key=events.find(e=>e.tier===1)||events.find(e=>e.id===evoState.activeIslandId)||
          events.find(e=>e.tier===3)||events[0];
        if(developmentNotices.length>=4) {
          key.more=events.length-1+developmentNotices.reduce((total,e)=>total+1+(e.more||0),0);
          developmentNotices.length=0;
        } else key.more=events.length-1;
        developmentNotices.push(key);
      } else developmentNotices.push(...events);
      showNextDevelopmentNotice();
      Sfx.playVillagerChime();
      const nearby=events.find(event=>event.id===evoState.activeIslandId);
      if(nearby) {
        const m=W.getIslandMeta(evoState.seed,evoState.level,nearby.id);
        Cr.spawnCelebrationBurst(m.wx,12,m.wz,24);
      }
    } else if(!isAuto) {
      const m=W.getIslandMeta(evoState.seed,evoState.level,evoState.activeIslandId);
      showWhisper(`Lv.${evoState.level}　${m.name}は次の繁栄ランクまであと ${m.growth.next-m.growth.age} Lv`,3500);
    }
  }

  function updateHud() {
    const h = Math.floor(worldState.timeOfDay) % 24;
    const m = Math.floor((worldState.timeOfDay - Math.floor(worldState.timeOfDay)) * 60);
    document.getElementById('clock-label').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const wLbl = worldState.weather === 'petals' && worldState.season === 2 ? '紅葉舞う' : (WEATHER_LABELS[worldState.weather] || '晴れ');
    document.getElementById('season-weather').textContent = `${SEASON_NAMES[worldState.season]}・${wLbl}`;
    const cd = evoState.level >= MAX_LEVEL ? ' · 完成' : (evoState.growInterval > 0 ? ` · ${Math.max(1, Math.ceil(evoState.nextTimer))}s ▲` : ' · 手動');
    const meta = W.getIslandMeta(evoState.seed, evoState.level, evoState.activeIslandId);
    stageLvEl.textContent=`Lv.${evoState.level} · ${meta.id===0?'本島':`第${meta.id+1}地区`} Tier ${meta.tier}${cd}`;
    const growStepBtn = document.getElementById('grow-step-btn');
    if (growStepBtn) {
      growStepBtn.textContent = evoState.level >= MAX_LEVEL ? '完成' : '成長+1';
      growStepBtn.disabled = evoState.level >= MAX_LEVEL;
    }
    const growAutoBtn = document.getElementById('grow-auto-btn');
    if (growAutoBtn) {
      growAutoBtn.textContent = evoState.growInterval > 0 ? '自動 ON' : '自動 OFF';
      growAutoBtn.classList.toggle('is-active', evoState.growInterval > 0);
    }
    document.getElementById('pop-count').textContent = String(Life.villagers.length + Life.crowdAgents.length);
    document.getElementById('bld-count').textContent = String(evoState.buildingCount);

    const dot = document.getElementById('time-dot');
    const night = worldState.timeOfDay < 5.5 || worldState.timeOfDay > 19.2;
    const sunset = worldState.timeOfDay >= 16.2 && worldState.timeOfDay <= 19.2;
    dot.style.background = night ? '#8fb6ff' : (sunset ? '#f08642' : '#ebb838');
    document.body.classList.toggle('night-ui', night);

    refreshPersonCard();
  }

  function refreshPersonCard() {
    const v = followedVillager;
    personCard.hidden = !v || Int.state.active;
    document.getElementById('atlas-open').hidden = Int.state.active;
    document.getElementById('people-open').hidden = Int.state.active;
    document.getElementById('scene-open').hidden = Int.state.active;
    document.getElementById('leave-room').hidden = !Int.state.active;
    const fb = document.getElementById('floor-bar');
    if (fb) {
      fb.hidden = !Int.state.active;
      if (Int.state.active) {
        fb.innerHTML = '';
        const lbl = document.createElement('span');
        lbl.className = 'floor-title';
        lbl.textContent = Int.state.title || '';
        fb.appendChild(lbl);
      }
    }
    if (personCard.hidden) return;
    document.getElementById('person-name').textContent = `${v.name} · ${v.roleLabel}`;
    document.getElementById('person-mood').textContent = Life.residentMood(v);
    document.getElementById('person-action').textContent = Life.getVillagerActionText(v);
    document.getElementById('person-intent').textContent = Life.residentIntent(v);
    document.getElementById('person-relationship').textContent = v.friend ? `${v.relationship}　${v.friend.name}` : '';
    document.getElementById('person-memory').textContent = v.memories[0] ? `最近　${v.memories[0]}` : '';
  }

  // =========================================================================
  // ENTER / EXIT 3D BUILDINGS
  // =========================================================================
  function enterBuilding(b) {
    districtTour=null;
    if (Int.state.transitioning || Int.state.active || !b) return;
    Int.state.transitioning = true;
    followedVillager = null;
    Sfx.playDoorChime();
    savedExteriorCam = { target: [...cam.goalTarget], yaw: cam.goalYaw, pitch: cam.goalPitch, dist: cam.goalDist };
    doorFadeEl.style.opacity = '1';
    setTimeout(() => {
      try {
        Int.state.active = true;
        Int.state.building = b;
        Int.buildInterior(b);
      } catch (err) {
        console.error('Interior error:', err);
        Int.state.active = false;
        Int.state.building = null;
        Int.state.transitioning = false;
        doorFadeEl.style.opacity = '0';
        return;
      }
      roomTouchMode = 'orbit';
      clearPointers();
      updateCamMode();
      frameRoom(true);
      refreshPersonCard();
      showWhisper(`${b.name} に入りました`, 3600);
      doorFadeEl.style.opacity = '0';
      setTimeout(() => { Int.state.transitioning = false; }, 320);
    }, 300);
  }

  function exitBuilding() {
    if (Int.state.transitioning || !Int.state.active) return;
    Int.state.transitioning = true;
    Sfx.playDoorChime();
    doorFadeEl.style.opacity = '1';
    setTimeout(() => {
      Int.state.active = false;
      Int.state.building = null;
      clearPointers();
      updateCamMode();
      if (savedExteriorCam) {
        cam.target = [...savedExteriorCam.target]; cam.goalTarget = [...savedExteriorCam.target];
        cam.yaw = cam.goalYaw = savedExteriorCam.yaw;
        cam.pitch = cam.goalPitch = savedExteriorCam.pitch;
        cam.dist = cam.goalDist = savedExteriorCam.dist;
      }
      refreshPersonCard();
      doorFadeEl.style.opacity = '0';
      setTimeout(() => { Int.state.transitioning = false; }, 320);
    }, 300);
  }

  // =========================================================================
  // RAYCASTING & CLICK INTERACTION
  // =========================================================================
  function screenToRay(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const ndcX = ((clientX - r.left) / r.width) * 2 - 1;
    const ndcY = 1 - ((clientY - r.top) / r.height) * 2;
    const mul = (m, x, y, z, w) => {
      const ox = m[0]*x + m[4]*y + m[8]*z + m[12]*w;
      const oy = m[1]*x + m[5]*y + m[9]*z + m[13]*w;
      const oz = m[2]*x + m[6]*y + m[10]*z + m[14]*w;
      const ow = m[3]*x + m[7]*y + m[11]*z + m[15]*w;
      return [ox / ow, oy / ow, oz / ow];
    };
    const n = mul(lastInvVP, ndcX, ndcY, -1, 1);
    const f = mul(lastInvVP, ndcX, ndcY,  1, 1);
    const dx = f[0] - n[0], dy = f[1] - n[1], dz = f[2] - n[2], len = Math.hypot(dx, dy, dz) || 1;
    return { o: n, d: [dx / len, dy / len, dz / len] };
  }

  function rayAABBDistance(ray, min, max) {
    let tmin = -1e9, tmax = 1e9;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(ray.d[i]) < 1e-6) { if (ray.o[i] < min[i] || ray.o[i] > max[i]) return null; }
      else {
        let t1 = (min[i] - ray.o[i]) / ray.d[i], t2 = (max[i] - ray.o[i]) / ray.d[i];
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) return null;
      }
    }
    return tmax>=0?Math.max(0,tmin):null;
  }

  function rayDistToPt(ray, px, py, pz) {
    const vx = px - ray.o[0], vy = py - ray.o[1], vz = pz - ray.o[2];
    const proj = vx * ray.d[0] + vy * ray.d[1] + vz * ray.d[2];
    if (proj < 0) return 999;
    return Math.hypot(ray.o[0] + ray.d[0] * proj - px, ray.o[1] + ray.d[1] * proj - py, ray.o[2] + ray.d[2] * proj - pz);
  }

  function raycastTerrain(ray) {
    for (let t = 0.5; t < 480; t += 0.45) {
      const px = ray.o[0] + ray.d[0] * t, py = ray.o[1] + ray.d[1] * t, pz = ray.o[2] + ray.d[2] * t;
      if (py < 0) break;
      const gx = Math.floor(px), gy = Math.floor(py), gz = Math.floor(pz);
      if (E.inBounds(gx, gy, gz) && E.getVox(gx, gy, gz) !== 0) return [px, py, pz];
    }
    return null;
  }

  function followVillager(v) {
    if (!v) return;
    followedVillager = v;
    v.emote = 'heart'; v.emoteTimer = 2.4;
    Sfx.playVillagerChime();
    cam.goalTarget = [v.x, v.y + 0.97, v.z];
    cam.goalYaw = (v.isKeeper ? v.baseYaw : v.yaw) + 0.24;
    cam.goalDist = v.isKeeper ? 7.5 : Math.min(cam.goalDist, 9.4);
    cam.goalPitch = clamp(cam.goalPitch, 0.17, 0.30);
    lastFollowText = Life.getVillagerActionText(v);
    showWhisper(lastFollowText, 4800);
    refreshPersonCard();
  }

  function handleTap(clientX, clientY) {
    if (Int.state.transitioning) return;
    Sfx.unlock();
    const ray = screenToRay(clientX, clientY);
    if (Int.state.active) {
      if (Int.state.exitDoorBox && rayAABBDistance(ray,Int.state.exitDoorBox.min,Int.state.exitDoorBox.max)!==null) exitBuilding();
      return;
    }

    // 1) Tap any Shopkeeper or Villager!
    let bestV=null,bestVD=Infinity;
    for(const v of Life.residents){
      if(v.asleepHome)continue;
      const py=v.y+(v.mode===3?0.44:v.mode===1||v.mode===4?0.82:1.10);
      const hit=rayAABBDistance(ray,[v.x-0.52,py-0.73,v.z-0.52],[v.x+0.52,py+0.77,v.z+0.52]);
      if(hit!==null && hit>=0 && hit<bestVD){bestVD=hit;bestV=v;}
    }
    if (bestV) { followVillager(bestV); return; }

    // 2) Tap Wildlife (White Foxes / Deer / Cats)
    for (const fx of Cr.WHITE_FOXES) {
      if (rayDistToPt(ray, fx.x, fx.y + 0.8, fx.z) < 2.2) {
        Sfx.playVillagerChime();
        Cr.spawnCelebrationBurst(fx.x, fx.y + 1.2, fx.z, 12);
        showWhisper(`${fx.name} — やさしく尻尾を振っています`, 3800);
        return;
      }
    }
    for (const dr of Cr.DEER_HERD) {
      if (rayDistToPt(ray, dr.x, dr.y + 1.1, dr.z) < 2.4) {
        Sfx.playVillagerChime();
        showWhisper(`${dr.name} — 穏やかに草をはんでいます`, 3800);
        return;
      }
    }

    // 3) Tap any Japanese Building (Main, Kyoto, OR Snow Island) via 3D AABB raycast + ground proximity + ray distance!
    let bestB = null, bestRayD = Infinity;
    for (const b of A.Scene.enterableBuildings) {
      const hw = (b.hw || Math.max(4.5, (b.radius || 5.5) * 0.78)) + 1.5;
      const hd = (b.hd || Math.max(4.5, (b.radius || 5.5) * 0.78)) + 1.5;
      const bh = (b.height || (b.twoStory ? 13.5 : 9.0)) + 2.5;
      const d3 = rayAABBDistance(ray, [b.cx - hw, (b.cy || 0) - 1.5, b.cz - hd], [b.cx + hw, (b.cy || 0) + bh, b.cz + hd]);
      if (d3 !== null && d3 >= 0 && d3 < bestRayD) { bestRayD = d3; bestB = b; }
    }
    if (!bestB) {
      const hit = raycastTerrain(ray);
      if (hit) {
        let bestD = 99;
        for (const b of A.Scene.enterableBuildings) {
          const sc = Math.min(Math.hypot(hit[0] - b.cx, hit[2] - b.cz), Math.hypot(hit[0] - b.doorX, hit[2] - b.doorZ));
          if (sc < (b.radius || 7.5) * 1.35 && sc < bestD) { bestD = sc; bestB = b; }
        }
      }
    }
    if (!bestB) {
      let bestPtD = Infinity;
      for (const b of A.Scene.enterableBuildings) {
        const bh = b.height || (b.twoStory ? 12.0 : 8.0);
        const dp = rayDistToPt(ray, b.cx, (b.cy || 0) + bh * 0.35, b.cz);
        const lim = Math.max(5.5, (b.radius || 6.5) * 0.85);
        if (dp < lim && dp < bestPtD) { bestPtD = dp; bestB = b; }
      }
    }
    if (bestB) enterBuilding(bestB);
    else { followedVillager = null; refreshPersonCard(); }
  }

  // Pointer, Touch & Wheel Camera Controls (Mobile Sandbox UX + UI Event Isolation)
  const pointers = new Map();
  let prevPinch = null, prevPinchAngle = null, prevPinchMid = null;
  let dragButton = 0, downPos = null, movedDist = 0;
  let touchMode = 'pan', roomTouchMode = 'orbit';
  stageEl.addEventListener('contextmenu', e => e.preventDefault());

  // Prevent UI bar taps/drags from leaking to the 3D camera
  for (const sel of ['#status-pill', '#island-bar', '#person-card', '#cam-tools']) {
    const el = document.querySelector(sel);
    if (!el) continue;
    el.addEventListener('pointerdown', e => e.stopPropagation());
    el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  }

  const camModeBtn = document.getElementById('cam-mode-btn');
  const camResetBtn = document.getElementById('cam-reset-btn');
  function updateCamMode() {
    const mode=Int.state.active?roomTouchMode:touchMode;
    if (!camModeBtn) return;
    camModeBtn.textContent=mode==='pan'?'操作：移動':'操作：回転';
    camModeBtn.classList.toggle('is-orbit',mode==='orbit');
  }
  if (camModeBtn) camModeBtn.onclick=e=>{
    e.stopPropagation();
    if (Int.state.active) roomTouchMode=roomTouchMode==='pan'?'orbit':'pan';
    else touchMode=touchMode==='pan'?'orbit':'pan';
    updateCamMode();
  };

  function frameRoom(immediate=false) {
    const view=Int.cameraView(Math.max(1,canvas.width)/Math.max(1,canvas.height));
    Int.state.view=view;
    cam.goalTarget=[...view.target];
    cam.goalYaw=view.yaw; cam.goalPitch=view.pitch; cam.goalDist=view.distance;
    if (immediate) {
      cam.target=[...view.target];
      cam.yaw=view.yaw; cam.pitch=view.pitch; cam.dist=view.distance;
    }
  }

  const resetCameraView = () => {
    districtTour=null;
    followedVillager = null; refreshPersonCard();
    if (Int.state.active) frameRoom();
    else { cam.goalTarget = [160, 8, 166]; cam.goalYaw = 0.04; cam.goalPitch = 0.54; cam.goalDist = 175; }
  };
  if (camResetBtn) {
    camResetBtn.onclick = (e) => { e.stopPropagation(); resetCameraView(); };
  }
  const growStepBtnEl = document.getElementById('grow-step-btn');
  if (growStepBtnEl) {
    growStepBtnEl.onclick = (e) => { e.stopPropagation(); levelUpIsland(false); };
  }
  const growAutoBtnEl = document.getElementById('grow-auto-btn');
  if (growAutoBtnEl) {
    growAutoBtnEl.onclick = (e) => {
      e.stopPropagation();
      if (evoState.level >= MAX_LEVEL) return;
      evoState.growInterval = evoState.growInterval > 0 ? 0 : 15;
      evoState.nextTimer = evoState.growInterval > 0 ? evoState.growInterval : 15;
      updateHud();
      saveState();
    };
  }
  const growResetBtnEl = document.getElementById('grow-reset-btn');
  if (growResetBtnEl) {
    growResetBtnEl.onclick = (e) => {
      e.stopPropagation();
      evoState.level = 1;
      evoState.activeIslandId = 0;
      evoState.growInterval = 0;
      evoState.nextTimer = 15;
      rebuildWorld();
      updateHud();
      saveState();
      showWhisper('Lv.1 から島づくりを始めます', 3000);
    };
  }

  // Smooth touch inertia (fling) state for native iOS-grade camera glide
  const camVel = { x: 0, z: 0, yaw: 0, pitch: 0, lastMoveAt: 0 };
  const stopInertia = () => { camVel.x = camVel.z = camVel.yaw = camVel.pitch = 0; };

  const panGroundParallel = (dx, dy, dtMove = 0.016) => {
    districtTour = null;
    followedVillager = null;
    const pSpd = cam.dist * 0.00155;
    const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    const moveX = -(rx * dx - fx * dy) * pSpd;
    const moveZ = -(rz * dx - fz * dy) * pSpd;
    const bnd = Int.state.active ? { minX: -Int.state.bounds.w+1, maxX: Int.state.bounds.w-1, minZ: -Int.state.bounds.d+1, maxZ: Int.state.bounds.d-1 } : W.getWorldBounds(evoState);
    cam.goalTarget[0] = clamp(cam.goalTarget[0] + moveX, bnd.minX, bnd.maxX);
    cam.goalTarget[2] = clamp(cam.goalTarget[2] + moveZ, bnd.minZ, bnd.maxZ);
    const invDt = 1 / clamp(dtMove, 0.008, 0.05);
    camVel.x = lerp(camVel.x, clamp(moveX * invDt, -260, 260), 0.45);
    camVel.z = lerp(camVel.z, clamp(moveZ * invDt, -260, 260), 0.45);
    camVel.lastMoveAt = performance.now();
  };

  let pinchReleaseGuardUntil = 0;
  let twoFingerMode = null; // 'zoom' | 'orbit' | null — prevents wobble when zooming!
  let twoFingerStartDist = 0, twoFingerStartMid = null, twoFingerStartAng = 0;
  function clearPointers() {
    pointers.clear();
    prevPinch = null;
    prevPinchAngle = null;
    prevPinchMid = null;
    twoFingerMode = null;
    twoFingerStartMid = null;
    pinchReleaseGuardUntil = 0;
  }
  function pruneStalePointers(now = performance.now()) {
    let removed = false;
    for (const [id, p] of pointers) {
      if (!p || typeof p.t !== 'number' || (now - p.t) > 2000) {
        pointers.delete(id);
        removed = true;
      }
    }
    if (removed && pointers.size < 2) {
      prevPinch = null;
      prevPinchAngle = null;
      prevPinchMid = null;
    }
  }

  stageEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#status-pill') || e.target.closest('#island-bar') || e.target.closest('#person-card') || e.target.closest('#cam-tools')) return;
    if (districtTour) { districtTour=null; cam.goalTarget=[...cam.target]; }
    stopInertia();
    Sfx.unlock();
    const now = performance.now();
    pruneStalePointers(now);
    lastInteractionTime = now;
    dragButton = e.button; downPos = { x: e.clientX, y: e.clientY }; movedDist = 0;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType, t: now });
    if (pointers.size > 2) { clearPointers(); return; }
    try { stageEl.setPointerCapture(e.pointerId); } catch (_) {}
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      prevPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      prevPinchAngle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      prevPinchMid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      twoFingerMode = null;
      twoFingerStartDist = prevPinch;
      twoFingerStartAng = prevPinchAngle;
      twoFingerStartMid = { x: prevPinchMid.x, y: prevPinchMid.y };
    }
  });

  stageEl.addEventListener('pointermove', (e) => {
    const now = performance.now();
    pruneStalePointers(now);
    if (!pointers.has(e.pointerId)) return;
    if (pointers.size > 2) { clearPointers(); return; }
    lastInteractionTime = now;
    const prev = pointers.get(e.pointerId), dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    movedDist += Math.hypot(dx, dy);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType, t: now });
    const minD = Int.state.active ? 3.6 : (followedVillager ? 5.8 : 16), maxD = Int.state.active ? Int.state.view.distance*1.50 : exteriorMaxDist();
    const minP = Int.state.active ? 0.22 : (cam.target[1]>90?0.035:0.16), maxP = Int.state.active ? 1.36 : 1.28;

    if (pointers.size === 2) {
      // Clean gesture separation: zooming locks out accidental yaw/pitch wobble; 2-finger drag tilts/rotates cleanly!
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const ang = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
      const mid = { x: (pts[0].x + pts[1].x) * 0.5, y: (pts[0].y + pts[1].y) * 0.5 };
      stopInertia();

      if (!twoFingerMode && twoFingerStartMid) {
        const totalZoom = Math.abs(dist - twoFingerStartDist);
        const totalMid = Math.hypot(mid.x - twoFingerStartMid.x, mid.y - twoFingerStartMid.y);
        let totalAng = ang - twoFingerStartAng;
        while (totalAng > Math.PI) totalAng -= Math.PI * 2;
        while (totalAng < -Math.PI) totalAng += Math.PI * 2;
        if (totalZoom > 10 && totalZoom >= totalMid * 0.85) twoFingerMode = 'zoom';
        else if (totalMid > 12 || Math.abs(totalAng) > 0.14) twoFingerMode = 'orbit';
      }

      if (prevPinch !== null && dist > 12) {
        const ratio = clamp(prevPinch / dist, 0.86, 1.16);
        if (twoFingerMode === 'zoom' || Math.abs(dist - prevPinch) > 1.2) {
          cam.goalDist = clamp(cam.goalDist * ratio, minD, maxD);
        }
      }
      if (twoFingerMode === 'orbit') {
        if (prevPinchAngle !== null) {
          let dAng = ang - prevPinchAngle;
          while (dAng > Math.PI) dAng -= Math.PI * 2;
          while (dAng < -Math.PI) dAng += Math.PI * 2;
          cam.goalYaw -= clamp(dAng, -0.18, 0.18) * 0.85;
        }
        if (prevPinchMid) {
          const mdx = clamp(mid.x - prevPinchMid.x, -40, 40);
          const mdy = clamp(mid.y - prevPinchMid.y, -40, 40);
          cam.goalYaw -= mdx * 0.0042;
          cam.goalPitch = clamp(cam.goalPitch + mdy * 0.0038, minP, maxP);
        }
      }
      prevPinch = dist;
      prevPinchAngle = ang;
      prevPinchMid = mid;
    } else if (pointers.size === 1) {
      if (now < pinchReleaseGuardUntil) return;
      const dtMove = (now - (prev.t || now - 16)) / 1000;
      const isTouch = e.pointerType !== 'mouse';
      const doPan = isTouch ? (Int.state.active?roomTouchMode:touchMode)==='pan' : (dragButton === 2 || e.shiftKey);
      if (doPan) {
        panGroundParallel(dx, dy, dtMove);
      } else {
        const dYaw = -dx * 0.0065, dPitch = dy * 0.0054;
        cam.goalYaw += dYaw;
        cam.goalPitch = clamp(cam.goalPitch + dPitch, minP, maxP);
        const invDt = 1 / clamp(dtMove, 0.008, 0.05);
        camVel.yaw = lerp(camVel.yaw, clamp(dYaw * invDt, -4.5, 4.5), 0.45);
        camVel.pitch = lerp(camVel.pitch, clamp(dPitch * invDt, -3.0, 3.0), 0.45);
        camVel.lastMoveAt = now;
      }
    }
  });

  const endPtr = (e) => {
    const prevSize = pointers.size;
    const wasSingle = prevSize === 1 && pointers.has(e.pointerId);
    pointers.delete(e.pointerId);
    if (prevSize >= 2 && pointers.size === 1) {
      const now = performance.now();
      pinchReleaseGuardUntil = now + 110;
      for (const [id, p] of pointers) {
        pointers.set(id, { ...p, t: now });
      }
    }
    if (pointers.size < 2) { prevPinch = null; prevPinchAngle = null; prevPinchMid = null; twoFingerMode = null; twoFingerStartMid = null; }
    if (wasSingle && dragButton === 0 && movedDist < 22 && downPos) handleTap(e.clientX, e.clientY);
  };
  stageEl.addEventListener('pointerup', endPtr);
  stageEl.addEventListener('pointercancel', endPtr);
  stageEl.addEventListener('lostpointercapture', endPtr);
  window.addEventListener('pointerup', endPtr);
  window.addEventListener('pointercancel', endPtr);
  window.addEventListener('blur', clearPointers);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearPointers();
  });

  stageEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    lastInteractionTime = performance.now();
    const minD = Int.state.active ? 3.6 : (followedVillager ? 5.8 : 16), maxD = Int.state.active ? Int.state.view.distance*1.50 : exteriorMaxDist();
    cam.goalDist = clamp(cam.goalDist * (e.deltaY > 0 ? 1.09 : 0.915), minD, maxD);
  }, { passive: false });

  stageEl.addEventListener('dblclick', (e) => {
    if (Int.state.active) { frameRoom(); return; }
    followedVillager = null; refreshPersonCard();
    if (!raycastTerrain(screenToRay(e.clientX, e.clientY))) resetCameraView();
  });

  window.addEventListener('keydown', (e) => {
    if (journal.open) return;
    lastInteractionTime = performance.now();
    if (e.key === 'Escape') { if (Int.state.active) exitBuilding(); else { followedVillager = null; refreshPersonCard(); } }
    else if (e.key === 'r' || e.key === 'R') {
      followedVillager = null;
      if (Int.state.active) frameRoom();
      else { cam.goalTarget = [160, 8, 166]; cam.goalYaw = 0.04; cam.goalPitch = 0.54; cam.goalDist = 192; }
    }
  });

  // =========================================================================
  // SERENE MODAL DIALOGS (地区めぐり Atlas / 住人 Residents & Keepers / 景色 Time, Season & Random Seed)
  // =========================================================================
  function openModal(title) {
    clearPointers();
    if (Int.state.transitioning || Int.state.active) return false;
    journalPages.replaceChildren();
    journalTitle.textContent = title;
    journal.showModal();
    return true;
  }

  function addEntry(label, detail, imgName, action) {
    const btn = document.createElement('button');
    if (imgName) {
      const img = new Image();
      img.src = `./views/${imgName}.webp`;
      img.alt = '';
      btn.append(img);
    }
    const title = document.createElement('strong');
    const note = document.createElement('small');
    title.textContent = label;
    note.textContent = detail;
    btn.append(title, note);
    btn.onclick = () => { journal.close(); action(); };
    journalPages.append(btn);
  }

  function addHeading(text) {
    const p = document.createElement('p');
    p.className = 'chart-location';
    p.textContent = text;
    journalPages.append(p);
  }

  function startDistrictTour(id) {
    if (id<0 || id>=W.getUnlockedIslandsCount(evoState.level) || Int.state.active) return;
    followedVillager=null;
    const meta=W.getIslandMeta(evoState.seed,evoState.level,id);
    const view=meta.scenicView;
    const overview=id===0?W.SCENIC_VIEWS[0]:view?{...view,target:[meta.wx+view.x,view.y,meta.wz+view.z]}:null;
    const destination=overview?[...overview.target]:[meta.wx,meta.skeleton==='sky'?20:9,meta.wz];
    const stops=[[...cam.target]];
    const journey=W.districtJourney(evoState.level,cam.target[0],cam.target[2],id);
    for (let i=0;i<journey.length-1;i++) {
      const [x,z]=journey[i];
      stops.push([x,13,z]);
    }
    stops.push(destination);
    const lengths=[0];
    for (let i=1;i<stops.length;i++) {
      const p=stops[i-1],q=stops[i];
      lengths.push(lengths.at(-1)+Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]));
    }
    districtTour={id,stops,lengths,destination,elapsed:0,
      duration:clamp(lengths.at(-1)/160+0.75,1.15,15)};
    cam.goalYaw=overview?.yaw??0.04;
    cam.goalPitch=overview?.pitch??0.54;
    cam.goalDist=(overview?.dist??138)*(canvas.width<canvas.height?1.18:1);
    lastInteractionTime=performance.now()+18000;
    showWhisper(`第${id+1}地区「${meta.name}」へ移動中`,3100);
    refreshPersonCard();
  }

  function advanceDistrictTour(dt) {
    const tour=districtTour;
    if (!tour) return null;
    const {stops,lengths,destination}=tour;
    tour.elapsed+=dt;
    const t=clamp(tour.elapsed/tour.duration,0,1);
    const distance=lengths.at(-1)*t*t*(3-2*t);
    let end=1;
    while (end<lengths.length-1 && lengths[end]<distance) end++;
    const u=(distance-lengths[end-1])/Math.max(0.001,lengths[end]-lengths[end-1]);
    cam.goalTarget=stops[end-1].map((v,i)=>lerp(v,stops[end][i],u));
    if (t<1) return null;
    cam.goalTarget=destination;
    evoState.activeIslandId=tour.id;
    districtTour=null;
    saveState();
    updateHud();
    return destination;
  }

  let atlasPage = 0;
  function renderAtlasModal() {
    if (!openModal('地区めぐり · ひだまり大都')) return;
    const totalIslands = W.getUnlockedIslandsCount(evoState.level);
    const latestId = totalIslands - 1;
    const perPage = 12;
    const totalPages = Math.max(1, Math.ceil(totalIslands / perPage));
    atlasPage = clamp(atlasPage, 0, totalPages - 1);

    const latestMeta = W.getIslandMeta(evoState.seed, evoState.level, latestId);
    addEntry(
      `🚀 最新の地区へ（第${latestId + 1}地区：${latestMeta.name}）`,
      `全体 Lv.${evoState.level} · 解放済み ${totalIslands}地区 · Tier ${latestMeta.tier}`,
      null,
      () => startDistrictTour(latestId)
    );

    if(lastDevelopmentBatch.length>1 && atlasPage===0) {
      addHeading(`最近の発展 · ${lastDevelopmentBatch.length}地区`);
      for(const event of lastDevelopmentBatch.slice(0,5)) {
        const m=W.getIslandMeta(evoState.seed,evoState.level,event.id);
        addEntry(m.name,developmentMessage(m,event.tier),null,()=>startDistrictTour(m.id));
      }
    }
    addHeading(`開拓済みの地区（${atlasPage + 1} / ${totalPages} ページ · 全${totalIslands}地区）`);
    const startIdx = Math.max(0, totalIslands - 1 - atlasPage * perPage);
    const endIdx = Math.max(0, startIdx - perPage + 1);
    for (let id=startIdx;id>=endIdx;id--) {
      const m=W.getIslandMeta(evoState.seed,evoState.level,id);
      const curMark=id===evoState.activeIslandId?'【現在地】':'';
      const lvTag=`Tier ${m.tier} ${m.growth.stage} · 次まで ${m.growth.next-m.growth.age} Lv`;
      addEntry(
        `${curMark}第${id + 1}地区：${m.name}`,
        `${lvTag} · ${m.identity[0]} · ${m.identity[1]}`,
        m.preview,
        () => startDistrictTour(id)
      );
    }

    if (totalPages > 1) {
      if (atlasPage > 0) {
        addEntry('◀ 前のページ（新しい地区）', `ページ ${atlasPage} へ`, null, () => { atlasPage--; renderAtlasModal(); });
      }
      if (atlasPage < totalPages - 1) {
        addEntry('▶ 次のページ（初期の地区）', `ページ ${atlasPage + 2} へ`, null, () => { atlasPage++; renderAtlasModal(); });
      }
    }

    if (evoState.activeIslandId === 0) {
      addHeading('ひだまり本島の名所ショートカット');
      for (const v of W.SCENIC_VIEWS) {
        if ((v.minLevel || 1) > evoState.level) continue;
        addEntry(v.name, v.area, v.img || v.id, () => {
          followedVillager = null;
          cam.goalTarget = [...v.target];
          cam.goalYaw = v.yaw;
          cam.goalPitch = v.pitch;
          cam.goalDist = v.dist * (canvas.width < canvas.height ? 1.22 : 1.0);
          lastInteractionTime = performance.now() + 10000;
          showWhisper(`${v.name} — ${v.area}`, 3600);
          refreshPersonCard();
        });
      }
    }
  }

  document.getElementById('atlas-open').onclick = () => {
    atlasPage = 0;
    renderAtlasModal();
  };

  document.getElementById('people-open').onclick = () => {
    if (!openModal('住人・店主手帳')) return;
    addHeading('屋台・工房の店主たち');
    for (const v of Life.villagers.filter(x => x.isKeeper && x.area===evoState.activeIslandId)) {
      addEntry(`${v.name} · ${v.roleLabel}`, (v.plan?.act || v.shopLabel) + (v.station.kind === 'stall' ? '・接客 ' + (v.station.sales || 0) + '件' : ''), null, () => followVillager(v));
    }
    const locals=Life.residents.filter(v=>!v.isKeeper&&v.area===evoState.activeIslandId);
    addHeading(evoState.activeIslandId===0?'ひだまり本島の住人たち':'この地区の住人たち');
    for(const v of locals) addEntry(`${v.name} · ${v.roleLabel}`,Life.getVillagerActionText(v),null,()=>followVillager(v));
  };

  document.getElementById('scene-open').onclick = () => {
    if (!openModal('季節と景色')) return;
    addHeading('時刻を選ぶ');
    for (const [label, detail, hr] of [
      ['朝の光', 'やわらかな桜色の朝焼け', 7.4],
      ['ひだまりの昼', '澄みわたる青空と碧の海', 14.0],
      ['夕暮れの宵', '城下の能舞台が映える茜空', 17.6],
      ['提灯の星夜', '水面に灯が揺れる静かな夜', 21.4],
    ]) {
      addEntry(label, detail, null, () => {
        worldState.timeOfDay = hr;
        updateHud(); saveState();
        showWhisper(`${label}へ移ろいました`, 3000);
      });
    }

    addHeading('時間の流れ');
    for (const [spd, label, detail] of [
      [0.22,  '標準',               '約110秒で一日が心地よく巡ります'],
      [0.58,  '早送り（2.5倍速）',   '約40秒で朝昼夕夜が次々と移ろう'],
      [0.08,  'ゆったり',            'のんびり光を味わう速度'],
      [0.0,   '時刻を固定する',       'お気に入りの光景で止める'],
    ]) {
      const active = Math.abs(worldState.timeSpeed - spd) < 0.04 ? '（選択中）' : '';
      addEntry(`${label}${active}`, detail, null, () => {
        worldState.timeSpeed = spd;
        saveState();
        showWhisper(`時間の流れを「${label}」にしました`, 2800);
      });
    }

    addHeading('四季を味わう');
    for (const [si, label, detail, weather] of [
      [0, '春・桜舞う島', '満開の桜並木と花びら', 'petals'],
      [1, '夏・碧の島', '深い緑と紫陽花・夜空の花火', 'clear'],
      [2, '秋・紅葉と実り', '温泉の紅葉と黄金の棚田', 'petals'],
      [3, '冬・雪化粧の里', '雪を被った合掌造りと露天風呂', 'snow'],
    ]) {
      addEntry(label, detail, null, () => {
        worldState.season = si;
        worldState.weather = weather;
        rebuildWorld(); saveState();
        showWhisper(`${label}へと変わりました`, 3400);
      });
    }

    addHeading('島の巡り合わせ・発展');
    addEntry('新しい島を紡ぐ', `ランダムな地形・数百種の建築意匠（現在 #${evoState.seed}）`, null, () => {
      developmentNotices.length=0;
      lastDevelopmentBatch=[];
      hideBirthBanner();
      evoState.seed = Math.floor(10000 + Math.random() * 89999);
      evoState.level = 1;
      evoState.activeIslandId = 0;
      evoState.nextTimer = evoState.growInterval;
      rebuildWorld(); saveState();
      showWhisper(`新しいひだまり大都（#${evoState.seed}）が生まれました`, 4000);
    });
    addEntry('町を今すぐレベルアップ', `現在 Lv.${evoState.level}（解放済み ${W.getUnlockedIslandsCount(evoState.level)}地区） · 15Lvごとに新地区を開拓`, null, () => {
      levelUpIsland(false);
    });
    for (const [sec, label, detail] of [
      [8.0,  '成長速度：超高速（8秒）',  '次々と新しい街や建物が誕生'],
      [15.0, '成長速度：標準（15秒）',   'テンポよく島が広がり新エリアが開拓'],
      [35.0, '成長速度：ゆったり（35秒）','街並みを眺めながら少しずつ発展'],
      [0.0,  '成長速度：手動のみ',       'Lvタップやボタンだけで成長'],
    ]) {
      const act = Math.abs(evoState.growInterval - sec) < 0.5 ? '（選択中）' : '';
      addEntry(`${label}${act}`, detail, null, () => {
        evoState.growInterval = sec;
        evoState.nextTimer = sec > 0 ? sec : 15.0;
        saveState();
        showWhisper(`${label} に設定しました`, 2800);
      });
    }
    addEntry(worldState.fogEnabled ? '遠景の霧：ON（やさしい霞）' : '遠景の霧：OFF（くっきり表示）', '街をくっきり見渡すか、遠くの海だけ淡く霞ませるか選べます', null, () => {
      worldState.fogEnabled = !worldState.fogEnabled;
      saveState();
      showWhisper(worldState.fogEnabled ? '遠景の霧をONにしました' : '遠景の霧をOFF（くっきり表示）にしました', 2800);
    });
    addEntry(Sfx.enabled ? '琴の音・環境音を消す' : '琴の音・環境音を聴く', '穏やかな和の音色', null, () => {
      const on = Sfx.toggle();
      showWhisper(on ? '琴の音色をオンにしました' : '音をオフにしました', 2600);
    });
  };

  document.getElementById('journal-close').onclick = () => journal.close();
  document.getElementById('end-follow').onclick = () => { followedVillager = null; refreshPersonCard(); };
  document.getElementById('leave-room').onclick = exitBuilding;
  if (stageLvEl) {
    stageLvEl.onclick = (e) => {
      e.stopPropagation();
      if (!Int.state.active && !Int.state.transitioning) levelUpIsland(false);
    };
  }
  document.getElementById('status-pill').onclick = () => {
    const on = Sfx.toggle();
    showWhisper(on ? '琴の音色をオンにしました' : '音をオフにしました', 2400);
  };

  // =========================================================================
  // MAIN RENDER LOOP
  // =========================================================================
  // Zoom-out limit: 680 base, growing to 1100 as more districts are developed.
  function exteriorMaxDist() {
    if (W.FOCUS_MAIN_ISLAND_ONLY) return evoState.level >= 26 ? 980 : 460;
    const n = W.getUnlockedIslandsCount(evoState.level);
    return clamp(680 + Math.max(0, n - 5) * 42, 680, 1100);
  }

  // Bound physical pixels, keeping sharp Retina resolution locked in main-island mode.
  let dprCap = Math.min(window.devicePixelRatio || 2, 2.0), slowFrames = 0, fastFrames = 0;
  function resizeCanvas() {
    // Read the canvas itself. During iOS rotation its containing element and
    // the visual viewport can settle on different frames.
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 1 || height < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    const pixelWidth = Math.max(1, Math.round(width * dpr));
    const pixelHeight = Math.max(1, Math.round(height * dpr));
    if (canvas.width===pixelWidth && canvas.height===pixelHeight) return;
    canvas.width=pixelWidth;
    canvas.height=pixelHeight;
    if (Int.state.active && Int.state.view) {
      const next=Int.cameraView(pixelWidth/pixelHeight);
      const ratio=next.distance/Int.state.view.distance;
      cam.goalDist=clamp(cam.goalDist*ratio,3.6,next.distance*1.50);
      cam.dist=clamp(cam.dist*ratio,3.6,next.distance*1.50);
      Int.state.view=next;
    }
  }

  let rotationRaf = 0;
  let rotationTimers = [];
  function onOrientationChange() {
    resizeCanvas();
    if (rotationRaf) cancelAnimationFrame(rotationRaf);
    rotationRaf = requestAnimationFrame(() => {
      rotationRaf = 0;
      resizeCanvas();
    });
    for (const timer of rotationTimers) clearTimeout(timer);
    rotationTimers = [setTimeout(resizeCanvas, 100), setTimeout(resizeCanvas, 300)];
  }
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', onOrientationChange);
  window.screen?.orientation?.addEventListener?.('change', onOrientationChange);
  window.visualViewport?.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver === 'function') new ResizeObserver(resizeCanvas).observe(canvas);

  function cameraProjection(interiorActive, distance = 0) {
    const aspect = canvas.width / Math.max(1, canvas.height);
    if (interiorActive) return m4.perspective(Int.cameraFov(aspect),aspect,0.12,340);
    // Smoothstep portrait framing so zooming in/out never hits an abrupt FOV kink.
    const uDist = clamp((distance - 85) / 140, 0, 1);
    const smoothDist = uDist * uDist * (3 - 2 * uDist);
    const portraitFov = 0.62 + smoothDist * clamp((1.17 - aspect) / 0.65, 0, 1) * 0.32;
    const fov=Math.min(portraitFov,2*Math.atan(Math.tan(1.19*0.5)/aspect));
    const near = clamp(distance * 0.022, 1.2, 6.5);
    return m4.perspective(fov,aspect,near,6500);
  }

  let lastNow = performance.now(), elapsed = 0, smoothDt = 1 / 60;
  const dynamicLights = [];

  function frame(now) {
    const rawDt = clamp((now - lastNow) / 1000, 0.001, 0.045);
    // Exponentially smoothed dt eliminates touch/frame-pacing micro-stutter for silky camera pans
    smoothDt += (rawDt - smoothDt) * 0.25;
    const dt = smoothDt;
    {
      const raw = (now - lastNow) / 1000;
    // Keep crisp native Retina resolution locked (zero dynamic blur, zero FBO resize stalls!).
    if (dprCap < Math.min(window.devicePixelRatio || 2, 2.0)) {
      dprCap = Math.min(window.devicePixelRatio || 2, 2.0);
      resizeCanvas();
    }
    }
    lastNow = now;
    elapsed += dt;
    serviceWorld(now);

    // Brisk autonomous day-night clock — seamless day transitions with ZERO villager wipes!
    const prevHr = worldState.timeOfDay;
    if (worldState.timeSpeed > 0) {
      worldState.timeOfDay = (worldState.timeOfDay + dt * worldState.timeSpeed) % 24;
      worldState.seasonProgress = (worldState.seasonProgress || 0) + dt * worldState.timeSpeed * 0.025;
      if (worldState.seasonProgress >= 1.0) {
        worldState.seasonProgress -= 1.0;
        worldState.season = (worldState.season + 1) % 4;
        worldState.weather = worldState.season === 3 ? 'snow' : (worldState.season === 0 || worldState.season === 2 ? 'petals' : 'clear');
        if (!Int.state.active && !Int.state.transitioning) rebuildWorld();
        saveState();
      }
    }
    if (worldState.timeOfDay < prevHr) {
      worldState.dayCount++;
      saveState();
    }

    // Fast Automatic Island Level-Up Progression (paused only while indoors or in manual mode!)
    if (!Int.state.active && !Int.state.transitioning && evoState.growInterval > 0 && evoState.level < MAX_LEVEL) {
      evoState.nextTimer -= dt;
      if (evoState.nextTimer <= 0) {
        levelUpIsland(true);
      }
    }

    worldState.weatherTimer -= dt;
    if (worldState.weatherTimer <= 0) {
      const r = Math.random();
      if (worldState.season === 3) worldState.weather = r < 0.72 ? 'snow' : 'clear';
      else if (worldState.season === 0 || worldState.season === 2) worldState.weather = r < 0.60 ? 'petals' : (r < 0.90 ? 'clear' : 'rain');
      else worldState.weather = r < 0.80 ? 'clear' : 'rain';
      worldState.weatherTimer = worldState.weather === 'rain' ? 18 : 34;
    }

    // Gentle autonomous slow orbit when idle
    if (!Int.state.active && !followedVillager && pointers.size === 0 && (now - lastInteractionTime) > 8500) {
      if (cam.dist > 55) cam.goalYaw += dt * 0.022;
    }

    const arrival = advanceDistrictTour(dt);
    // Apply smooth native-feeling fling inertia ONLY if finger was actively moving when lifted
    if (pointers.size === 0 && !districtTour && !followedVillager) {
      if (now - camVel.lastMoveAt > 85 && camVel.active !== true) {
        stopInertia();
      } else if ((Math.abs(camVel.x) + Math.abs(camVel.z) + Math.abs(camVel.yaw) + Math.abs(camVel.pitch)) > 0.002) {
        camVel.active = true;
        const bnd = Int.state.active ? { minX: -Int.state.bounds.w+1, maxX: Int.state.bounds.w-1, minZ: -Int.state.bounds.d+1, maxZ: Int.state.bounds.d-1 } : W.getWorldBounds(evoState);
        const minP = Int.state.active ? 0.22 : (cam.target[1]>90?0.035:0.16), maxP = Int.state.active ? 1.36 : 1.28;
        cam.goalTarget[0] = clamp(cam.goalTarget[0] + camVel.x * dt, bnd.minX, bnd.maxX);
        cam.goalTarget[2] = clamp(cam.goalTarget[2] + camVel.z * dt, bnd.minZ, bnd.maxZ);
        cam.goalYaw += camVel.yaw * dt;
        cam.goalPitch = clamp(cam.goalPitch + camVel.pitch * dt, minP, maxP);
        const decay = Math.exp(-dt * 7.2);
        camVel.x *= decay; camVel.z *= decay; camVel.yaw *= decay; camVel.pitch *= decay;
      } else {
        camVel.active = false;
      }
    } else {
      camVel.active = false;
    }
    // Butter-smooth tracking: filters out 1-finger/2-finger touch jitter completely
    const k = 1 - Math.exp(-dt * (pointers.size === 2 ? 12.0 : pointers.size === 1 ? 13.5 : 9.0));
    cam.yaw = lerp(cam.yaw, cam.goalYaw, k);
    cam.pitch = lerp(cam.pitch, cam.goalPitch, k);
    cam.dist = lerp(cam.dist, cam.goalDist, k);
    cam.target[0] = lerp(cam.target[0], cam.goalTarget[0], k);
    cam.target[1] = lerp(cam.target[1], cam.goalTarget[1], k);
    cam.target[2] = lerp(cam.target[2], cam.goalTarget[2], k);

    const curEye = [
      cam.target[0] + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      cam.target[1] + Math.sin(cam.pitch) * cam.dist,
      cam.target[2] + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
    ];

    const L = E.getLighting(worldState.timeOfDay);
    Sfx.update(dt, worldState.timeOfDay);

    // Camera matrices
    const eye = curEye;
    const proj = cameraProjection(Int.state.active, cam.dist);
    const vp = m4.multiply(proj, m4.lookAt(eye, cam.target, [0, 1, 0]));
    lastInvVP = m4.invert(vp);

    // Build dynamic frame mesh
    dynamicLights.length = 0;
    const dst = { vc: 0, ic: 0, qv: 0 };
    const pushInterior = (cx, cy, cz, sx, sy, sz, yaw, pitch, roll, col, emit = 0, faces = 63) =>
      E.appendBox(E.dynVerts,E.dynIdx,dst,cx,cy,cz,sx,sy,sz,yaw,pitch,roll,col,emit,0.96,faces);

    E.resetMovingBoxes();
    const visibleBox=(x,y,z,sx,sy,sz,yaw,pitch,roll,color,emit,faces)=>{
      const r=(sx+sy+sz)*0.5;
      const w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];
      if(w+r<0)return;
      const cx=vp[0]*x+vp[4]*y+vp[8]*z+vp[12];
      const cy=vp[1]*x+vp[5]*y+vp[9]*z+vp[13];
      if(Math.abs(cx)>w+r*(Math.abs(proj[0])+1)||Math.abs(cy)>w+r*(Math.abs(proj[5])+1))return;
      E.addMovingBox(x,y,z,sx,sy,sz,yaw,pitch,roll,color,emit,faces);
    };
    const pushD=Int.state.active?pushInterior:visibleBox;

    pruneStalePointers(now);
    const isDragging = pointers.size > 0;
    if (Int.state.active) {
      Int.drawInteriorDynamic(pushD,dynamicLights,elapsed,L,eye);
    } else {
      Life.updateLife(dt,elapsed,worldState.timeOfDay,worldState.weather);
      Cr.updateAndDrawDynamic(pushD, dynamicLights, dt, elapsed, L.night, worldState, Sfx, curEye, vp);

      Life.drawResidents(pushD,dynamicLights,elapsed,worldState,eye,vp,proj[5]*canvas.clientHeight*0.5,L.lamps,followedVillager);
      if (followedVillager) {
        const v=followedVillager;
        const pulse = 1.0 + Math.sin(elapsed * 4.5) * 0.14;
        const haloCol = hexToRgb('#ffe26a');
        for (let q = 0; !v.asleepHome && q < 4; q++) {
          const a = elapsed * 1.6 + q * (Math.PI * 0.5);
          pushD(v.x + Math.cos(a) * 0.92 * pulse, v.y + 0.12, v.z + Math.sin(a) * 0.92 * pulse, 0.32, 0.10, 0.14, -a, 0, 0, haloCol, 2.0);
        }
        cam.goalTarget[0] = v.x; cam.goalTarget[1] = v.y + (v.asleepHome ? 1.45 : v.mode===3 ? 0.54 : 0.97); cam.goalTarget[2] = v.z;
        const txt = Life.getVillagerActionText(v);
        if (txt !== lastFollowText) { lastFollowText = txt; showWhisper(txt, 4600); }
      }
    }
    if (Int.state.active) {
      E.uploadDynamic(dst);
      dst.vc=dst.ic=dst.qv=0;
      Int.drawInteriorSteam(pushD,elapsed,eye);
      E.uploadInteriorSteam(dst);
    } else E.uploadMovingBoxes();

    if (!Int.state.active && !Int.state.transitioning && pendingBirthIslandId===null) showNextDevelopmentNotice();
    hudTimer -= dt;
    autoSaveAccum += dt;
    if (autoSaveAccum >= 6.0 && !isDragging) { autoSaveAccum = 0; saveState(); }
    if (hudTimer <= 0 && !isDragging) { updateHud(); hudTimer = 0.25; }

    if (!Int.state.active && !W.FOCUS_MAIN_ISLAND_ONLY) {
      if (!isDragging && !districtTour && !arrival && !followedVillager) {
        const hovered=W.districtAt(evoState.level,cam.target[0],cam.target[2]);
        if (hovered!==null && hovered!==evoState.activeIslandId) {
          if (isDragging && hovered>0) cam.goalTarget[1]=Math.min(cam.goalTarget[1],13);
          evoState.activeIslandId=hovered;
          worldState.activeTheme=hovered?W.getIslandMeta(evoState.seed,evoState.level,hovered):null;
        }
      }
      const shift=Math.hypot(cam.target[0]-lastStreamX,cam.target[2]-lastStreamZ);
      if(worker && !W.FOCUS_MAIN_ISLAND_ONLY && (arrival || (now-lastPlanCheck>260 && shift>(districtTour?86:66)))) {
        lastPlanCheck=now;
        rebuildWorld(arrival||cam.target);
      }
    }
    E.renderFrame({
      canvas, vp, invVP: lastInvVP, eye, target: cam.target, camDist: cam.dist,
      L, elapsed, season: worldState.season, seasonProgress: worldState.seasonProgress,
      interiorActive: Int.state.active, interiorLights: Int.state.lights,
      staticLights: A.Scene.staticLights, dynamicLights,
      fogEnabled: !!worldState.fogEnabled,
      isDragging,
    });

    requestAnimationFrame(frame);
  }

  // Expose clean inspection & scenic control API
  window.__HIDAMARI = {
    cam, evoState, worldState,
    villagers: Life.villagers, crowdAgents: Life.crowdAgents,
    scene: A.Scene, views: W.SCENIC_VIEWS,
    creatures: Cr, engine: E,
    setView(id) {
      districtTour=null;
      const v = W.SCENIC_VIEWS.find(x => x.id === id);
      if (!v) return;
      followedVillager = null;
      cam.target = [...v.target]; cam.goalTarget = [...v.target];
      cam.yaw = cam.goalYaw = v.yaw;
      cam.pitch = cam.goalPitch = v.pitch;
      cam.dist = cam.goalDist = v.dist;
      lastInteractionTime = performance.now() + 30000;
    },
    setCam(tx, ty, tz, yaw, pitch, dist) {
      districtTour=null;
      followedVillager = null;
      cam.target = [tx, ty, tz]; cam.goalTarget = [tx, ty, tz];
      cam.yaw = cam.goalYaw = yaw;
      cam.pitch = cam.goalPitch = pitch;
      cam.dist = cam.goalDist = dist;
      lastInteractionTime = performance.now() + 30000;
    },
    goToDistrict: startDistrictTour,
    setTime(hr) { worldState.timeOfDay = hr; updateHud(); },
    setSeason(s) { worldState.season = s % 4; worldState.seasonProgress = 0; worldState.weather = s === 3 ? 'snow' : 'petals'; rebuildWorld(); },
    setSeasonProgress(p) { worldState.seasonProgress = clamp(p, 0, 0.999); },
    setSeed(sd) { evoState.seed = sd; rebuildWorld(); },
    setLevel(lv) {
      evoState.level = Math.max(1, Math.floor(lv || 1));
      evoState.activeIslandId = W.getUnlockedIslandsCount(evoState.level) - 1;
      rebuildWorld();
    },
    levelUp() { levelUpIsland(false); },
    enterBuilding, exitBuilding,
  };

  loadState();
  const restoredId=clamp(evoState.activeIslandId,0,W.getUnlockedIslandsCount(evoState.level)-1);
  if (restoredId) {
    const meta=W.getIslandMeta(evoState.seed,evoState.level,restoredId);
    const localView=meta.scenicView;
    cam.goalTarget=[meta.wx+(localView?.x??0),localView?.y??(meta.skeleton==='sky'?20:9),meta.wz+(localView?.z??0)];
    if(localView) {cam.yaw=cam.goalYaw=localView.yaw;cam.pitch=cam.goalPitch=localView.pitch;}
    cam.target=[...cam.goalTarget];
    cam.goalDist=cam.dist=localView?.dist??138;
  }
  rebuildWorld();
  resizeCanvas();
  requestAnimationFrame(frame);
})();
