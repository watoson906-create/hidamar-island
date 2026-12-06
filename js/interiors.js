/* Enterable, cutaway Japanese rooms. Static joinery and furnishings share a mesh.
   Only people, window paper, fire, steam and moving tools are updated each frame. */
(() => {
  'use strict';

  const H = window.Hidamari;
  const { hexToRgb, clamp, seededRng } = H.Math;
  const E = H.Engine;
  const PI = Math.PI;
  const colors = new Map();
  const rgb = hex => {
    if (!colors.has(hex)) colors.set(hex, hexToRgb(hex));
    return colors.get(hex);
  };

  const WOOD = ['#9a6138', '#a46c40', '#b47a48', '#ac7042', '#99603a'];
  const CYPRESS = ['#c99962', '#d3a46d', '#dbae79', '#c99a65'];
  const STONE = ['#999086', '#a49c90', '#8f8b82', '#aaa295', '#948c81'];
  const STRAW = ['#b7ad72', '#bdb477', '#c3ba7c', '#b5ab71'];
  const GLAZE = ['#718b81', '#496789', '#dfcbae', '#ae6d52', '#b1b5a3'];
  const DARK = '#492b21', IRON = '#333238', RED = '#9b4036', GOLD = '#e5ae51';
  const TAU = PI * 2;
  const state = { active:false, transitioning:false, building:null, lights:[], floorIdx:0, floors:[], title:'',
    bounds:{w:7,h:5,d:6}, exitDoorBox:null, room:null, view:null };

  function tinted(list, i) {
    return list[((i % list.length) + list.length) % list.length];
  }

  function cameraView(aspect) {
    const { w, d, h } = state.bounds;
    const isTall = h > 8.5;
    const yaw=0.72,pitch=isTall?0.42:0.54,target=[0,isTall?h*0.44:h*0.26,0];
    const vertical=cameraFov(aspect);
    const tanY=Math.tan(vertical/2),tanX=tanY*aspect;
    const corners=[];
    for (const x of [-w-0.27,w+0.27]) for (const z of [-d-0.49,d+0.51]) {
      corners.push([x,-0.59,z],[x,0.18,z]);
      if (x<0 || z<0) corners.push([x,h+0.29,z]);
    }
    let distance=0;
    for (const [x,y,z] of corners) {
      const side=x*Math.cos(yaw)-z*Math.sin(yaw);
      const forward=x*Math.sin(yaw)+z*Math.cos(yaw);
      const up=(y-target[1])*Math.cos(pitch)-forward*Math.sin(pitch);
      const depth=(y-target[1])*Math.sin(pitch)+forward*Math.cos(pitch);
      let verticalLimit=up>0?0.89:0.86;
      // The two near wall ends and the small entry step do not share a top-front corner.
      if (y>h && (x>0 || z>0)) verticalLimit=0.95;
      distance=Math.max(distance,depth+Math.max(Math.abs(side)/(tanX*0.90),Math.abs(up)/(tanY*verticalLimit)));
    }
    return { yaw, pitch, target, distance };
  }

  function cameraFov(aspect) {
    return Math.min(1.17,2*Math.atan(0.70/aspect));
  }

  function createRoom(style, building) {
    const room={...style, boxes:[], north:[], west:[], windows:[], fires:[], steam:[],
      people:[], cats:[], tools:[], water:[], lights:[], detail:seededRng((building.seed||3649)>>>0)};
    room.box=(x,y,z,sx,sy,sz,hex,options={})=>{
      const { yaw=0,pitch=0,roll=0,emit=0,ao=0.96,layer='boxes' }=options;
      room[layer].push({cx:x,cy:y,cz:z,sx,sy,sz,col:rgb(hex),yaw,pitch,roll,emit,ao});
    };
    return room;
  }

  function planks(r,x,z,w,d,y,palette=WOOD) {
    const rows=Math.ceil(d/0.34), step=d/rows;
    for (let row=0;row<rows;row++) {
      const ends=row%3===0?[0,0.31,0.69,1]:row%3===1?[0,0.22,0.53,0.87,1]:[0,0.42,0.77,1];
      for (let j=1;j<ends.length;j++) {
        const a=ends[j-1],b=ends[j],px=x+(a+b-1)*w/2,pz=z+(row+0.5)*step-d/2;
        r.box(px,y-0.075,pz,(b-a)*w-0.018,0.15,step-0.018,tinted(palette,row*7+j));
        if (row%4===0 && j>1) r.box(px-(b-a)*w/2+0.09,y+0.008,pz,0.035,0.015,0.04,'#644332');
      }
    }
  }

  function flags(r,x,z,w,d,y) {
    const rows=Math.ceil(d/0.72), cols=Math.ceil(w/0.92), dz=d/rows, dx=w/cols;
    for (let i=0;i<rows;i++) for (let j=0;j<cols;j++) {
      const px=x-w/2+(j+0.5)*dx,pz=z-d/2+(i+0.5)*dz;
      const dy=(r.detail()-0.5)*0.025;
      r.box(px,y-0.10+dy,pz,dx-0.022,0.20,dz-0.023,tinted(STONE,i*2+j*3));
      if ((i*3+j)%9===0) r.box(px+dx*0.27,y+0.015+dy,pz-0.17,0.14,0.012,0.03,'#79766a');
    }
  }

  function tatami(r,x,z,w,d,y,cols,rows,formal=false) {
    const dx=w/cols,dz=d/rows;
    for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) {
      const px=x-w/2+(i+0.5)*dx,pz=z-d/2+(j+0.5)*dz;
      r.box(px,y-0.075,pz,dx-0.022,0.15,dz-0.022,formal?'#563330':'#626740');
      const lines=12,step=(dx-0.15)/lines;
      for (let k=0;k<lines;k++) {
        r.box(px-dx/2+0.075+(k+0.5)*step,y+0.016,pz,step-0.0012,0.042,dz-0.049,
          tinted(STRAW,k+((i+j)%3)),{ao:0.99});
      }
      if (formal) for (const side of [-1,1]) for (let k=0;k<8;k++) {
        r.box(px+side*(dx/2-0.047),y+0.009,pz+(k+0.5-4)*dz/8,0.033,0.018,0.064,'#c17851');
      }
    }
  }

  function panel(r,x,y,z,w,h,yaw,layer='boxes',light=true) {
    const c=Math.cos(yaw),s=Math.sin(yaw),trim=r.frame;
    const place=(u,v,n,a,b,d,col)=>r.box(x+u*c+n*s,y+v,z-u*s+n*c,a,b,d,col,{yaw,layer});
    place(0,0,0,w,h,0.10,trim);
    place(0,0,0.069,w-0.16,h-0.16,0.045,'#e6d7bd');
    if (light) {
      const lamp={x:x+0.41*s,y,z:z+0.41*c,rad:4.25,r:0.86,g:0.94,b:1,int:0.25};
      r.lights.push(lamp);
      r.windows.push({x:x+0.108*s,y,z:z+0.108*c,sx:w-0.18,sy:h-0.18,yaw,layer,lamp});
    }
    const cols=Math.max(3,Math.round(w/0.46)),rows=Math.max(3,Math.round(h/0.48));
    for(let i=0;i<=cols;i++) place((i/cols-0.5)*(w-0.11),0,0.156,0.061,h,0.076,'#97643e');
    for(let j=0;j<=rows;j++) place(0,(j/rows-0.5)*(h-0.11),0.173,w,0.055,0.071,'#b07c4d');
    place(0,-h/2-0.09,0.13,w+0.20,0.14,0.28,r.wood);
    if (!light && layer==='boxes') {
      place(0,0,-0.072,w-0.16,h-0.16,0.045,'#dfc9a5');
      for(let i=0;i<=cols;i++) place((i/cols-0.5)*(w-0.11),0,-0.112,0.061,h,0.061,'#97643e');
      for(let j=0;j<=rows;j++) place(0,(j/rows-0.5)*(h-0.11),-0.132,w,0.053,0.053,'#b07c4d');
    }
  }

  function shell(r,building) {
    const {w,d,h,frame,wood}=r;
    r.box(0,-0.69,0,260,0.18,260,'#d9be96',{ao:1});
    r.box(0,-0.344,0,w*2+0.38,0.51,d*2+0.39,'#64432f');
    r.box(0,-0.12,0,w*2+0.3,0.10,d*2+0.31,'#c18b54');

    // Two open edges form the cutaway. The opposite pair can be hidden separately when orbiting.
    for (const layer of ['north','west']) {
      const north=layer==='north', span=north?w:d;
      const put=(u,y,v,a,b,c,col,opts={})=>{
        if (north) r.box(u,y,-d+v,a,b,c,col,{layer,...opts});
        else r.box(-w+v,y,u,c,b,a,col,{layer,...opts});
      };
      put(0,h/2,0,span*2-(north?0:0.22),h,0.24,r.plaster);
      for (let i=0;i<5;i++) {
        const u=(i-2)*(span-0.1)/2;
        put(u,h/2+0.015,0.142,0.24,h+0.03,0.34,frame);
        put(u+0.024,h/2,0.326,0.074,h-0.15,0.027,wood);
        put(u,0.24,0.20,0.29,0.29,0.30,frame);
      }
      for (const y of [0.48,h*0.71,h-0.23]) put(0,y,0.16,span*2+0.12,0.21,0.35,frame);
      for (let i=0;i<Math.ceil(span*3);i++) {
        const x=-span+0.23+i*0.65;
        if (x>span-0.24) break;
        put(x,0.59,0.156,0.62,0.97,0.16,tinted(WOOD,i));
      }
      put(0,h+0.015,0.0,span*2+0.44,0.23,0.55,frame);
      for(let j=-2;j<=2;j++) {
        const u=j*(span-0.1)/2;
        put(u,h-0.38,0.29,0.34,0.30,0.48,frame);
        put(u,h-0.48,0.48,0.21,0.13,0.23,wood);
        if (r.frame==='#944634'||r.frame==='#9b4834')
          put(u,h*0.72-0.18,0.34,0.105,0.105,0.08,'#c9914c');
      }
      if (r.roof) for (let i=0;i<Math.ceil(span*4);i++) {
        const u=-span+0.23+i*0.49;
        if (u>span-0.17) break;
        put(u,h+0.20,-0.16,0.47,0.12,0.64,r.roof);
        put(u,h+0.085,-0.43,0.21,0.12,0.27,r.roof);
      }
    }
    // A small entry gantry leaves the whole side open to the eye.
    const exitX=w-1.25;
    r.box(exitX,-0.019,d+0.19,2.12,0.13,0.63,wood);
    for(const s of [-1,1]) r.box(exitX+s*1.00,0.21,d-0.10,0.16,0.35,0.20,frame);
    for(let i=0;i<5;i++) r.box(exitX-0.78+i*0.39,0.31,d-0.18,0.355,0.077,0.055,building.norenHex||'#525876');
    state.exitDoorBox={min:[exitX-1.12,-0.10,d-0.48],max:[exitX+1.12,0.73,d+0.50]};
  }

  function light(r,x,y,z,rad,power,color=[1,0.64,0.36]) {
    const [red,green,blue]=color;
    const item={x,y,z,rad,int:power,r:red,g:green,b:blue};
    r.lights.push(item);
    return item;
  }

  function lantern(r,x,y,z,s=1,kind='andon',layer='boxes') {
    const o={layer}, b=(dy,w,h,d,col,emit=0)=>r.box(x,y+s*dy,z,s*w,s*h,s*d,col,{...o,emit});
    if (kind==='red') {
      b(0,0.52,0.69,0.49,'#df6343',0.60);
      b(0,0.405,0.78,0.53,'#e57945',0.45);
      for(let j=-3;j<=3;j++) b(j*0.093,0.531,0.023,0.535,'#ba442a');
      for (const sgn of [-1,1]) b(sgn*0.406,0.33,0.105,0.34,DARK);
      b(0.63,0.042,0.39,0.044,IRON);
      r.box(x,y,z+0.282*s,0.18*s,0.34*s,0.027,'#fbd699',o);
      r.box(x,y,z+0.312*s,0.088*s,0.091*s,0.020,'#a44d33',o);
    } else {
      b(0,0.51,0.62,0.51,'#ffe3a0',0.66);
      for (const sgn of [-1,1]) b(sgn*0.35,0.64,0.082,0.64,kind==='hanging'?IRON:r.frame);
      for(const a of [-1,1])for(const c of [-1,1]) {
        r.box(x+a*s*0.273,y-s*(kind==='hanging'?0:0.16),z+c*s*0.275,0.056*s,
          (kind==='hanging'?0.70:1.02)*s,0.057*s,r.wood,o);
      }
      if(kind==='hanging') b(0.56,0.048,0.33,0.05,IRON);
    }
    const source=light(r,x,y,z,3.9*s,kind==='red'?0.58:0.83);
    source.base=source.int;
  }

  function stool(r,x,z,y,h=0.67) {
    for(const a of [-1,1])for(const b of [-1,1])
      r.box(x+a*0.21,y+h*0.42,z+b*0.21,0.095,h*0.84,0.098,DARK);
    r.box(x,y+h*0.39,z,0.43,0.08,0.43,'#825032');
    octagon(r,x,y+h-0.06,z,0.36,0.12,'#b87e4e');
    return y+h+0.01;
  }

  function cushion(r,x,z,y,col=RED) {
    r.box(x,y+0.052,z,0.89,0.104,0.78,'#714036');
    r.box(x,y+0.121,z,0.85,0.076,0.745,col);
    r.box(x,y+0.166,z,0.84,0.016,0.043,'#cc9271');
    for(const a of [-1,1])for(const b of [-1,1])
      r.box(x+a*0.407,y+0.067,z+b*0.354,0.062,0.052,0.062,'#cc9753');
    return y+0.17;
  }

  function table(r,x,z,y,w,d,h=0.58,finish='wood') {
    const col=finish==='lacquer'?'#302328':r.wood;
    for(const a of [-1,1])for(const b of [-1,1])
      r.box(x+a*(w/2-0.17),y+h*0.41,z+b*(d/2-0.15),0.16,h*0.83,0.17,col);
    r.box(x,y+h-0.14,z,w-0.12,0.21,d-0.12,col);
    for(let i=0;i<4;i++) r.box(x,y+h-0.02,z+(i-1.5)*d/4,w,0.13,d/4-0.012,
      finish==='lacquer'?tinted(['#3e2e30','#47343a'],i):tinted(WOOD,i+1));
    if(finish==='lacquer') {
      r.box(x,y+h+0.054,z+d/2-0.08,w-0.12,0.019,0.032,'#ae633d');
      r.box(x,y+h+0.054,z-d/2+0.08,w-0.12,0.019,0.032,'#ae633d');
    }
    return y+h+0.046;
  }

  function cabinet(r,x,z,y,w,d,h,front='wood') {
    r.box(x,y+h/2,z,w-0.04,h,d,r.frame);
    r.box(x,y+h+0.058,z,w+0.07,0.116,d+0.092,r.wood);
    for(let i=0;i<Math.ceil(w/0.37);i++) {
      const count=Math.ceil(w/0.37),a=w/count;
      r.box(x+(i+0.5-count/2)*a,y+h/2,z+d/2+0.042,a-0.018,h-0.10,0.072,
        front==='wood'?tinted(WOOD,i):front);
    }
    return y+h+0.118;
  }

  function octagon(r,x,y,z,rad,h,col,opt={}) {
    const a=rad*0.438;
    r.box(x,y,z,2*rad,h,2*a,col,opt);
    for(const side of [-1,1]) r.box(x,y+0.001,z+side*(a+rad)/2,1.45*rad,h-0.004,rad-a-0.002,col,opt);
  }

  function crock(r,x,y,z,s,col,kind='bowl') {
    const glaze=kind==='bucket'?'#b8804c':col;
    const h=kind==='jar'?0.72:kind==='bottle'?0.56:kind==='bucket'?0.44:0.20;
    const a=(kind==='jar'?0.35:kind==='bottle'?0.17:kind==='bucket'?0.28:0.22)*s;
    octagon(r,x,y+s*h*0.23,z,a*0.79,s*h*0.45,glaze);
    octagon(r,x,y+s*h*0.52,z,a,s*h*0.38,glaze);
    const lip=a*(kind==='bottle'?0.52:kind==='jar'?0.71:1.07);
    octagon(r,x,y+s*h*0.84,z,lip,s*h*0.25,glaze);
    r.box(x,y+s*h*0.978,z,lip*1.36,s*0.010,lip*1.30,kind==='bucket'?'#694b35':'#565143');
    if(kind==='bucket') for(const v of [0.16,0.32]) octagon(r,x,y+v*s,z,a*1.022,0.036*s,'#7c7770');
    return y+s*h;
  }

  function teaSet(r,x,y,z) {
    r.box(x,y+0.036,z,0.74,0.07,0.48,'#723b32');
    const top=y+0.072;
    crock(r,x-0.16,top,z,0.72,'#718361');
    r.box(x-0.16,top+0.153,z,0.186,0.014,0.16,'#777d34');
    crock(r,x+0.14,top,z-0.075,0.49,'#eee0c6');
    r.box(x+0.12,top+0.042,z+0.15,0.20,0.06,0.10,'#e0a490');
  }

  function shelf(r,x,z,y,w,rows,stock='pottery') {
    const step=0.66, depth=0.61;
    for(const a of [-1,1]) r.box(x+a*w*0.49,y+(rows*step+0.18)/2,z,0.11,rows*step+0.31,depth+0.035,r.frame);
    r.box(x,y+rows*step/2,z-0.32,w,rows*step,0.08,'#725039');
    for(let row=0;row<=rows;row++) {
      const level=y+row*step;
      r.box(x,level,z,w+0.06,0.105,depth,r.wood);
      for(let j=0;j<Math.floor(w/0.53);j++) {
        const px=x-w/2+0.31+j*0.53;
        const shade=tinted(GLAZE,row+j);
        if (stock==='textile' || (stock==='mixed' && row===2)) {
          const col=tinted(['#355575','#526d8c','#c8ad7b','#814653','#737a55'],j+row);
          for(let k=0;k<2+(j%2);k++) {
            r.box(px,level+0.106+k*0.119,z,0.40,0.103,0.52,col);
            r.box(px+0.11,level+0.109+k*0.119,z+0.017,0.041,0.108,0.53,'#d6c4a1');
          }
        } else if (stock==='sake') {
          crock(r,px,level+0.053,z,0.87,shade,row%2?'bowl':'bottle');
        } else {
          const shape=row===rows||j%4===0?'jar':'bowl';
          crock(r,px,level+0.053,z,shape==='jar'?0.68:0.77,shade,shape);
          if(shape==='bowl'&&j%3===1) for(let k=0;k<2;k++)
            octagon(r,px,level+0.061+k*0.054,z,0.184,0.036,shade);
        }
      }
    }
  }

  function sakura(r,x,y,z) {
    const top=crock(r,x,y,z,0.87,'#728b84','jar');
    for(let i=0;i<5;i++) {
      const u=i-2;
      r.box(x+u*0.077,top+0.31,z,0.044,0.70,0.045,'#664836',{roll:-u*0.26});
      const px=x+u*0.25,py=top+0.57+(i%3)*0.135,pz=z+(i%2-0.5)*0.13;
      for(const [a,b] of [[0,0],[-1,0],[0,1],[1,0],[0,-1]]) {
        r.box(px+a*0.089,py+b*0.078,pz,0.102,0.094,0.102,tinted(['#e9969d','#f8b5b0','#f7cac0'],i+a+b));
      }
    }
  }

  const GLYPHS = {
    茶:['01010','11111','00100','01010','10101','01110','00100','10101'],
    和:['01100','01011','11101','01011','11111','01011','10011'],
    菓:['01010','11111','01110','01010','01110','00100','11111','01010','10001'],
    酒:['10000','00111','10101','00111','10101','01111','10101','00111'],
    蕎:['01010','11111','00100','11111','01010','11011','10001','10101','10001'],
    麦:['00100','11111','01110','11111','00100','01110','01010','00100','11011'],
    炉:['10111','10100','11111','10101','10111','01100','10100'],
    湯:['10111','00101','10111','00111','10100','01111','10101','10010'],
    焼:['10101','10111','11010','10111','10101','11010','10011'],
    串:['00100','01110','01010','01110','00100','01110','01010','01110','00100'],
    松:['01001','01010','11101','01000','11110','01010','10011'],
    月:['01111','01001','01111','01001','01111','01001','10011'],
  };

  function lettering(r,text,x,y,z,s,ink,layer='boxes') {
    const stride=s*11;
    Array.from(text).forEach((char,index)=>{
      const lines=GLYPHS[char];
      if(!lines)return;
      const py=y+(text.length/2-index-0.5)*stride;
      lines.forEach((line,row)=>{
        for(let i=0;i<line.length;) {
          if(line[i]!=='1') {i++;continue;}
          let j=i+1;
          while(line[j]==='1')j++;
          r.box(x+(i+j-line.length)*s/2,py+(lines.length/2-row-0.5)*s,z,(j-i)*s*0.94,s*0.92,0.017,ink,{layer});
          i=j;
        }
      });
    });
  }

  function alcove(r,x,y,z,word='茶') {
    r.box(x,y+0.15,z,2.72,0.30,1.11,DARK);
    r.box(x,y+0.318,z,2.77,0.042,1.16,'#bd8a51');
    r.box(x,y+1.89,z-0.43,2.61,3.18,0.13,'#a7845c');
    for(const side of [-1,1]) r.box(x+side*1.32,y+1.92,z-0.42,0.17,3.22,0.24,r.frame);
    const px=x-0.42,pz=z-0.325;
    r.box(px,y+2.11,pz,0.93,2.04,0.038,'#777955');
    r.box(px,y+2.13,pz+0.036,0.71,1.65,0.028,'#f0d9a8');
    for (const side of [-1,1]) r.box(px,y+2.11+side*1.026,pz+0.038,1.06,0.071,0.066,'#643b28');
    lettering(r,word,px,y+2.18,pz+0.066,0.086,'#46352c');
    r.box(px-0.22,y+1.57,pz+0.067,0.09,0.08,0.021,'#b25339');
    sakura(r,x+0.63,y+0.344,z-0.04);
  }

  function person(r,x,y,z,yaw,role,shirt,state='sit',carry=null,style=3) {
    r.people.push({x,y,z,yaw,a:{id:701+r.people.length,role,shirt:rgb(shirt),obi:rgb('#e0baa0'),
      hair:rgb('#382824'),skin:rgb('#f1c5a5'),hat:null,hatStyle:0,charStyle:style,state,carry,
      gesture:state==='sit'&&carry?'eat':null,talkTime:0},scale:0.91+r.detail()*0.10});
  }

  function hearth(r,x,z,y,hook=true) {
    const a=1.15;
    r.box(x,y+0.085,z,2.34,0.17,2.34,'#6a564b');
    r.box(x,y+0.176,z,1.91,0.08,1.9,'#8b8075');
    for(const s of [-1,1]) {
      r.box(x,y+0.214,z+s*(a-0.12),2.32,0.20,0.24,r.frame);
      r.box(x+s*(a-0.12),y+0.215,z,0.24,0.20,1.83,r.frame);
    }
    for(let i=0;i<6;i++) {
      const ang=i*TAU/6;
      r.box(x+Math.sin(ang)*0.31,y+0.24,z+Math.cos(ang)*0.31,0.19,0.15,0.68,'#44322d',{yaw:ang});
    }
    fire(r,x,y+0.27,z,0.72);
    const base=y+0.81;
    octagon(r,x,base,z,0.37,0.40,IRON);
    octagon(r,x,base+0.21,z,0.313,0.072,'#444048');
    r.box(x,base+0.293,z,0.093,0.09,0.095,IRON);
    r.box(x+0.34,base+0.125,z,0.25,0.106,0.13,IRON,{roll:0.52});
    if(hook) {
      for(const side of [-1,1]) r.box(x+side*0.25,base+0.26,z,0.055,0.34,0.049,IRON,{roll:side*0.24});
      r.box(x,base+0.422,z,0.40,0.054,0.051,IRON);
      r.box(x,base+0.64,z,0.053,0.38,0.048,IRON);
      r.box(x+0.13,base+0.83,z,0.465,0.17,0.15,'#856044');
      r.box(x+0.30,(r.h+base+0.88)/2,z,0.096,r.h-base-0.88,0.103,'#92633e');
      r.box(x+0.30,r.h+0.005,z-(z+r.d)/2,0.23,0.23,z+r.d+0.25,r.frame);
    }
    r.steam.push({x:x+0.42,y:base+0.27,z,spread:0.22,count:5});
  }

  function fire(r,x,y,z,s) {
    const lamp=light(r,x,y+0.33,z,3.3+0.9*s,1.28,[1,0.40,0.135]);
    r.fires.push({x,y,z,s,lamp,phase:r.detail()*TAU});
  }

  function teaRoom(r,variant) {
    tatami(r,0,0,2*r.w-0.15,2*r.d-0.13,0.09,6,3);
    panel(r,3.65,2.57,-r.d+0.20,4,2.38,0,'north');
    panel(r,-r.w+0.22,2.75,0.85,4.4,2.33,PI/2,'west');
    alcove(r,-3.95,0.11,-r.d+0.85,variant==='dangoShop'?'和菓':'茶');
    shelf(r,0.04,-r.d+0.72,0.35,2.65,3,'pottery');
    cabinet(r,-3.09,-1.67,0.11,6.05,1.38,1.12);
    for(let i=0;i<6;i++) {
      const x=-5.49+i*0.94,y=1.40,z=-1.51;
      r.box(x,y,z,0.77,0.073,0.81,i%2?'#77523b':'#594038');
      for(let j=0;j<3;j++) {
        if (i<3) {
          r.box(x+(j-1)*0.21,y+0.059,z+0.04,0.036,0.029,0.69,'#c6955f');
          for(let k=0;k<3;k++) octagon(r,x+(j-1)*0.21,y+0.121,z+(k-1)*0.192,0.084,0.121,
            ['#e9a5ac','#f6e7cf','#a4b96a'][k]);
        } else {
          octagon(r,x+(j-1)*0.205,y+0.115,z-0.075+(j%2)*0.225,0.091,0.11,
            tinted(['#e4a68c','#e9cb70','#cc849b','#93a864'],i+j));
        }
      }
    }
    person(r,-2.88,0.12,-2.84,0,'baker','#566280','work','dango',24);
    hearth(r,-1.42,0.94,0.11);
    for(const [x,z,v] of [[3.94,-2.33,0],[3.63,2.47,1],[-4.37,3.19,2]]) {
      const top=table(r,x,z,0.11,2.05,1.20);
      teaSet(r,x-0.44,top,z);teaSet(r,x+0.43,top,z);
      const y1=cushion(r,x,z-1.09,0.11),y2=cushion(r,x,z+1.11,0.11);
      if (v!==2) person(r,x,y1,z-1.09,0,'resident',v?'#897c9e':'#718a74','sit','dango',v?1:2);
      if(v!==0) person(r,x,y2,z+1.11,PI,'resident','#b57279','sit',null,6);
    }
    const sideTop=table(r,1.76,-3.78,0.11,1.34,0.68,0.78);
    crock(r,1.45,sideTop,-3.83,1,'#765b45','jar');
    crock(r,2.02,sideTop,-3.83,0.89,'#86968a','bowl');
    lantern(r,4.22,3.91,-4.45,0.77,'hanging','north');
    lantern(r,-5.82,0.72,3.63,0.94);
  }

  function fusuma(r,x,z,y,w,panels) {
    const width=w/panels;
    for(let i=0;i<panels;i++) {
      const px=x+(i+0.5-panels/2)*width;
      r.box(px,y+1.49,z,width-0.028,2.98,0.138,r.frame);
      r.box(px,y+1.51,z+0.086,width-0.14,2.82,0.061,'#dfcaa2');
      r.box(px+(i%2?1:-1)*width*0.32,y+1.35,z+0.134,0.091,0.14,0.028,'#534637');
      for(let j=0;j<13;j++) {
        const u=j-6;
        const h=0.13+(Math.sin(j*0.49+i*1.33)*0.5+0.5)*0.45;
        r.box(px+u*(width-0.17)/13,y+0.25+h/2,z+0.131,(width-0.18)/13, h,0.020,'#b6aa8d');
      }
      r.box(px-0.18,y+0.65,z+0.155,0.068,0.76,0.023,'#675c43',{roll:-0.20});
      for(let j=0;j<5;j++) r.box(px-0.13+(j%2-0.42)*0.36,y+0.73+j*0.124,z+0.174,0.47-j*0.074,0.08,0.025,'#888969');
    }
  }

  function kominka(r,variant) {
    planks(r,0,0,2*r.w-0.1,2*r.d-0.10,0.055);
    tatami(r,-1.32,-0.28,10.4,9.66,0.18,5,3);
    panel(r,-r.w+0.22,2.72,-0.42,6.27,2.13,PI/2,'west');
    fusuma(r,1.15,-r.d+0.40,0.16,8.55,4);
    hearth(r,-0.48,-0.07,0.20);
    for(const [x,z,c] of [[-2.20,0.10,'#4b6280'],[-0.45,1.73,RED],[1.23,0.0,'#7d8f67'],[-0.41,-1.87,'#948199']])
      cushion(r,x,z,0.20,c);
    person(r,-0.40,0.37,-1.87,0,'elder','#7c797d','sit',null,4);
    r.cats.push({x:-0.40,y:0.375,z:1.76,yaw:0.68});

    // A real stair-step chest built from smaller drawers and forged handles.
    for(let i=0;i<5;i++) {
      const x=-5.66+i*0.66, h=0.46*(5-i),z=-4.46;
      r.box(x,h/2+0.20,z,0.642,h,0.92,tinted(WOOD,i));
      r.box(x,h+0.219,z,0.65,0.074,0.99,'#bf8954');
      for(let j=0;j<5-i;j++) {
        const y=0.43+j*0.46;
        r.box(x,y,z+0.49,0.545,0.375,0.071,'#ac764a');
        r.box(x,y-0.038,z+0.55,0.18,0.041,0.049,IRON);
        for(const side of [-1,1])r.box(x+side*0.084,y+0.009,z+0.537,0.048,0.085,0.033,IRON);
      }
    }
    shelf(r,-5.62,-2.63,0.33,2.08,2,variant==='thatchFarm'?'mixed':'pottery');
    const t=table(r,2.68,2.56,0.20,1.82,1.18,0.41);
    teaSet(r,2.61,t,2.56);
    crock(r,5.55,0.055,-3.24,1.35,'#805134','bucket');
    for(let i=0;i<4;i++) r.box(5.18,0.12+i*0.112,1.38,1.02,0.095,0.66,tinted(['#5a6481','#b7765e','#bdac88','#8d5862'],i));
    lantern(r,-5.54,0.80,3.74);
    lantern(r,4.78,0.67,3.70,0.93);
  }

  function bathRoom(r,variant) {
    const guestX=-3.08;
    tatami(r,guestX,0,7.65,2*r.d-0.14,0.13,4,4);
    flags(r,4.05,0,6.50,2*r.d-0.14,0.075);
    planks(r,0.865,0,0.33,2*r.d-0.14,0.16,CYPRESS);
    panel(r,-r.w+0.20,2.54,1.47,4.43,2.26,PI/2,'west');
    panel(r,-0.39,2.70,-r.d+0.18,2.55,2.26,0,'north');
    panel(r,1.10,1.71,-2.33,2.74,3.08,-PI/2,'boxes',false);
    panel(r,1.10,1.62,1.88,1.37,2.92,-PI/2,'boxes',false);
    r.box(1.10,3.44,-0.85,0.20,0.18,5.60,r.frame);
    alcove(r,-4.75,0.13,-r.d+0.9,'湯');

    const tubX=4.23,tubZ=-2.31,w=5.28,d=4.36;
    r.box(tubX,0.15,tubZ,w,0.20,d,'#9d774d');
    flags(r,tubX,tubZ,w-0.60,d-0.60,0.30);
    for(let i=0;i<11;i++) {
      const x=tubX+(i-5)*w/11;
      for(const sign of [-1,1]) r.box(x,0.664,tubZ+sign*d/2,w/11-0.015,1.10,0.32,tinted(CYPRESS,i));
    }
    for(let i=0;i<9;i++) {
      const z=tubZ+(i-4)*d/9;
      for(const sign of [-1,1]) r.box(tubX+sign*w/2,0.67,z,0.35,1.11,d/9-0.015,tinted(CYPRESS,i+1));
    }
    for(const side of [-1,1]) {
      r.box(tubX,1.221,tubZ+side*d/2,w+0.36,0.16,0.31,CYPRESS[2]);
      r.box(tubX+side*w/2,1.224,tubZ,0.39,0.16,d-0.33,CYPRESS[1]);
    }
    r.water.push({x:tubX,y:0.995,z:tubZ,w:w-0.255,d:d-0.26});
    for(const [dx,dz] of [[-1.27,-0.82],[0.37,0.66],[1.43,-0.75],[1.38,0.95]])
      r.steam.push({x:tubX+dx,y:1.06,z:tubZ+dz,spread:0.42,count:5});
    r.box(3.20,1.50,tubZ-d/2+0.23,0.28,0.29,0.68,'#72884c',{pitch:0.20});
    r.box(3.19,1.385,tubZ-d/2+0.66,0.076,0.39,0.072,'#8ac3ac',{emit:0.17});
    for(let j=0;j<17;j++) {
      const x=1.66+j*0.32,y=1.42+(j%4)*0.058,z=-r.d+0.48;
      r.box(x,y,z,0.234,2*y-0.05,0.20,tinted(['#8c9a52','#a4a75d','#7f9450'],j),{layer:'north'});
      for(const p of [0.65,1.40,2.16]) r.box(x,p,z,0.251,0.055,0.23,'#bbc073',{layer:'north'});
    }
    for(const y of [0.82,2.22])r.box(4.20,y,-r.d+0.58,5.36,0.091,0.095,'#72543b',{layer:'north'});
    for(const [x,z] of [[1.95,0.94],[5.70,0.91],[6.31,2.05]]) {
      crock(r,x,0.08,z,1.36,'#b38250','bucket');
      r.box(x+0.26,0.40,z,0.067,0.55,0.073,'#dbad73',{roll:0.24});
    }
    const top=table(r,-3.75,-0.73,0.15,2.08,1.33,0.58);
    teaSet(r,-4.15,top,-0.78);teaSet(r,-3.34,top,-0.71);
    const y=cushion(r,-3.74,0.46,0.15,'#6a7564');
    if(variant==='sento') person(r,-3.74,y,0.46,PI,'resident','#7c8c9c','sit',null,2);
    r.box(-3.80,0.226,3.41,2.49,0.15,3.38,'#f1e3cc');
    r.box(-3.80,0.355,3.70,2.38,0.19,2.50,'#f9e9ce');
    r.box(-3.80,0.459,3.88,1.83,0.043,1.85,'#c6ab7d');
    for(let i=0;i<7;i++) r.box(-3.80,0.493,3.11+i*0.255,1.78,0.020,0.041,'#d8c39b');
    for(const s of [-1,1]) r.box(-3.80+s*0.484,0.329,2.111,0.81,0.15,0.55,'#ddc9a7');
    const stepTop=table(r,3.70,2.33,0.087,1.85,0.65,0.53);
    for(let i=0;i<3;i++) {
      r.box(3.35,stepTop+0.055+i*0.125,2.33,0.64,0.103,0.41,i%2?'#aabbaf':'#e3d8bf');
      r.box(3.45,stepTop+0.055+i*0.125,2.554,0.44,0.072,0.026,'#b8a38b');
    }
    crock(r,4.18,stepTop,2.34,1,'#b5824f','bucket');
    lantern(r,-5.84,0.78,-1.84);lantern(r,5.79,0.73,3.11);lantern(r,2.20,3.60,-5.23,0.83,'hanging','north');
  }

  function barrel(r,x,y,z,s=1) {
    for(let i=0;i<3;i++) octagon(r,x,y+(i+0.5)*s*0.284,z,s*(i===1?0.5:0.466),s*0.28,tinted(['#a97443','#bd8851','#b47b48'],i));
    for(const h of [0.17,0.68]) octagon(r,x,y+h*s,z,0.496*s,0.069*s,'#71634d');
    r.box(x,y+0.43*s,z+0.51*s,0.44*s,0.49*s,0.024,'#dbc39c');
    lettering(r,'酒',x,y+0.43*s,z+0.535*s,0.045*s,'#63503a');
    return y+0.86*s;
  }

  function kiln(r,x,y,z) {
    for(let j=0;j<6;j++) {
      const width=j>3?6-j:5;
      for(let i=0;i<width;i++) {
        const dx=(i-(width-1)/2)*0.38;
        if (j>0&&j<4&&Math.abs(dx)<0.55) continue;
        const red=tinted(['#b06e51','#91604b','#c17b58','#a9634f','#95583f'],i+j*2);
        r.box(x+dx,y+0.14+j*0.28,z,0.369,0.266,1.56,red);
      }
    }
    r.box(x,y+0.68,z-0.46,1.32,0.92,0.49,'#55403d');
    r.box(x,y+0.34,z+0.44,0.97,0.08,0.60,'#d46b34',{emit:0.39});
    for(let i=0;i<4;i++)r.box(x+(i-1.5)*0.223,y+0.38,z+0.54,0.16,0.13,0.28,'#794733');
    fire(r,x,y+0.42,z+0.32,0.83);
    for(let i=0;i<5;i++) r.box(x+0.44,y+1.65+i*0.208,z-0.37,0.63,0.20,0.62,
      tinted(['#764c3c','#975f49','#aa7356'],i));
  }

  function workshop(r,variant) {
    flags(r,-2.07,0,10.6,2*r.d-0.14,0.07);
    planks(r,5.33,-0.84,4.02,9.35,0.40,CYPRESS);
    r.box(3.29,0.213,-0.84,0.156,0.40,9.36,r.frame);
    r.box(5.33,0.219,3.94,3.82,0.389,0.24,r.frame);
    r.box(5.61,0.116,4.31,1.55,0.21,0.6,'#a89072');
    panel(r,3.85,2.71,-r.d+0.18,4.60,2.26,0,'north');
    panel(r,-r.w+0.23,2.73,1.53,3.80,2.17,PI/2,'west');
    const stock=variant==='kimono'||variant==='gofukuShop'||variant==='dye'?'textile':'mixed';
    shelf(r,-3.68,-r.d+0.76,0.41,5.56,4,stock);
    shelf(r,5.88,-3.51,0.96,2.44,2,stock);
    kiln(r,-4.98,0.085,0.17);
    for(let i=0;i<6;i++)r.box(-4.99+(i%3-1)*0.21,0.18+Math.floor(i/3)*0.18,1.42,0.18,0.17,0.74,'#936041');
    barrel(r,-5.45,0.08,-2.73,1.12);barrel(r,-6.24,0.08,-1.97,0.83);
    const t=table(r,5.40,-0.14,0.40,2.76,1.26,1.12);
    for(let i=0;i<5;i++)r.box(4.80+i*0.19,t+0.08,-0.35,0.16,0.14,0.62,tinted(CYPRESS,i));
    r.box(5.27,t+0.179,-0.25,1.04,0.13,0.26,'#d2a56c');
    r.box(5.95,t+0.08,0.11,0.39,0.12,0.055,IRON,{yaw:0.31});
    person(r,5.33,0.41,-1.23,0,stock==='textile'?'dyer':'builder','#4d6586','work',stock==='textile'?'brush':'hammer',20);
    for(let i=0;i<16;i++) {
      const x=4.12+r.detail()*2.57,z=0.64+r.detail()*1.57;
      r.box(x,0.425,z,0.08+r.detail()*0.11,0.040,0.061,'#e1b983',{yaw:i*1.7});
    }
    const wheelX=-0.60,wheelZ=-1.04;
    octagon(r,wheelX,0.34,wheelZ,0.35,0.50,'#724b36');
    r.tools.push({x:wheelX,y:0.72,z:wheelZ});
    const seat=stool(r,wheelX,wheelZ-0.99,0.076,0.50);
    person(r,wheelX,seat-0.25,wheelZ-0.98,0,'artisan','#746b80','work',null,19);
    const drying=table(r,-2.05,2.36,0.08,2.97,1.15,0.77);
    crock(r,-3.99,0.082,3.66,1.47,'#a4744e','bucket');
    crock(r,-4.76,0.082,3.47,1.28,'#b98a54','bucket');
    r.box(-4.00,0.74,3.56,0.075,0.56,0.072,'#c69560',{roll:-0.29});
    const woodStack=(x,z)=>{
      for(let row=0;row<3;row++) for(let j=0;j<3-row;j++) {
        const px=x+(j-(2-row)/2)*0.235,py=0.51+row*0.207;
        r.box(px,py,z,0.22,0.20,1.38,tinted(CYPRESS,row+j));
        r.box(px,py,z+0.707,0.161,0.144,0.03,'#e2b37a');
      }
    };
    woodStack(6.11,2.29);woodStack(6.83,2.28);
    for(let i=0;i<6;i++)crock(r,-3.02+(i%3)*0.92,drying,2.14+Math.floor(i/3)*0.51,0.84,tinted(GLAZE,i),i<2?'jar':'bowl');
    lantern(r,1.14,3.91,-4.30,0.9,'hanging','north');
    lantern(r,-5.91,0.69,3.52,0.89);
  }

  function noodleBowl(r,x,y,z) {
    crock(r,x,y,z,1.12,'#775046');
    octagon(r,x,y+0.229,z,0.212,0.032,'#bc995f');
    for(let i=0;i<6;i++) {
      r.box(x+(i-2.5)*0.053,y+0.251,z,0.030,0.020,0.19+(i%3)*0.034,'#e8cca0',{yaw:i*0.46});
      r.box(x+(i%3-1)*0.063,y+0.27,z+(Math.floor(i/3)-0.5)*0.12,0.043,0.021,0.046,'#718147');
    }
    for(const side of [-1,1])r.box(x+0.35+side*0.055,y+0.025,z-0.035,0.027,0.034,0.47,'#614537',{yaw:0.18});
  }

  function tavern(r,variant) {
    planks(r,0,0,2*r.w-0.13,2*r.d-0.14,0.065);
    panel(r,4.48,2.70,-r.d+0.23,4.0,2.4,0,'north');
    panel(r,-r.w+0.22,2.76,1.32,3.0,2.13,PI/2,'west');
    shelf(r,-3.57,-r.d+0.71,0.38,4.25,3,'sake');
    for(const [x,y,z,s] of [[-0.93,0.07,-4.68,1.04],[0.03,0.07,-4.78,1.05],[-0.46,0.97,-4.71,1.03]])barrel(r,x,y,z,s);
    for(let i=0;i<6;i++) {
      const x=-6.44+i*0.91,z=-r.d+0.31;
      r.box(x,4.28,z,0.56,0.94,0.082,'#bd8a56',{layer:'north'});
      lettering(r,['蕎麦','串焼','酒','蕎麦','串焼','酒'][i],x,4.28,z+0.073,0.037,'#4e372b','north');
    }
    r.box(2.13,4.68,-r.d+0.88,8.60,0.088,0.085,DARK,{layer:'north'});
    for(let i=0;i<7;i++)lantern(r,-1.34+i*1.19,4.04,-r.d+0.88,0.81,i%2?'hanging':'red','north');
    const counterH=1.16;
    cabinet(r,-3.01,0.10,0.07,6.47,0.94,counterH);
    for(let j=0;j<8;j++)r.box(0.28,0.65,-0.60-j*0.39,0.94,1.16,0.366,tinted(WOOD,j));
    r.box(0.28,1.268,-2.256,1.11,0.164,3.22,'#c78d53');
    person(r,-3.6,0.075,-1.98,0,'baker','#ede3d2','work','tray',8);
    person(r,-1.23,0.075,-1.56,0,'baker','#a86b5d','work','dango',8);
    for(const [cx,cz] of [[-3.74,-1.10],[-2.79,-1.15]]) {
      const top=cabinet(r,cx,cz,0.08,0.91,0.83,0.82);
      octagon(r,cx,top+0.23,cz,0.39,0.44,'#6c6b65');
      octagon(r,cx,top+0.444,cz,0.37,0.068,'#a09578');
      octagon(r,cx,top+0.486,cz,0.318,0.035,'#bd9b5f');
      for(const s of [-1,1])r.box(cx+s*0.421,top+0.27,cz,0.17,0.078,0.19,IRON);
      r.steam.push({x:cx,y:top+0.52,z:cz,spread:0.29,count:5});
    }
    const grillY=cabinet(r,-1.24,-0.80,0.08,1.36,0.72,0.73);
    r.box(-1.24,grillY+0.096,-0.80,1.30,0.19,0.65,IRON);
    fire(r,-1.25,grillY+0.22,-0.80,0.47);
    for(let i=0;i<8;i++)r.box(-1.79+i*0.155,grillY+0.24,-0.80,0.039,0.026,0.69,'#605049');
    for(let i=0;i<3;i++)r.box(-1.58+i*0.315,grillY+0.285,-0.8,0.17,0.081,0.44,'#aa6039');
    for(let i=0;i<4;i++) {
      const x=-5.64+i*1.48,y=stool(r,x,1.32,0.073,0.70);
      noodleBowl(r,x,1.35,0.12);
      if(i!==1) person(r,x,y,1.31,PI,'resident',tinted(['#526076','#a2717f','#8b665d','#778667'],i),'sit','soba',i===2?1:2);
    }
    const x=4.28,z=-0.14;
    planks(r,x,z,5.14,7.1,0.37);
    tatami(r,x,z,4.98,6.94,0.50,3,2);
    r.box(x,0.204,z+3.61,5.20,0.355,0.19,r.frame);
    r.box(x-2.61,0.21,z,0.18,0.35,7.3,r.frame);
    panel(r,1.72,1.82,z-1.98,2.18,2.54,-PI/2,'boxes',false);
    for(const shift of [-1.45,1.74]) {
      const top=table(r,x,z+shift,0.526,2.38,1.31);
      for(const side of [-1,1]) {
        noodleBowl(r,x+0.58*side,top,z+shift);
        const y=cushion(r,x+1.51*side,z+shift,0.526);
        if(shift<0||side>0) person(r,x+1.51*side,y,z+shift,-side*PI/2,'resident',side>0?'#64766d':'#977184','sit',null,side>0?2:1);
      }
      crock(r,x,top,z+shift-0.32,0.75,'#e0c9aa','bottle');
    }
    if (variant==='izakaya') barrel(r,-5.83,0.075,3.74,0.93);
    const shared=table(r,-2.74,3.96,0.075,2.02,0.94,0.51);
    noodleBowl(r,-2.74,shared,3.98);
    const seated=cushion(r,-3.98,3.92,0.075);
    person(r,-3.98,seated,3.92,PI/2,'resident','#586b83','sit',null,2);
    lantern(r,6.37,0.83,2.36);
  }

  function screen(r,x,y,z,w) {
    const size=w/5;
    for(let j=0;j<5;j++) {
      const pos=x+(j-2)*size, yaw=(j%2===0?-1:1)*0.12;
      const px=(u,v)=>[pos+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v];
      const tile=(u,v,n,a,b,d,col,roll=0)=>{
        const [tx,tz]=px(u,n);
        r.box(tx,y+v,tz,a,b,d,col,{yaw,roll,layer:'north'});
      };
      tile(0,1.49,0,size-0.025,3.0,0.13,'#49382d');
      tile(0,1.50,0.086,size-0.16,2.83,0.041,tinted(['#e2bc5f','#d6aa51','#e8c466'],j));
      for(let i=0;i<6;i++)tile(0,0.27+i*0.49,0.119,size-0.177,0.024,0.012,'#e6c37a');
      const branch=j%2===0?-0.16:0.22;
      tile(branch,0.83,0.128,0.13,1.58,0.039,'#735036',j%2?0.36:-0.33);
      tile(branch+0.31,1.21,0.151,0.084,0.67,0.027,'#7c5836',-0.72);
      for(let level=0;level<4;level++) {
        const u=branch+((level%2)*2-1)*0.21,py=0.80+level*0.38+(j%3-1)*0.22;
        for(let n=0;n<7;n++) {
          const shift=(n-3)*0.108;
          const height=0.17+(3-Math.abs(n-3))*0.037;
          tile(u+shift,py+(n%2)*0.027,0.178+level*0.012,0.107,height,0.027,
            tinted(['#5c704b','#657a51','#758652','#516247'],n+j+level));
        }
      }
    }
  }

  function candle(r,x,z,y,s=1) {
    octagon(r,x,y+0.07*s,z,0.26*s,0.14*s,'#45352d');
    octagon(r,x,y+0.20*s,z,0.17*s,0.14*s,'#785135');
    r.box(x,y+0.53*s,z,0.105*s,0.63*s,0.104*s,'#68472f');
    octagon(r,x,y+0.86*s,z,0.21*s,0.08*s,'#a47738');
    r.box(x,y+1.00*s,z,0.123*s,0.23*s,0.121*s,'#f2d7a2');
    fire(r,x,y+1.13*s,z,0.23*s);
  }

  function armour(r,x,z,y) {
    r.box(x,y+0.083,z,1.38,0.16,0.93,'#42302b');
    r.box(x,y+0.18,z,1.30,0.045,0.85,'#9b653d');
    for(const side of [-1,1]) {
      r.box(x+side*0.21,y+0.49,z,0.31,0.61,0.34,'#382e33');
      for(let i=0;i<4;i++) r.box(x+side*0.21,y+0.32+i*0.127,z+0.19,0.30,0.032,0.037,'#bd8f4f');
    }
    r.box(x,y+1.13,z,0.79,0.83,0.42,'#352f35');
    for(let i=0;i<7;i++) {
      const w=i<3?0.99-i*0.047:0.73;
      r.box(x,y+0.76+i*0.108,z+0.226,w,0.083,0.072,i%2?'#bd8d43':'#9c4934');
      for (const s of [-1,1]) r.box(x+s*w*0.34,y+0.762+i*0.108,z+0.272,0.032,0.076,0.023,'#e1b979');
    }
    for (const s of [-1,1])for(let j=0;j<4;j++)
      r.box(x+s*(0.49+j*0.04),y+1.49-j*0.10,z+0.018,0.35,0.093,0.51,j%2?'#ad5237':'#4b3632',{roll:s*0.16});
    r.box(x,y+1.63,z,0.42,0.24,0.39,'#4e3430');
    for(let i=0;i<4;i++)octagon(r,x,y+1.77+i*0.092,z,0.41-i*0.061,0.088,i===0?'#923f2c':'#343139');
    for (const s of [-1,1]) {
      r.box(x+s*0.20,y+2.04,z+0.22,0.14,0.42,0.107,GOLD,{roll:s*-0.52});
      r.box(x+s*0.29,y+2.205,z+0.22,0.16,0.085,0.105,'#edc166');
    }
    octagon(r,x,y+1.91,z+0.34,0.098,0.177,GOLD,{pitch:PI/2});
  }

  function ceremonial(r,kind,variant) {
    const base=0.13, high=0.65;
    tatami(r,0,0,2*r.w-0.14,2*r.d-0.14,base,6,3,true);
    const stageZ=-r.d+1.58;
    planks(r,0,stageZ,2*r.w-0.26,3.03,high);
    r.box(0,0.315,stageZ,2*r.w-0.29,0.59,3.0,'#946141');
    for(let i=0;i<3;i++)r.box(0,0.21+i*0.106,stageZ+2.10-i*0.24,2.16,0.167,0.45,'#b57745');
    panel(r,-r.w+0.24,2.57,0.32,6.57,2.47,PI/2,'west');
    for(let j=0;j<9;j++) {
      const x=(j-4)*1.56;
      r.box(x,r.h-0.44,-r.d+0.388,1.43,0.34,0.06,'#352923',{layer:'north'});
      for(const sign of [-1,1]) {
        r.box(x+sign*0.49,r.h-0.44,-r.d+0.436,0.28,0.042,0.043,GOLD,{layer:'north'});
        r.box(x+sign*0.60,r.h-0.49,-r.d+0.46,0.048,0.12,0.048,GOLD,{layer:'north'});
      }
      r.box(x,r.h-0.44,-r.d+0.45,0.089,0.09,0.037,'#ce9346',{yaw:0.045,layer:'north'});
    }
    screen(r,0,high+0.01,stageZ-1.05,Math.min(r.w*1.52,11.0));
    if (kind==='castle') {
      armour(r,0.2,stageZ+0.16,high+0.01);
      armour(r,3.30,stageZ+0.3,high+0.01);
      const baseY=table(r,-3.20,stageZ+0.01,high,1.43,0.77,0.61,'lacquer');
      r.box(-3.2,baseY+0.04,stageZ,1.29,0.054,0.56,'#a86c42');
      r.box(-3.2,baseY+0.14,stageZ+0.04,0.8,0.14,0.3,'#51645c');
      sakura(r,5.56,high,stageZ+0.22);
    } else {
      const isPagoda=kind==='pagoda';
      const ax=0.20,az=stageZ-0.23;
      cabinet(r,ax,az,high,3.25,1.21,0.68,'#9e4a34');
      r.box(ax,1.68,az,2.04,0.34,0.98,'#513c2e');
      for(const s of [-1,1]) r.box(ax+s*0.78,2.20,az,0.17,0.96,0.16,'#a85035');
      r.box(ax,2.76,az,2.0,0.27,0.88,'#493632');
      r.box(ax,2.91,az,2.28,0.12,1.0,'#594641');
      octagon(r,ax,2.25,az+0.28,0.44,0.14,'#d5a455',{pitch:PI/2});
      if (isPagoda) {
        for(let j=0;j<5;j++) r.box(ax,1.58+j*0.28,az+0.55,0.87-j*0.11,0.11,0.70-j*0.078,'#cf9e51');
        r.box(ax,2.90,az+0.55,0.067,0.43,0.071,GOLD);
      } else {
        r.box(ax,2.55,az+0.63,2.19,0.073,0.070,'#c29e69');
        for(let i=0;i<6;i++) {
          const x=ax+(i-2.5)*0.30;
          for(let j=0;j<3;j++)r.box(x+0.06*(j%2),2.43-j*0.115,az+0.68,0.094,0.14,0.032,'#ece2c8',{roll:0.41});
        }
        cabinet(r,0,-0.93,base,1.79,0.93,0.53,'#a56d3e');
        for(let i=0;i<8;i++)r.box((i-3.5)*0.195,0.817,-0.94,0.051,0.06,0.78,'#805537');
        person(r,-2.01,base+0.03,-0.28,1.0,'miko','#e8d9ce','work',variant==='inariHill'?'broom':'shaku',12);
      }
      for(const s of [-1,1])sakura(r,s*3.63,high,stageZ+0.33);
    }
    const desk=table(r,-2.86,1.84,base+0.03,2.66,1.31,0.59,'lacquer');
    r.box(-2.91,desk+0.017,1.83,1.39,0.029,0.68,'#ded0a8');
    for(let i=0;i<5;i++) for(let j=0;j<3;j++)
      r.box(-3.38+i*0.235,desk+0.037,1.69+j*0.14,0.05+(i*j%3)*0.025,0.012,0.062,'#605147');
    r.box(-1.93,desk+0.055,1.68,0.23,0.077,0.22,IRON);
    cushion(r,-2.88,2.85,base+0.03,'#845051');
    candle(r,-4.89,stageZ+1.95,base+0.03,1.21);
    candle(r,4.43,stageZ+1.87,base+0.03,1.21);
    candle(r,4.82,2.79,base+0.03,0.88);
    lantern(r,-5.48,3.74,-3.60,0.86,'hanging','west');
  }

  const aliases = {
    shop:'tea',teahouse:'tea',ryokan:'bath',onsen:'bath',house:'home',farm:'home',kominka:'home',
    workshop:'craft',craft:'craft',pottery:'craft',kimono:'craft',izakaya:'tavern',soba:'tavern',
    castle:'castle',shrine:'shrine',pagoda:'pagoda',ukimido:'shrine',
  };
  const variantRooms = {
    dangoShop:'tea',sukiya:'tea',onsenRyokan:'bath',sento:'bath',footbath:'bath',palace:'bath',
    gassho:'home',thatchFarm:'home',latticeMachiya:'home',funayaHut:'home',harborFunaya:'home',
    carpentry:'craft',whiteKura:'craft',brewery:'craft',tofu:'craft',atelier:'craft',blacksmith:'craft',
    pottery:'craft',watermillHut:'craft',woodWindmill:'craft',gofukuShop:'craft',bookWashiShop:'craft',
    izakaya:'tavern',sobaShop:'tavern',kura:'tavern',castle:'castle',yaguraTurret:'castle',
    inariHill:'shrine',pagoda:'pagoda',fireTower:'pagoda',
  };
  const styles = {
    tea:{w:6.9,d:5.5,h:4.95,frame:'#795136',wood:'#b68452',plaster:'#e5cba6'},
    bath:{w:7.5,d:5.8,h:4.80,frame:'#6a4933',wood:'#c2925d',plaster:'#e8d3ad'},
    home:{w:6.8,d:5.45,h:4.92,frame:'#583a2c',wood:'#a36b45',plaster:'#d7b991',roof:'#bb9b58'},
    craft:{w:7.5,d:5.68,h:5.20,frame:'#62452f',wood:'#b78452',plaster:'#dbc5a5',roof:'#65616a'},
    tavern:{w:7.25,d:5.56,h:5.04,frame:'#774d33',wood:'#b47b45',plaster:'#dbbd95'},
    castle:{w:7.8,d:5.65,h:5.20,frame:'#944634',wood:'#b8794c',plaster:'#ecd5ae',roof:'#4b5553'},
    shrine:{w:7.52,d:5.6,h:5.20,frame:'#9b4834',wood:'#bb7848',plaster:'#e4ccaa',roof:'#4c5753'},
    pagoda:{w:7.5,d:5.58,h:5.20,frame:'#83463a',wood:'#ac7550',plaster:'#e3cba1',roof:'#545565'},
  };
  const builders = { tea:teaRoom, bath:bathRoom, home:kominka, craft:workshop, tavern };

  function buildInterior(building, floorIdx = 0) {
    if (H.MasterInteriors && H.MasterInteriors.getSpec(building)) {
      const built = H.MasterInteriors.buildMasterInterior(building, floorIdx);
      if (built) {
        state.bounds = built.bounds;
        state.exitDoorBox = built.exitDoorBox;
        state.room = built.room;
        state.lights = built.room.lights;
        state.floors = built.room.floors;
        state.floorIdx = built.room.floorIdx;
        state.title = built.room.title;
        E.uploadInteriorBoxes(built.room);
        state.view = null;
        return;
      }
    }
    const variant=building.variant||'';
    const kind=variantRooms[variant]||aliases[building.interiorType]||aliases[variant]||'tea';
    const baseStyle = styles[kind];
    // Expand legacy Main Island rooms by +28% so they feel spacious and inviting too!
    const roomStyle = { ...baseStyle, w: +(baseStyle.w * 1.28).toFixed(2), d: +(baseStyle.d * 1.28).toFixed(2), h: +(baseStyle.h * 1.10).toFixed(2) };
    const r=createRoom(roomStyle,building);
    state.bounds={w:r.w,h:r.h,d:r.d};
    state.floors=[building.name ? `1F ${building.name}` : '1F 室内'];
    state.floorIdx=0;
    state.title=building.name||'和風建築';
    r.kind=kind;
    state.room=r;
    shell(r,building);
    if (builders[kind]) builders[kind](r,variant);
    else ceremonial(r,kind,variant);
    state.lights=r.lights;
    E.uploadInteriorBoxes(r);
    state.view=null;
  }

  function switchFloor(floorIdx) {
    if (!state.active || !state.building) return false;
    buildInterior(state.building, floorIdx);
    return true;
  }

  function wallVisible(layer,eye) {
    return layer==='boxes' || (layer==='north'?eye[2]>=-state.bounds.d:eye[0]>=-state.bounds.w);
  }

  function drawInteriorDynamic(pushD,dynamicLights,t,lighting,eye) {
    const r=state.room;
    if(!r) return;
    const evening=lighting.lamps;
    const paper=[0.91+evening*0.07,0.90-evening*0.115,0.89-evening*0.345];
    for (const part of r.windows) {
      part.lamp.r=0.86+evening*0.14;
      part.lamp.g=0.94-evening*0.32;
      part.lamp.b=1-evening*0.60;
      part.lamp.int=0.27+0.14*evening;
      if (!wallVisible(part.layer,eye)) continue;
      pushD(part.x,part.y,part.z,part.sx,part.sy,0.012,part.yaw,0,0,paper,0.52+evening*0.23);
    }
    for (const lamp of r.lights) {
      if(lamp.base!==undefined) lamp.int=lamp.base*(0.73+evening*0.27);
    }
    for (const {x,y,z,s,lamp,phase} of r.fires) {
      const shimmer=t*9+phase;
      const strength=0.80+0.15*Math.sin(shimmer)+0.054*Math.sin(shimmer*2.31);
      lamp.int=1.19+strength*0.44;
      for (let i=0;i<4;i++) {
        const angle=i*PI/2;
        const height=s*(0.31+0.22*(1+Math.sin(shimmer+i*1.7)));
        pushD(x+Math.cos(angle)*s*0.14,y+height/2,z+Math.sin(angle)*s*0.14,
          s*0.26,height,s*0.25,angle,0,0,rgb(i===0?'#ffd177':'#f48040'),0.84+0.54*strength);
      }
      if(s>0.35) for(let i=0;i<4;i++) {
        const life=(t*(0.52+i*0.07)+i*0.23+phase)%1;
        const drift=life*0.40, size=s*(0.064-0.036*life);
        pushD(x+Math.sin(i*4+t)*drift,y+s*(0.61+life*1.18),z+Math.cos(i*4+t)*drift,size,size,size,
          i,0,0,rgb('#eaa65d'),0.84);
      }
    }
    for (const item of r.tools) {
      const {x,y,z}=item,yaw=t*2.8;
      pushD(x,y-0.075,z,0.88,0.15,0.88,yaw,0,0,rgb('#c59a65'));
      pushD(x,y+0.14,z,0.38,0.29,0.38,yaw,0,0,rgb('#ae735b'));
      pushD(x,y+0.314,z,0.29,0.063,0.28,yaw,0,0,rgb('#b88164'));
      pushD(x,y+0.352,z,0.177,0.011,0.177,yaw,0,0,rgb('#685043'));
    }
    for (const cat of r.cats) H.Creatures.drawCat(pushD,cat.x,cat.y,cat.z,cat.yaw,'calico',t,true,1.31);
    for (let i=0;i<r.people.length;i++) {
      const {x,y,z,yaw,a,scale}=r.people[i];
      H.Life.drawDetailedHuman(pushD,dynamicLights,x,y,z,yaw+Math.sin(t*0.83+i)*0.085,a,t+i*0.36,scale);
    }
  }

  function drawInteriorSteam(pushD,t,eye) {
    const puffs=[];
    for (let s=0;s<state.room.steam.length;s++) {
      const {x,y,z,spread,count}=state.room.steam[s];
      for(let i=0;i<count;i++) {
        const p=(t*(0.49+(s%3)*0.035)+i/count+s*0.317)%1;
        const size=(0.11+0.24*p)*Math.sin(PI*p)**0.37;
        const dx=spread*p*Math.sin(i*2.39+p*2.4),dz=spread*p*Math.cos(i*2.39+p*2.4);
        const py=y+1.94*p;
        puffs.push({x:x+dx,y:py,z:z+dz,size,angle:i*0.47+t*0.20,
          fade:Math.sin(PI*p)**0.65,distance:(x+dx-eye[0])**2+(py-eye[1])**2+(z+dz-eye[2])**2});
      }
    }
    puffs.sort((a,b)=>b.distance-a.distance);
    for(const p of puffs) if(p.size>0.012)
      pushD(p.x,p.y,p.z,p.size,p.size*0.86,p.size,p.angle,0.12,-0.09,rgb('#f1e8da'),0.13+0.48*p.fade);
  }

  H.Interiors = { state, buildInterior, switchFloor, cameraView, cameraFov, drawInteriorDynamic, drawInteriorSteam, wallVisible };
})();
