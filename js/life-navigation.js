(() => {
  'use strict';

  const H = window.Hidamari;
  const E = H.Engine, A = H.Arch;
  const { clamp, lerp } = H.Math;
  const grids = new Map();
  const links = new Map();
  // A single reusable search arena, shared by the queued route requests.
  const size = E.SX * E.SZ;
  const distance = new Float32Array(size), priority = new Float32Array(size);
  const parent = new Int32Array(size), stamp = new Uint32Array(size);
  const heapIndex = new Int32Array(size), heap = new Int32Array(size);
  let generation = 0, length = 0;

  function push(node) {
    let index = heapIndex[node];
    if (index < 0) index = length++;
    while (index > 0) {
      const p = (index - 1) >> 1;
      if (priority[heap[p]] <= priority[node]) break;
      heapIndex[heap[p]] = index;
      heap[index] = heap[p];
      index = p;
    }
    heap[index] = node;
    heapIndex[node] = index;
  }

  function pop() {
    const result = heap[0], node = heap[--length];
    heapIndex[result] = -1;
    if (length === 0) return result;
    let i = 0;
    while (i * 2 + 1 < length) {
      let c = i * 2 + 1;
      if (c + 1 < length && priority[heap[c + 1]] < priority[heap[c]]) c++;
      if (priority[node] <= priority[heap[c]]) break;
      heap[i] = heap[c];
      heapIndex[heap[i]] = i;
      i = c;
    }
    heap[i] = node;
    heapIndex[node] = i;
    return result;
  }

  function makeGrid(id, label, x, z, width, depth, cell, heights, mask, cost, main = false) {
    const g = { id,label,x,z,width,depth,cell,heights,mask,cost,main,special:new Map(),camp:null };
    const n = width * depth;
    g.edges = new Uint8Array(n);
    g.components = new Uint16Array(n);
    gridCoordinates(g);
    for (let i=0;i<n;i++) {
      if (!mask[i]) continue;
      const gx=i%width,gz=(i/width)|0;
      for (let dir=0;dir<4;dir++) {
        if ((dir===0&&gx===0)||(dir===1&&gx===width-1)||(dir===2&&gz===0)||(dir===3&&gz===depth-1)) continue;
        const j=i+g.offsets[dir];
        if (!mask[j]) continue;
        if (main) {
          if (!E.canStepBetween(gx+0.5,gz+0.5,j%width+0.5,((j/width)|0)+0.5)) continue;
        } else if (Math.abs(heights[i]-heights[j])>0.80) continue;
        g.edges[i]|=1<<dir;
      }
    }
    return g;
  }

  function gridCoordinates(g) {
    const {x,z,width,depth,cell,heights}=g;
    g.at = (i) => [x + (i % width + 0.5) * cell, heights[i], z + (Math.floor(i / width) + 0.5) * cell];
    g.index = (px,pz) => {
      const gx = Math.floor((px-x)/cell), gz = Math.floor((pz-z)/cell);
      return gx>=0 && gz>=0 && gx<width && gz<depth ? gz*width+gx : -1;
    };
    g.offsets = [-1,1,-width,width];
    return g;
  }

  function prepareGrids() {
    return [...grids.values()].map(({at,index,island,terrain,...data})=>data);
  }

  function nearest(g,x,z,y=null,radius=6,component=0,maxDy=2) {
    const gx=Math.floor((x-g.x)/g.cell),gz=Math.floor((z-g.z)/g.cell);
    const r=Math.ceil(radius/g.cell);
    let best=-1,score=Infinity;
    for (let j=Math.max(0,gz-r);j<=Math.min(g.depth-1,gz+r);j++) {
      for (let i=Math.max(0,gx-r);i<=Math.min(g.width-1,gx+r);i++) {
        const k=j*g.width+i;
        if (!g.mask[k] || (component&&g.components[k]!==component)) continue;
        const dy=y===null?0:Math.abs(g.heights[k]-y);
        if (dy>maxDy) continue;
        const d=(g.x+(i+0.5)*g.cell-x)**2+(g.z+(j+0.5)*g.cell-z)**2;
        if (d<=radius*radius && d+dy*dy*1.8<score) {best=k;score=d+dy*dy*1.8;}
      }
    }
    return best;
  }

  function addSpecial(g,points,radius=4.5) {
    const a=points[0],b=points[points.length-1];
    const p=nearest(g,a[0],a[2],a[1],radius,0,1.25), q=nearest(g,b[0],b[2],b[1],radius,0,1.25);
    if (p<0 || q<0 || p===q) return;
    // Reversal preserves the deck descriptor attached to each outgoing span.
    const reversed=points.map((_,i)=>{
      const index=points.length-1-i, point=points[index];
      return [point[0],point[1],point[2],index>0?points[index-1][3]:undefined];
    });
    const add=(from,to,pts) => {
      const route=[g.at(from),...pts,g.at(to)];
      let weight=0;
      for(let i=1;i<route.length;i++) weight+=Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1],route[i][2]-route[i-1][2]);
      if (!g.special.has(from)) g.special.set(from,[]);
      g.special.get(from).push({to,route,weight});
    };
    add(p,q,points);
    add(q,p,reversed);
  }

  function components(g) {
    let group=0,largest=0,max=0;
    const queue=new Int32Array(g.mask.length);
    for (let k=0;k<g.mask.length;k++) {
      if (!g.mask[k]||g.components[k]) continue;
      let end=1;
      g.components[k]=++group;
      queue[0]=k;
      for(let i=0;i<end;i++) {
        const v=queue[i], flags=g.edges[v];
        for(let d=0;d<4;d++) {
          if (!(flags&(1<<d))) continue;
          const u=v+g.offsets[d];
          if (!g.components[u]) {g.components[u]=group;queue[end++]=u;}
        }
        for(const {to} of g.special.get(v)||[]) {
          if(!g.components[to]) {g.components[to]=group;queue[end++]=to;}
        }
      }
      if(end>max) {max=end;largest=group;}
    }
    g.primary=largest;
  }

  function pointRoute(g,start,goal) {
    if (start<0||goal<0||g.components[start]!==g.components[goal]) return null;
    if (start===goal) return [g.at(goal)];
    const goalX=goal%g.width, goalZ=(goal/g.width)|0;
    const heuristic=(p)=>Math.hypot(p%g.width-goalX,((p/g.width)|0)-goalZ)*g.cell;
    const seq=++generation;
    length=0;
    stamp[start]=seq; parent[start]=-1;
    distance[start]=0; priority[start]=heuristic(start); heapIndex[start]=-1;
    push(start);
    function visit(from,to,weight) {
      const value=distance[from]+weight;
      if(stamp[to]===seq && distance[to]<=value) return;
      if(stamp[to]!==seq) heapIndex[to]=-1;
      stamp[to]=seq; distance[to]=value; parent[to]=from;
      priority[to]=value+heuristic(to);
      push(to);
    }
    while(length) {
      const p=pop();
      if(p===goal) break;
      const mask=g.edges[p];
      for(let d=0;d<4;d++) if(mask&(1<<d)) {
        const n=p+g.offsets[d];
        visit(p,n,g.cell*(g.cost[n]||1));
      }
      for(const edge of g.special.get(p)||[]) visit(p,edge.to,edge.weight);
    }
    if(stamp[goal]!==seq) return null;
    const nodes=[];
    for(let n=goal;n>=0;n=parent[n]) nodes.push(n);
    nodes.reverse();
    const result=[g.at(start)];
    let lastDirection=0;
    for(let i=1;i<nodes.length;i++) {
      const a=nodes[i-1],b=nodes[i], delta=b-a;
      const extra=g.special.get(a)?.find(edge=>edge.to===b);
      if(extra) {
        // A short special edge can be less expensive than a grass detour.
        if(result[result.length-1][0]!==extra.route[0][0]||result[result.length-1][2]!==extra.route[0][2]) result.push(extra.route[0]);
        result.push(...extra.route.slice(1));
        lastDirection=0;
        continue;
      }
      if(lastDirection===delta && !g.main && Math.abs(g.heights[b]-g.heights[a])<0.04) result.pop();
      result.push(g.at(b));
      lastDirection=delta;
    }
    return result;
  }

  function init(mainMask,mainCost,prepared=null) {
    grids.clear(); links.clear();
    if(A.Scene.mainDetailed) {
      const ready=prepared?.get(0);
      const town=ready?gridCoordinates({...ready}):makeGrid(0,'ひだまり本島',0,0,E.SX,E.SZ,1,E.walkYMap,mainMask,mainCost,true);
      if(!ready)components(town);
      grids.set(0,town);
    }
    for(const isl of A.Scene.archipelagoIslands) {
      const t=isl.navTerrain;
      if(!t)continue;
      const ready=prepared?.get(isl.id);
      if(ready){
        grids.set(isl.id,gridCoordinates({...ready,island:isl,terrain:t}));
        continue;
      }
      const mask=Uint8Array.from(t.surface,(s,i)=>s!==0&&s!==4&&s!==5&&t.occupied[i]<2?1:0);
      const cost=Float32Array.from(t.surface,s=>s===3?1:1.45);
      // Lanterns and other small solid props are reserved as well as the plots.
      for(const box of E.buildingColliders) {
        if(box.maxX<t.x || box.minX>=t.x+t.width*t.cell || box.maxZ<t.z || box.minZ>=t.z+t.depth*t.cell) continue;
        const x0=Math.max(0,Math.floor((box.minX-t.x)/t.cell)),x1=Math.min(t.width-1,Math.floor((box.maxX-t.x)/t.cell));
        const z0=Math.max(0,Math.floor((box.minZ-t.z)/t.cell)),z1=Math.min(t.depth-1,Math.floor((box.maxZ-t.z)/t.cell));
        for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++) {
          const px=t.x+(x+0.5)*t.cell,pz=t.z+(z+0.5)*t.cell;
          if(px>=box.minX-0.15&&px<=box.maxX+0.15&&pz>=box.minZ-0.15&&pz<=box.maxZ+0.15) mask[z*t.width+x]=0;
        }
      }
      const heights=isl.walkDecks?.length?t.heights.slice():t.heights;
      if(isl.walkDecks?.length||isl.scenicStairs?.length) {
        const contains=(rect,x,z)=>Math.abs(rect.x-x)<=rect.rx&&Math.abs(rect.z-z)<=rect.rz;
        for(let k=0;k<mask.length;k++) {
          const x=t.x+(k%t.width+0.5)*t.cell,z=t.z+(Math.floor(k/t.width)+0.5)*t.cell;
          const d=isl.walkDecks.find(rect=>contains(rect,x,z));
          if(d && t.occupied[k]<2) {
            heights[k]=d.y+0.035;
            mask[k]=isl.walkDeckBlocks.some(rect=>contains(rect,x,z))?0:1;
            cost[k]=1;
          }
          if(isl.scenicStairs.some(rect=>contains(rect,x,z)))mask[k]=0;
        }
      }
      const g=makeGrid(isl.id,isl.name,t.x,t.z,t.width,t.depth,t.cell,heights,mask,cost);
      g.island=isl;g.terrain=t;
      for(const p of isl.stairs) addSpecial(g,p,4.4);
      for(const p of isl.paths) {
        const start=p.findIndex(a=>a[3]);
        if(start>=0) {
          let end=start+1;
          while(end<p.length-1 && p[end][3]) end++;
          addSpecial(g,p.slice(start,end+1),4.4);
        } else if(isl.themeId==='funaya_port' && p.length===3 && p[0][0]===isl.wx) {
          // The quay is walkable above the inlet, but the water cells below it stay closed.
          const first=nearest(g,p[0][0],p[0][2],p[0][1],3);
          if(first>=0) g.pier={node:first,points:[g.at(first),...p]};
        }
      }
      components(g);grids.set(g.id,g);
    }
    const sky=A.Scene.capitalSky;
    if(sky) {
      const ready=prepared?.get(-1);
      if(ready)grids.set(-1,gridCoordinates({...ready}));
      else {
      const w=24,d=19,x=sky.x-w/2,z=sky.z-d/2;
      const mask=Uint8Array.from({length:w*d},(_,i)=>{
        const px=i%w+0.5-w/2,pz=Math.floor(i/w)+0.5-d/2;
        return Math.hypot(px/13.4,pz/10.0)<0.83 && !(Math.abs(px)<6.3&&pz>-7.4&&pz<3.5) ? 1 : 0;
      });
      const g=makeGrid(-1,'天空浮島',x,z,w,d,1,new Float32Array(w*d).fill(sky.y+0.04),mask,new Uint8Array(w*d).fill(1));
      components(g);grids.set(-1,g);
      }
    }
    for (const seam of A.Scene.districtLinks) {
      const a=grids.get(seam.fromId), b=grids.get(seam.toId);
      if (!a || !b) continue;
      const first=seam.pts[0], last=seam.pts.at(-1);
      const entry=nearest(a,first[0],first[2],first[1],3.2,a.primary,0.46);
      const arrival=nearest(b,last[0],last[2],last[1],3.2,b.primary,0.46);
      if (entry<0 || arrival<0) continue;
      const points=[a.at(entry),...seam.pts,b.at(arrival)];
      const reverse=points.map((_,i)=>{
        const k=points.length-1-i,p=points[k];
        return [p[0],p[1],p[2],k>0?points[k-1][3]:undefined];
      });
      const add=(from,to,entry,arrival,points)=>{
        if (!links.has(from.id)) links.set(from.id,[]);
        links.get(from.id).push({from:from.id,to:to.id,entry,arrival,points,kind:seam.kind});
      };
      add(a,b,entry,arrival,points);
      add(b,a,arrival,entry,reverse);
    }
  }

  function crossings(from,to) {
    if(from===to)return [];
    const visited=new Set([from]), queue=[{id:from,chain:[]}];
    for(let i=0;i<queue.length;i++) {
      for(const edge of links.get(queue[i].id)||[]) {
        if(visited.has(edge.to))continue;
        const chain=[...queue[i].chain,edge];
        if(edge.to===to)return chain;
        visited.add(edge.to);queue.push({id:edge.to,chain});
      }
    }
    return null;
  }

  function gridFor(x,y,z) {
    if(y>53 && x>=84 && x<130 && z>=24 && z<65 && grids.has(-1)) return grids.get(-1);
    for(const g of grids.values()) if(g.island && g.index(x,z)>=0) return g;
    return grids.get(0);
  }

  H.LifeNavigation={init,prepareGrids,grids,links,nearest,pointRoute,crossings,gridFor};
})();
