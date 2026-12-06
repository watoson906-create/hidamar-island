/* Isolate terrain construction and vertex packing from input and animation. */
'use strict';
self.window=self;
const version = '?v=180';
importScripts(...['math','engine','architecture','master_main_castle','master_main_pagoda','master_main_shrine','master_main_palace','master_main_lighthouse','master_main_observatory',
  'master_main_onsen_ryokan',
  'master_main_honjin_ryokan',
  'master_main_grand_theater',
  'master_main_festival_yagura',
  'master_main_moon_palace',
  'master_main_sakura_teahouse',
  'master_main_imperial_sentou',
  'master_main_imperial_brewery',
  'master_main_amber_brewery',
  'master_main_dream_kabuki',
  'master_main_daimyo_estate',
  'master_main_emerald_watermill',
  'master_main_fantasy_funaya',
  'master_main_silk_palace',
  'master_main_lantern_palace',
  'master_main_forge_palace',
  'master_main_tofu_palace',
  'master_main_temple_romon',
  'master_main_temple_bell',
  'master_main_corner_yagura',
  'master_main_footbath_palace',
  'master_main_grand_gassho',
  'master_main_furin_palace',
  'master_main_book_palace',
  'master_main_soba_palace',
  'master_main_izakaya_palace',
  'master_main_dango_palace',
  'master_main_sukiya_palace',
  'master_main_pottery_palace',
  'master_main_gofuku_palace',
  'master_main_lattice_palace',
  'master_main_onsen_garden',
  'master_main_canal_palaces',
  'master_main_town_landmarks',
  'master_main_machiya_elegance','master_pagoda','master_kiyomizu','master_kinkaku','master_romon_tahoto','master_machiya','master_sakura_nature','master_kyoto_landscape','master_kyoto_west','master_kyoto_east','master_byodoin_north','master_aburaya','master_snow_architecture','master_snow_machiya','master_interiors','snow_village_master','kyoto_sakura_island','scenic-districts','archipelago-atmosphere','sky-simulation','sky-festival','sky-life','world','life-navigation','life','creatures'].map(name=>name+'.js'+version));

self.onmessage=({data})=>{
  const {job,evo,world}=data;
  const {World:W,Engine:E,Arch:A,Life,Creatures:Cr}=self.Hidamari;
  try {
    if(data.type==='fixtures') {
      const field=E.buildFixtureField(data.fixtures);
      self.postMessage({type:'fixtures',key:data.key,field},[field.index.buffer,field.atlas.buffer]);
      return;
    }
    const result=W.buildChunk(job,evo,world);
    A.Scene.mainDetailed=result.base;
    const graphs=(result.base||job.kind==='district')?Life.prepareNavigation():[];
    const scene={};
    let marine=null;
    if(result.base) {
      A.Scene.city={count:W.getUnlockedIslandsCount(evo.level),level:evo.level,bounds:W.getWorldBounds(evo)};
      marine=Cr.snapshotMarineRoutes();
      A.Scene.city=null;
    }
    for(const [name,value] of Object.entries(A.Scene)){
      if(value===null || name==='microBoxes' || name==='waterTiles' || name==='customMeshes')continue;
      if(Array.isArray(value) && !value.length)continue;
      scene[name]=value;
    }
    const fixtures=E.sceneFixtures(A.Scene.staticLights,A.Scene.microBoxes);
    scene.staticLights=fixtures;
    const transfer=new Set();
    if(result.grid)for(const grid of Object.values(result.grid))transfer.add(grid.buffer);
    for(const island of A.Scene.archipelagoIslands)for(const array of Object.values(island.navTerrain)){
      if(ArrayBuffer.isView(array))transfer.add(array.buffer);
    }
    const meshes=E.prepareChunk(A.Scene.microBoxes,A.Scene.waterTiles,
      result.base?{minX:-22000,maxX:22000,minZ:-22000,maxZ:22000}:null,result.base,A.Scene.skyWaterfalls,A.Scene.customMeshes);
    for(const graph of graphs)if(graph.main){graph.mask=graph.mask.slice();graph.cost=graph.cost.slice();}
    for(const graph of graphs)for(const value of Object.values(graph)){
      if(ArrayBuffer.isView(value) && value!==E.walkYMap)transfer.add(value.buffer);
    }
    // The main navigation heights share the worker's live grid; transfer the copy.
    for(const graph of graphs)if(graph.main)graph.heights=result.grid.walkYMap;
    for(const part of meshes){transfer.add(part.vertices.buffer);transfer.add(part.indices.buffer);}
    self.postMessage({job,scene,meshes,grid:result.grid,nav:result.nav,graphs,marine,colliders:E.buildingColliders},[...transfer]);
  } catch(error) {
    self.postMessage({job,error:String(error.stack||error)});
  }
};
