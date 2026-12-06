/* Hand-planned districts. Roads, buildings and activity sites share a local
   survey so every landing and shop has a matching walkable surface. */
(() => {
  'use strict';

  const H=window.Hidamari,A=H.Arch;
  const {hash3,lerp}=H.Math;
  const PI=Math.PI, SIDE=[-1,1], NAVY=A.ROOF_PALETTES[0];
  const OAK='#75513a', GOLD='#f4cc80', CHAR='#30383e';
  const COBBLE=['#a49f91','#bbb2a0','#8b8b86','#d0c4ad'];
  const BRICK=['#a65f46','#b3674c','#c17a56','#ae694f','#c98a64'];
  const POTS=['#416288','#54769b','#6f8eb1','#b67455','#9d5c40','#d5c5a6'];

  const themes=[
    {id:'sake_canal',name:'白壁の酒蔵通りと柳の運河町',skeleton:'canal',season:1,roof:'#304364',tree:'willow',
      identity:['柳が垂れる石垣運河','船頭が漕ぐ酒蔵の川舟','scenicBoat'],
      palette:{grass:'#91ac61',pathL:'#e2d4b8',stoneL:'#b5ab97',stoneD:'#7d7c74'},
      desc:'黒なまこ壁の酒蔵、杉玉と酒樽、柳並木をつなぐ石造りのアーチ橋',
      preview:'sakeCanal', view:{x:0,y:8.6,z:5,yaw:0.08,pitch:0.29,dist:47}},
    {id:'firefly_kawadoko',name:'蛍が舞う夕暮れの川床と清流の里',skeleton:'terrace',season:1,roof:'#283953',tree:'green',
      identity:['段々滝と両岸の川床桟敷','清流の蛍と川床の宵','fireflies'],
      palette:{grass:'#729b4d',pathL:'#c7bda8',stoneL:'#9a9e9b',stoneD:'#6b777a'},
      desc:'朱の太鼓橋を見上げる川床、崖上の温泉旅館、青もみじと竹林',
      preview:'fireflyKawadoko', view:{x:0,y:12,z:3,yaw:0.06,pitch:0.24,dist:46}},
    {id:'kiln_hillside',name:'焼き物の里・登り窯と坂道町',skeleton:'terrace',season:2,roof:'#334366',tree:'maple',
      identity:['大階段と石垣の段々テラス','登り窯の火と職人のろくろ','scenicKiln'],
      palette:{grass:'#9ba25a',pathL:'#e5d6ba',stoneL:'#aba293',stoneD:'#807e75'},
      desc:'赤レンガの連房式登り窯、藍瓦の工房、木橋と滝の小川',
      preview:'kilnHillside', view:{x:-5,y:14,z:0,yaw:0.32,pitch:0.31,dist:58}},
  ];

  function crystal(F,x,y,z,w,h) {
    F.box(x,y,z,w,h,0.082,'#473a2c');
    F.box(x,y,z+0.064,w-0.105,h-0.11,0.056,'#f4d09a',-0.79);
    const n=Math.ceil(w/0.24);
    for(let i=0;i<=n;i++)F.box(x+(i/n-0.5)*(w-0.05),y,z+0.109,0.052,h,0.06,OAK);
    for(const a of [-0.49,0,0.49])F.box(x,y+a*(h-0.08),z+0.137,w,0.047,0.05,'#9b6e46');
  }

  function andon(F,x,z,y=0,post=0.6,red=false) {
    F.box(x,y+post/2,z,0.11,Math.max(0.07,post),0.11,'#614532');
    const h=y+post+0.25;
    F.box(x,h,z,0.31,0.45,0.31,red?'#f58a55':GOLD,-1.62);
    for(const u of SIDE) for(const v of SIDE)
      F.box(x+u*0.174,h,z+v*0.174,0.051,0.51,0.051,red?'#9e4e3b':OAK);
    for(const u of SIDE)F.box(x,h+u*0.269,z,0.42,0.074,0.41,'#594433');
    F.light(x,h,z,1,0.70,0.38,8,true,0,0.85);
  }

  function hangingPaper(F,x,y,z,red) {
    const c=red?'#f1804e':'#ffe1a2';
    F.box(x,y+0.42,z,0.065,0.36,0.065,'#60422e');
    F.box(x,y,z,0.43,0.54,0.40,c,-1.65);
    F.box(x,y,z,0.32,0.59,0.46,c,-1.57);
    for(const u of [-2,-1,1,2])F.box(x,y+u*0.105,z,0.455,0.025,0.475,red?'#c14e36':'#c6a367');
    for(const u of SIDE)F.box(x,y+u*0.31,z,0.30,0.065,0.29,'#594034');
  }

  function round(F,x,y,z,rad,h,color,emit=0) {
    F.box(x,y,z,rad*2,h,rad*0.90,color,emit);
    for(const side of SIDE)F.box(x,y+0.002,z+side*rad*0.72,rad*1.43,h-0.004,rad*0.53,color,emit);
  }

  function jar(F,x,y,z,s,col,bowl=false) {
    const h=(bowl?0.23:0.63)*s,r=(bowl?0.24:0.29)*s;
    round(F,x,y+h*0.20,z,r*0.74,h*0.37,col);
    round(F,x,y+h*0.54,z,r,h*0.33,col);
    round(F,x,y+h*0.84,z,bowl?r*1.06:r*0.62,h*0.28,col);
    F.box(x,y+h*0.989,z,r*(bowl?1.46:0.72),0.013,r*(bowl?1.18:0.58),'#494742');
  }

  function potFlowers(F,x,z,y,index) {
    round(F,x,y+0.18,z,0.27,0.31,'#a56b55');
    round(F,x,y+0.34,z,0.31,0.097,'#bb8061');
    F.box(x,y+0.392,z,0.36,0.039,0.37,'#605046');
    for(let i=0;i<5;i++){
      const px=x+Math.sin(i*2.42)*0.23,pz=z+Math.cos(i*2.42)*0.19,h=0.53+(i%3)*0.12;
      F.box(px,y+0.47,pz,0.14,0.22,0.19,'#527d44',0,i);
      F.box(px,y+h,pz,0.079,0.25,0.08,'#66894b',0,0,0,i%2?0.25:-0.17);
      const color=['#8e83b8','#bf82a7','#698bbd','#ecc487'][(i+index)%4];
      for(const [a,b] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]])
        F.box(px+a*0.08,y+h+0.16+(a===0&&b===0?0.025:0),pz+b*0.08,0.111,0.096,0.11,color);
    }
  }

  function sakeBarrel(F,x,y,z,s) {
    for(let i=0;i<3;i++) round(F,x,y+(i+0.5)*0.28*s,z,(i===1?0.46:0.42)*s,0.278*s,i%2?'#b98a56':'#c69b66');
    for(const a of [0.15,0.67])round(F,x,y+a*s,z,0.48*s,0.057*s,'#777469');
    for(let i=-2;i<=2;i++)for(const side of SIDE)
      F.box(x+i*0.135*s,y+0.42*s,z+side*(0.428-Math.abs(i)*0.029)*s,0.027*s,0.48*s,0.017*s,'#986940');
    F.box(x,y+0.845*s,z,0.48*s,0.021*s,0.56*s,'#d4af75');
    F.box(x,y+0.43*s,z+0.457*s,0.35*s,0.41*s,0.025,'#e5c997');
    for(let i=0;i<4;i++) F.box(x+(i%2-0.5)*0.104*s,y+(0.30+i*0.079)*s,z+0.483*s,0.065*s,0.064*s,0.016,'#55443a');
  }

  function sugitama(F,x,y,z,seed) {
    F.box(x,y+0.69,z,0.07,0.68,0.073,'#7a5335');
    for(let a=-3;a<=3;a++) for(let b=-3;b<=3;b++) for(let c=-3;c<=3;c++) {
      const norm=a*a+b*b+c*c;
      if(norm<9||norm>13.2)continue;
      F.box(x+a*0.149,y+b*0.148,z+c*0.149,0.165,0.165,0.166,
        ['#4e702e','#64813a','#415c2c'][Math.floor(hash3(a+c*13,seed,b)*3)]);
    }
  }

  function awning(F,w,z,y) {
    for(let k=0;k<5;k++) F.box(0,y-k*0.105,z+k*0.22,w-k*0.05,0.116,0.246,k%2?NAVY.r1:NAVY.r2);
    for(let x=-w/2+0.19;x<w/2;x+=0.31)
      F.box(x,y-0.18,z+0.45,0.081,0.092,1.18,NAVY.ridge,0,0,0.43);
  }

  function furnishedFront(F,mode) {
    const wood='#946041';
    F.box(0,0.13,3.49,7.72,0.24,1.25,'#af865b');
    for(let x=-3.6;x<3.8;x+=0.46) F.box(x,0.272,3.49,0.437,0.056,1.24,'#d0a676');
    for(const a of SIDE) {
      F.box(a*3.78,1.58,3.05,0.216,2.94,0.22,'#654531');
      andon(F,a*3.47,3.84,0.30,0.88);
    }
    awning(F,8.3,3.04,3.12);
    for(let i=-2;i<=2;i++) {
      F.box(i*0.51,2.45,3.48,0.483,0.61,0.062,mode==='kura'?'#354969':'#655b81');
      F.box(i*0.51,2.45,3.52,0.12,0.125,0.017,'#d8c5a4');
    }
    F.box(0,1.23,3.018,2.27,2.00,0.055,'#514132');
    for(let i=-4;i<=4;i++)F.box(i*0.228,1.15,3.074,0.081,1.82,0.078,wood);
    F.box(0,3.68,3.215,1.68,0.45,0.124,'#926340');
    for(let i=-1;i<=1;i++)F.box(i*0.36,3.67,3.29,0.166,0.20,0.029,'#e1c493');
  }

  function recordBuilding(F,cx,y,cz,name,variant,interiorType,seed,h) {
    F.collider(3.79,2.99,0.14);
    const [doorX,doorY,doorZ]=F.pt(0,0.84,4.14);
    A.Scene.enterableBuildings.push({name,variant,interiorType,seed,doorX,doorY,doorZ,
      cx,cy:y+h/2,cz,radius:4.8,twoStory:h>=5,norenHex:'#354969'});
  }

  function buildCanalKura(x,base,z,yaw,season,spec) {
    const F=A.makeFrame(x,base+0.72,z,yaw);
    const h=spec.tier>=4&&spec.index%3===0?6.42:5.79;
    F.box(0,0.23,0,8.03,0.46,6.03,'#9b9588');
    F.box(0,h/2+0.40,0,7.81,h,5.96,'#ede5d5');
    for(const side of SIDE) {
      F.box(0,1.03,side*3.025,7.9,1.49,0.12,CHAR);
      F.box(side*3.958,1.03,0,0.10,1.49,5.97,CHAR);
      for(let j=-5;j<=5;j++)for(const slope of SIDE)
        F.box(j*0.65,1.05,side*3.103,0.916,0.046,0.039,'#777e7d',0,0,0,slope*0.675);
      for(let j=-4;j<=4;j++)F.box(side*4.024,1.08,j*0.63,0.043,1.33,0.049,'#747a7c');
      F.box(0,1.813,side*3.088,7.96,0.096,0.16,'#cbc1ad');
    }
    for(const u of [-2.68,0,2.68]) {
      F.box(u,h-0.97,3.036,1.16,1.35,0.104,'#c5bbb0');
      crystal(F,u,h-0.97,3.12,0.89,1.12);
      F.box(u,h-1.70,3.17,1.32,0.12,0.32,'#d5c7b2');
    }
    if(spec.index%3!==0) for(const side of SIDE) {
      F.box(side*2.78,3.01,3.063,0.57,1.43,0.12,'#927760');
      for(let i=-1;i<=1;i++)F.box(side*2.78+i*0.146,3.01,3.155,0.052,1.39,0.056,'#cab99e');
    }
    furnishedFront(F,'kura');
    const roofY=h+0.57;
    A.buildRoof(F,roofY,3.91,2.98,7,NAVY,season,{form:'kirizuma',eaveX:0.59,eaveZ:0.66,goldCaps:false});
    sugitama(F,spec.index%2?2.15:-2.18,2.63,3.82,spec.seed);
    for(const [u,v,k] of [[-2.82,4.00,0],[-3.52,4.16,1],[-3.16,4.72,2]]) sakeBarrel(F,u,0.31,v,0.76-k*0.07);
    sakeBarrel(F,-3.19,0.946,4.24,0.68);
    F.box(-3.15,0.22,4.32,1.57,0.16,1.39,'#755039');
    potFlowers(F,2.82,4.39,0.09,spec.index);
    potFlowers(F,3.53,4.44,0.09,spec.index+1);
    recordBuilding(F,x,base+0.72,z,spec.name,'brewery','craft',spec.seed,h);
  }

  function archMasonry(c,x1,x2,z,y) {
    const x=c.wx,z0=c.wz+z,from=c.wx+x1,to=c.wx+x2,width=4.26,arch=2.36;
    // Smooth walking profile sits on top of a visible, brick-built arch.
    const deck={x1:from,z1:z0,x2:to,z2:z0,deckY:y,endDeckY:y,archH:arch,width};
    const steps=28,dx=(to-from)/steps;
    for(let i=0;i<=steps;i++) {
      const u=i/steps,px=lerp(from,to,u),py=A.bridgeDeckHeight(deck,u);
      const pitch=A.bridgePitch(deck,u,to-from);
      A.addBridgeDeck(px,py,z0,width,0.32,dx*1.04/Math.cos(pitch),COBBLE[i%4],PI/2,pitch);
      for(const s of SIDE) {
        const zz=z0+s*(width/2-0.08);
        A.addBox(px,py-0.51,zz,dx-0.022,0.42,0.23,COBBLE[(i+1)%4]);
        A.addBox(px,py+0.71,zz,0.22,0.17,dx*1.075/Math.cos(pitch),COBBLE[(i+2)%4],0,PI/2,pitch);
        if(i%4===0) {
          A.addBox(px,py+0.35,zz,0.25,0.70,0.26,'#929289');
          A.addBox(px,py+0.80,zz,0.34,0.14,0.33,'#b5ad9a');
        }
      }
      const offset=Math.abs(px-x);
      const soffit=offset<7.65?6.23+1.78*Math.sqrt(1-(offset/7.65)**2):4.70;
      for(let row=0;row<6;row++) {
        const top=py-0.31-row*0.31;
        const h=Math.min(0.293,top-soffit);
        if(h<0.04)break;
        for(const side of SIDE)
          A.addBox(px,top-h/2,z0+side*1.79,dx-0.020,h,0.52,COBBLE[(i+row*3)%4]);
      }
    }
    for(let i=0;i<=24;i++) {
      const a=PI*i/24, px=x+7.46*Math.cos(a), py=5.79+2.28*Math.sin(a);
      const roll=Math.atan2(-2.28*Math.cos(a),7.46*Math.sin(a));
      for(const side of SIDE)
        A.addBox(px,py,z0+side*(width/2-0.05),0.34+Math.abs(Math.sin(a))*0.56,0.25,
          0.175,i===12?'#dbccb4':COBBLE[i%4],0,0,0,roll);
    }
    c.bridge(deck);
    return deck;
  }

  function quay(c,side,y,zMin,zMax,x=7.5) {
    const F=A.makeFrame(c.wx,c.y,c.wz);
    for(let i=0;zMin+i*0.85<zMax;i++) {
      const z=zMin+i*0.85;
      F.box(side*(x-0.04),y-c.y+0.047,z,0.67,0.10,0.826,COBBLE[(i+1)%4]);
      for(let k=0;k<4;k++)
        F.box(side*(x-0.102-k*0.045),y-c.y-0.295-k*0.45,z+(k%2)*0.415,
          0.23,0.415,0.819,COBBLE[(i*3+k)%4]);
    }
  }

  function beerCanal(c) {
    const grade=6.72, water=4.92;
    c.paint((x,z)=>Math.abs(x)<38&&Math.abs(z)<43,grade,3);
    c.paint((x,z)=>Math.abs(x)<7.5&&z>-42&&z<42,3.06,4,water);
    c.paint((x,z)=>Math.abs(x)>37.8&&Math.abs(x)<41.8&&Math.abs(z)<42,6.25,3);
    for(const side of SIDE) {
      quay(c,side,grade,-37.6,38.0);
      for(const [i,z] of [-31,-18.9,-7.0,7.3,19.7,32.0].entries()) {
        c.build(side*(i%3===0?21.45:20.68),z,5.18,4.82,-side*PI/2,buildCanalKura,grade,
          {name:`${side<0?'西岸':'東岸'}の${['白露酒蔵','柳屋の仕込蔵','蔵元の土蔵'][i%3]}`,index:i});
      }
      for(const [i,z] of [-36,-23.7,-13.4,-3.8,9.0,15.3,26.7,36.1].entries()) {
        if(Math.abs(z)<5||Math.abs(z+27)<3)continue;
        c.tree(side*9.80,z,'willow',1.13+(i%3)*0.12,grade);
      }
      for(let i=0;i<13;i++) {
        const z=-36+i*6, x=side*(i%2?11.36:11.8);
        if(Math.abs(z)<3.5||Math.abs(z+27)<3.3)continue;
        const F=c.frame(x,grade,z,-side*PI/2);
        if(i%3===0) {
          andon(F,0,0,0,1.02);
          c.reserve(x,z,0.53,0.53);
        } else if(i%3===1) {
          potFlowers(F,0,0,0.06,i);
          c.reserve(x,z,0.63,0.52);
        } else {
          A.buildRedBench(c.wx+x,grade-1,c.wz+z,-side*PI/2);
          c.reserve(x,z,0.64,1.23);
        }
      }
    }
    archMasonry(c,-10.13,10.13,0,grade+0.08);
    archMasonry(c,-9.08,9.08,-27.7,grade+0.08);
    c.attraction('scenicBoat',0,2,water,{length:67});
    if(c.meta.tier>=3) c.attraction('scenicBoat',3.65,-17,water,{length:27,offset:10});
    c.features.stoneArches=2;
    c.features.warehouses=c.buildings.length;
  }

  function rail(F,x1,z1,x2,z2,y=0) {
    const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);
    for(const h of [0.33,0.69])
      F.box((x1+x2)/2,y+h,(z1+z2)/2,0.12,0.13,len,'#986641',0,ang);
    const posts=Math.ceil(len/1.58);
    for(let i=0;i<=posts;i++) {
      const u=i/posts,x=lerp(x1,x2,u),z=lerp(z1,z2,u);
      F.box(x,y+0.40,z,0.20,0.80,0.20,'#674933');
      F.box(x,y+0.82,z,0.24,0.09,0.24,'#4e3d32');
    }
  }

  function inn(x,base,z,yaw,season,spec) {
    const F=A.makeFrame(x,base+0.72,z,yaw), h=5.7;
    F.box(0,0.25,0,8.1,0.50,6.12,'#a09b8b');
    F.box(0,2.99,-0.10,7.64,4.94,5.71,'#e4ceb1');
    for(const a of SIDE)for(const bx of [-3.67,0,3.67])
      F.box(bx,2.90,a*2.83,0.21,5.32,0.22,'#68452f');
    for(const y of [0.61,2.80,5.30])F.box(0,y,2.898,7.62,0.19,0.22,'#6e4832');
    for(const y of [1.68,4.13]) for(const bx of [-2.13,0,2.13])
      crystal(F,bx,y,2.999,1.67,1.63);
    for(const bx of [-3.51,3.51])for(const y of [2.63,5.05])hangingPaper(F,bx,y,3.32,bx<0);
    for(const y of [0.32,3.03]) {
      for(let i=0;i<18;i++)F.box((i-8.5)*0.43,y,3.47,0.407,0.14,1.19,'#a46f47');
      if(y>1)rail(F,-3.76,4.05,3.76,4.05,y+0.08);
      else for(const side of SIDE)rail(F,side*0.98,4.05,side*3.76,4.05,y+0.08);
    }
    // The ground-floor entry interrupts the veranda rail.
    for(let i=0;i<3;i++)F.box(0,0.034+i*0.093,4.44-i*0.22,1.62,0.095,0.26,'#bda997');
    awning(F,8.35,2.97,3.42);
    A.buildRoof(F,h,3.85,2.98,7,NAVY,season,{form:'irimoya',eaveX:0.51,eaveZ:0.62,goldCaps:true});
    potFlowers(F,3.72,3.53,0.41,2);
    for(const bx of [-2.6,2.6])F.light(bx,2.9,3.75,1,0.67,0.31,9,true,0,1.05);
    recordBuilding(F,x,base+0.72,z,spec.name,'onsenRyokan','ryokan',spec.seed,h);
  }

  function servingTray(F,x,z,y,i) {
    F.box(x,y+0.026,z,0.54,0.052,0.38,'#713b31');
    round(F,x-0.12,y+0.088,z,0.16,0.064,'#efe0c1');
    for(let j=0;j<3;j++) F.box(x-0.21+j*0.088,y+0.14,z,0.082,0.084,0.12,
      ['#e5b6a7','#d7bf77','#8eac5e'][(i+j)%3]);
    jar(F,x+0.17,y+0.068,z-0.02,0.39,'#637e63',true);
  }

  function riverDeck(c,side,z,grade,length) {
    const x=side*8.24,y=grade+0.085,F=c.frame(x,y,z,0),w=7.26;
    const half=length/2;
    for(let i=0;i<Math.ceil(length/0.45);i++) {
      const dz=(i+0.5)*length/Math.ceil(length/0.45)-half;
      F.box(0,-0.125,dz,w,0.226,length/Math.ceil(length/0.45)-0.017,
        ['#a8744e','#b78052','#9a683f'][i%3]);
    }
    for(const px of [-2.9,2.9])for(const pz of [-half+0.48,-0.9,half-0.59]) {
      F.box(px,-2.21,pz,0.37,4.25,0.38,'#624733');
      F.box(px,-0.47,pz,0.55,0.42,0.53,'#795336');
    }
    for(const px of [-2.91,2.91])F.box(px,-0.62,0,0.32,0.35,length,'#644832');
    rail(F,-side*3.53,-half,-side*3.53,half);
    for(const edge of [-half,half])rail(F,-side*3.50,edge,side*1.30,edge);
    const matX=-side*0.9;
    for(let j=0;j<4;j++) for(const u of SIDE) {
      const dz=(j-1.5)*(length-1.60)/4;
      F.box(matX+u*1.01,0.026,dz,2.01,0.063,(length-1.6)/4-0.037,'#71774c');
      for(let k=0;k<7;k++)F.box(matX+u*1.01-0.84+k*0.28,0.072,dz,0.279,0.032,(length-1.6)/4-0.075,
        ['#b7ae69','#bfb878','#afa965'][k%3]);
    }
    for(const [index,dz] of [-half*0.57,0,half*0.57].entries()) {
      const tx=matX-side*0.07;
      for(const u of SIDE)for(const v of SIDE)F.box(tx+u*0.80,0.31,dz+v*0.55,0.15,0.57,0.15,'#785032');
      for(let i=0;i<4;i++)F.box(tx,0.61,dz+(i-1.5)*0.35,2.04,0.14,0.336,['#b38454','#bf905e'][i%2]);
      servingTray(F,tx-0.54,dz,0.692,index);
      servingTray(F,tx+0.52,dz,0.692,index+1);
      for(const u of SIDE) {
        const p=tx+u*1.45;
        F.box(p,0.123,dz,0.76,0.13,0.75,'#9e483e');
        F.box(p,0.199,dz,0.68,0.039,0.68,'#c05a4b');
        const [px,py,pz]=F.pt(p,0.22,dz);
        // Occupied demonstration seats and free seats share the same furniture.
        if(u===side || index===1) c.actor(px,py,pz,-u*PI/2,'diner',index+Number(side>0));
        else A.Scene.seatSpots.push({x:px,y:py,z:pz,yaw:-u*PI/2,mode:1,label:'清流を眺める川床の席',occupiedBy:null});
      }
      c.deckBlock(x+tx,z+dz,1.03,0.71);
    }
    for(const px of [-3.30,3.30])for(const pz of [-half+0.35,half-0.35])F.box(px,1.92,pz,0.17,3.84,0.17,'#785034');
    for(const px of [-3.30,3.30]) {
      F.box(px,3.82,0,0.16,0.15,length-0.50,'#9d6640');
      for(let i=0;i<6;i++)hangingPaper(F,px,3.21,(i-2.5)*(length-1.45)/6,(i+(px<0))%2===0);
    }
    for(const pz of [-half+0.35,half-0.35]) {
      F.box(0,3.83,pz,6.73,0.15,0.15,'#9d6640');
      for(const px of [-1.82,0,1.82])hangingPaper(F,px,3.21,pz,px!==0);
    }
    F.light(0,2.65,-half*0.31,1,0.64,0.29,12,true,0,1.1);
    F.light(0,2.65,half*0.31,1,0.67,0.33,12,true,0,1.1);
    c.deck(x,z,w/2-0.18,half-0.25,y);
    c.reserve(x,z,w/2+0.04,half+0.02,1);
    c.features.decks++;
  }

  function cascade(c,x,z,width,top,bottom,rock=false) {
    for(let i=0;i<Math.ceil(width/0.69);i++) {
      const dx=(i+0.5)*width/Math.ceil(width/0.69)-width/2;
      if(rock&&Math.abs(dx)<0.58) {
        A.addBox(c.wx+x+dx,(top+bottom)/2,c.wz+z+0.22,0.62,top-bottom+0.32,0.86,'#858a86');
        continue;
      }
      A.Scene.shoreFoam.push({x:c.wx+x+dx,y:bottom+0.065,z:c.wz+z+0.31,
        dx:0,dz:1,size:0.95,mode:2,phase:i*0.65});
    }
    A.Scene.skyWaterfalls.push({x:c.wx+x,z:c.wz+z+0.045,topY:top,bottomY:bottom,width,split:rock});
    c.features.cascades++;
  }

  function stoneBank(c,x,z,y,size,index) {
    const F=c.frame(x,y,z,0);
    for(let k=0;k<4;k++) {
      const dz=(k%2?0.49:-0.45)*size,dx=(k%2?0.27:-0.1)*size;
      const w=(0.71+(k%3)*0.13)*size,h=(0.62+(k%2)*0.19)*size;
      F.box(dx,-k*0.47*size,dz,w,h,0.82*size,COBBLE[(k+index)%4]);
      if(k%2===0)F.box(dx-0.12*size,-k*0.47*size+h*0.47,dz+0.05,0.68*size,0.14*size,0.70*size,'#71874b');
    }
  }

  function gradedStair(c,x,hiZ,loZ,hi,lo,halfW) {
    c.paint((px,z)=>Math.abs(px-x)<halfW+0.30&&z>hiZ&&z<loZ,
      (px,z)=>lerp(hi,lo,(z-hiZ)/(loZ-hiZ))-0.31,3);
    A.buildStoneStairs(c.wx+x,hi,c.wz+hiZ,c.wx+x,lo,c.wz+loZ,halfW,false,c.season);
    c.stairs(x,hiZ+0.95,loZ-0.95,halfW);
  }

  function fireflyGorge(c) {
    const high=14.15,mid=10.48,low=7.02;
    const bank=z=>z<-12?high:z<16?mid:low;
    c.paint((x,z)=>Math.abs(x)<35.0&&z>-41&&z<41,(x,z)=>bank(z),3);
    c.paint((x,z)=>Math.abs(x)>34.8&&Math.abs(x)<42&&z>-39&&z<32,
      (x,z)=>bank(z)+((Math.floor((z+41)/8)%3)+1)*0.97);
    const upperDrop=c.waterEdge(-4.5),lowerDrop=c.waterEdge(15);
    const waterAt=z=>z<upperDrop?11.18:z<lowerDrop?7.71:4.84;
    c.paint((x,z)=>z>-45&&z<48&&Math.abs(x)<(z>16?9.0+2.55*Math.exp(-((z-22)**2)/75):
      z<-27?9.0+2.3*Math.exp(-((z+35)**2)/54):9),(_,z)=>waterAt(z)-1.78,4,(_,z)=>waterAt(z));
    for(const s of SIDE) {
      gradedStair(c,s*14.1,-13.6,-7.7,high,mid,1.91);
      gradedStair(c,s*13.9,15.0,21.3,mid,low,1.93);
      gradedStair(c,s*15.0,36.5,43.1,low,c.y,1.92);
      for(const [i,z] of [-32.6,-19.4,2.4,23.9,35.5].entries())
        c.build(s*(i%2?24.3:23.0),z,5.11,4.83,-s*PI/2,inn,bank(z),{name:i%2?'清流の宿・青楓楼':'清流の二階旅館・蛍庵',index:i});
      for(const [i,z] of [-34,-27,-15,-9,-2,10,20,27,34].entries()) {
        const h=bank(z),x=s*(9.65+(i%3===0?0.65:0));
        if(Math.abs(z+20)<3.2||Math.abs(z-6.5)<8.2)continue;
        stoneBank(c,x,z,h-0.39,0.82+(i%3)*0.18,i);
        const F=c.frame(s*10.8,h,z,0);
        andon(F,0,0,0,0.68,i%3===0);
        c.reserve(s*10.5,z,1.0,0.98);
      }
      for(const [i,z] of [-36,-30,-23,-14,-6,1,9,17,25,32].entries()) {
        const x=s*(30.4+(i%2)*3.6),h=c.height(x,z);
        c.tree(x,z,i%3===1?'bamboo':'aomomiji',0.98+(i%4)*0.13,h);
      }
      for(const [i,z] of [-38.3,-26.4,-14.9,-0.9,13.0,26.2,33.1,39.3].entries()){
        if(Math.abs(z-6.7)<7.8)continue;
        const x=s*16.85,h=bank(z), F=c.frame(x,h,z,0);
        potFlowers(F,0,0,0.025,i);
        if(i%3===1) andon(F,0,0.94,0,0.72);
        if(i%3===2)rail(F,0,0.80,0,2.09,0.04);
        c.reserve(x,z+0.38,0.63,0.85,3);
      }
      riverDeck(c,s,6.7,mid,13.5);
      // Forested gorge shoulders rise independently above the inn terraces.
      for(const [i,z] of [-36.5,-27.5,-17.5,-7.5,2.5,12.5,23.5,33.5].entries()) {
        const x=s*(35.9+(i%3)*1.23), base=c.height(x,z), rise=3.1+(i%3)*1.15;
        const F=c.frame(x,base,z,0);
        for(let j=0;j<5;j++) {
          const h=rise-0.32*Math.abs(j-2);
          const dz=(j-2)*1.05, dx=s*(0.43*Math.abs(j-2));
          F.box(dx,h/2-0.03,dz,3.43, h,1.04,COBBLE[(i+j+2)%4]);
          F.box(dx,h-0.015,dz,3.46,0.26,1.06,['#697f48','#748946','#83954e'][j%3]);
        }
        c.tree(x,z,i%3===0?'bamboo':'aomomiji',1.02+(i%3)*0.13,base+rise+0.10);
        c.reserve(x,z,2.5,2.65,3);
      }
    }
    const bridge=A.buildVermilionBridge(c.wx-10.8,c.wz-20.2,c.wx+10.8,c.wz-20.2,high+0.062,2.12,4.27);
    c.bridge(bridge);
    cascade(c,-4.6,upperDrop,8.74,11.18,7.71);
    cascade(c,4.6,upperDrop,8.74,11.18,7.71);
    cascade(c,0,lowerDrop,17.48,7.71,4.84,true);
    // Split the main current around mossy boulders, clear of decks and stairs.
    for(const [i,x,z,water] of [[0,-2.5,20.4,4.84],[1,4.45,28.0,4.84],[2,0.2,33.0,4.84],
      [3,-5.3,-11.7,11.18],[4,4.6,-0.8,7.71]]) {
      const F=c.frame(x,water,z,0),h=0.68+(i%3)*0.38;
      F.box(0,h*0.24,0,1.34,0.88+h*0.55,1.73,'#747c78');
      F.box(0.20,h*0.78,-0.18,0.92,0.61,1.08,'#89918a');
      F.box(0.31,h+0.13,-0.21,0.58,0.12,0.76,'#7b8c52');
      for(const side of SIDE) {
        A.Scene.shoreFoam.push({x:c.wx+x+side*0.72,y:water+0.061,z:c.wz+z+0.11,dx:0,dz:1,size:0.64,mode:2,phase:i});
      }
    }
    for(const [z,y] of [[-24,11.18],[4,7.71],[24,4.84],[35,4.84]])
      c.attraction('fireflies',0,z,y,{width:6.8,length:14,count:12+2*Math.min(4,c.meta.tier-1)});
    c.features.highBridge=1;
  }

  function woodStack(F,x,y,z,scale=1) {
    for(let row=0;row<3;row++)for(let j=0;j<4-row;j++) {
      const px=x+(j-(3-row)*0.5)*0.25*scale,py=y+(row+0.5)*0.222*scale;
      F.box(px,py,z,0.229*scale,0.204*scale,(0.75+(j%2)*0.07)*scale,'#795039');
      F.box(px,py,z+0.425*scale,0.164*scale,0.159*scale,0.041*scale,'#c38a58');
      F.box(px,py,z+0.453*scale,0.072*scale,0.067*scale,0.017*scale,'#9d6b47');
    }
  }

  function potteryShelf(F,x,z,index) {
    for(const s of SIDE) F.box(x+s*0.94,1.15,z,0.12,2.22,0.44,'#744d33');
    F.box(x,1.14,z-0.22,1.92,2.03,0.083,'#5e4334');
    for(let row=0;row<4;row++) {
      const y=0.37+row*0.56;
      F.box(x,y,z,1.88,0.093,0.51,'#ad794b');
      for(let j=0;j<4;j++) jar(F,x-0.67+j*0.45,y+0.05,z+0.047,0.65,
        POTS[(j+row+index)%POTS.length],(j+row)%3!==0);
    }
  }

  function ceramicWorkshop(x,base,z,yaw,season,spec) {
    const y=base+0.72,F=A.makeFrame(x,y,z,yaw);
    const h=spec.tier>=4&&spec.index%3===1?5.18:4.49;
    // Open-front display workshop, with the work area visible below the eaves.
    F.box(0,0.11,0,7.81,0.22,6.04,'#8e7559');
    F.box(0,h/2,-2.72,7.83,h,0.23,'#e1ceb0');
    for(const s of SIDE) {
      F.box(s*3.84,h/2,-0.34,0.19,h,4.89,'#e1ceb0');
      for(let i=0;i<4;i++)F.box(s*3.95,h/2,-2.6+i*1.62,0.14,h,0.17,'#71503a');
      F.box(s*3.88,0.77,0,0.10,1.07,5.17,'#74523a');
      crystal(F,s*2.58,2.68,-2.57,1.39,1.35);
    }
    for(let i=0;i<16;i++)F.box((i-7.5)*0.48,0.25,0.83,0.46,0.12,4.66,'#9d744d');
    for(const u of [-3.69,-1.73,1.82,3.69])F.box(u,h/2,2.90,0.22,h,0.22,'#63442f');
    for(const u of [-3.08,2.95])for(let i=0;i<4;i++)F.box(u+(i-1.5)*0.24,1.64,2.90,0.09,2.34,0.14,'#895e3a');
    for(const y1 of [3.0,h-0.13]) F.box(0,y1,2.90,7.88,0.21,0.24,'#6a482f');
    awning(F,8.26,2.95,3.22);
    A.buildRoof(F,h,3.86,2.90,7,NAVY,season,{form:'kirizuma',eaveX:0.65,eaveZ:0.58,goldCaps:spec.tier>=4&&spec.index%3===1});
    for(let i=0;i<4;i++) F.box((i-1.5)*0.49,2.45,3.43,0.467,0.64,0.053,'#455378');
    potteryShelf(F,spec.index%2===0?-2.57:2.48,2.95,spec.index);
    woodStack(F,spec.index%2===0?2.74:-2.72,0.04,3.87,0.92);
    for(const [bx,bz,r,col] of [[-3.56,3.56,0.93,POTS[3]],[3.52,4.04,1.12,POTS[0]],[-2.24,4.12,0.81,POTS[4]]])
      jar(F,bx,0.035,bz,r,col);
    andon(F,-3.69,3.34,0.28,0.77);
    andon(F,3.58,3.29,0.26,0.75);
    F.box(-1.80,2.02,3.34,0.28,0.53,0.042,'#c59b75');
    for(let i=0;i<3;i++)F.box(-1.80,2.15-i*0.105,3.373,0.10,0.058,0.019,'#685341');
    recordBuilding(F,x,y,z,spec.name,'pottery','craft',spec.seed,h);
  }

  function kilnChamber(c,x,z,y,index) {
    const F=c.frame(x,y,z,0), rows=13, bw=0.60, bh=0.274;
    const width=6.4,depth=6.2;
    const maxY=3.73;
    for(let row=0;row<rows;row++) {
      const py=(row+0.5)*bh+0.07;
      const edgeX=width/2-Math.max(0,row-8)*0.36;
      const archLimit=py<1.43?1.18:py<2.78?1.18*Math.sqrt(1-((py-1.43)/1.35)**2):0;
      for(let j=-5;j<=5;j++) {
        const px=(j+(row%2)*0.42)*bw;
        if(Math.abs(px)>edgeX-0.13||Math.abs(px)<archLimit-0.03)continue;
        F.box(px,py,depth/2,bw-0.022,bh-0.014,0.43,BRICK[(j+row*3+20)%BRICK.length]);
      }
      for(let j=0;j<9;j++)for(const side of SIDE) {
        const pz=(j-4)*0.685+(row%2)*0.089;
        F.box(side*(edgeX-0.08),py,pz,0.35,bh-0.016,0.668,BRICK[(row+j*2+index)%BRICK.length]);
      }
      for(let j=-5;j<=5;j++) {
        const px=(j+(row%2)*0.42)*bw;
        if(Math.abs(px)>edgeX-0.13)continue;
        F.box(px,py,-depth/2,bw-0.02,bh-0.014,0.35,BRICK[(j+row+20)%BRICK.length]);
      }
    }
    // Radial bricks of the voussoir are brought forward from the wall.
    for(let j=0;j<=14;j++) {
      const a=j*PI/14;
      F.box(Math.cos(a)*1.30,1.45+Math.sin(a)*1.39,3.37,0.30,0.32,0.26,
        BRICK[(j+2)%BRICK.length],0,0,0,a-PI/2);
    }
    for(const side of SIDE) for(let row=0;row<5;row++)
      F.box(side*1.31,0.16+row*0.267,3.35,0.32,0.252,0.23,BRICK[(row+index)%5]);
    F.box(0,1.32,1.57,2.58,2.66,0.23,'#633a33');
    F.box(0,0.115,2.61,3.48,0.20,1.94,'#7c5845');
    F.box(0,0.257,2.96,1.85,0.103,0.88,'#a85136',0.65);
    for(let i=0;i<7;i++)
      F.box((i-3)*0.24,0.34+((i+1)%2)*0.066,2.83+(i%3)*0.15,0.19,0.18,0.32,
        ['#684638','#bb6037','#ee9954'][i%3],i%3===2?0.41:0,0.21*i);
    for(let i=0;i<5;i++) {
      const w=5.88-i*0.71, py=3.43+i*0.21;
      for(let j=0;j<8;j++)F.box(0,py,(j-3.5)*0.744,w,0.20,0.725,BRICK[(i+j+index)%5]);
    }
    const chimney=[index%2?0.65:-0.65,-1.44];
    for(let i=0;i<7;i++){
      const [u,v]=chimney,py=maxY+0.47+i*0.218;
      for(const s of SIDE) {
        F.box(u+s*0.40,py,v,0.22,0.202,0.99,BRICK[(i+index)%5]);
        F.box(u,py,v+s*0.38,0.63,0.201,0.23,BRICK[(i+2)%5]);
      }
    }
    const [fx,fy,fz]=F.pt(0,0.38,2.93);
    const [cx,cy,cz]=F.pt(chimney[0],maxY+1.96,chimney[1]);
    c.effects.push({kind:'scenicKiln',x:fx,y:fy,z:fz,smokeX:cx,smokeY:cy,smokeZ:cz,
      seed:(c.meta.seed+index*89)>>>0,tier:c.meta.tier});
    F.light(0,0.67,3.12,1,0.45,0.17,6,true,0,1.07);
    woodStack(F,-2.57,0.025,3.68,0.91);
    jar(F,2.52,0.04,3.48,1.45,'#b47955');
    jar(F,2.96,0.04,3.95,1.09,'#824e3e');
    c.reserve(x,z,3.36,3.18);
    c.features.kilns++;
  }

  function plankBridge(c,x1,x2,z,y) {
    const count=15,width=2.75,dist=x2-x1;
    const d={x1:c.wx+x1,z1:c.wz+z,x2:c.wx+x2,z2:c.wz+z,deckY:y,endDeckY:y,archH:0.28,width};
    for(let i=0;i<=count;i++) {
      const u=i/count,h=A.bridgeDeckHeight(d,u),pitch=A.bridgePitch(d,u,dist);
      A.addBridgeDeck(lerp(d.x1,d.x2,u),h,d.z1,width,0.18,dist/count*1.04/Math.cos(pitch),
        ['#a47450','#b88355','#c79765'][i%3],PI/2,pitch);
      if(i%5===0) for(const s of SIDE)
        A.addBox(lerp(d.x1,d.x2,u),h-0.22,d.z1+s*1.19,0.18,0.69,0.19,'#704e35');
    }
    c.bridge(d);
  }

  function turningYard(c,x,z,y,side,index) {
    const F=c.frame(x,y,z,side*PI/2);
    round(F,0,0.30,0,0.53,0.57,'#735239');
    round(F,0,0.60,0,0.55,0.12,'#a77b52');
    const [wx,wy,wz]=F.pt(0,0.69,0);
    c.effects.push({kind:'scenicWheel',x:wx,y:wy,z:wz,seed:(c.meta.seed+index)>>>0,tier:c.meta.tier});
    const [px,py,pz]=F.pt(0,0.04,-0.82);
    c.actor(px,py,pz,side*PI/2,'potter',index);
    round(F,0.79,0.26,0.58,0.41,0.46,'#81938c');
    round(F,0.79,0.49,0.58,0.334,0.041,'#56a0aa');
    jar(F,-0.84,0.06,0.43,0.74,'#ab7353');
    jar(F,-0.87,0.06,0.96,0.75,'#55768b');
    c.reserve(x,z,1.1,1.13);
  }

  function kilnHill(c) {
    const step=2.68;
    const tiers=[-24,-13,-2,9,20].map((z,i)=>({z,y:6.09+(5-i)*step}));
    const level=z=>tiers.find(t=>z<t.z)?.y??6.09;
    // Use a single continuous flight axis, with landings at every shop terrace.
    c.paint((x,z)=>Math.abs(x)<36&&z>-39&&z<42,(x,z)=>level(z),3);
    c.paint((x,z)=>Math.abs(x)>34.5&&Math.abs(x)<43&&Math.abs(z)<39,(x,z)=>level(z)+1.16);
    const waterTiers=tiers.map(t=>({...t,z:c.waterEdge(t.z)}));
    const waterLevel=z=>(waterTiers.find(t=>z<t.z)?.y??6.09)-1.45;
    c.paint((x,z)=>z>-44&&z<47&&Math.abs(x-32.25)<(z<-34?3.35:2.5+1.28*
      Math.max(...waterTiers.map(t=>z>=t.z?Math.exp(-((z-t.z-1.8)**2)/8):0))),
      (_,z)=>waterLevel(z)-1.8,4,(_,z)=>waterLevel(z));
    for(const {z,y} of tiers) {
      gradedStair(c,0,z-1.14,z+5.82,y,y-step,2.31);
      cascade(c,32.25,c.waterEdge(z),3.68,y-1.45,y-step-1.45);
      for(const s of SIDE)for(const x of [4.2,8.5,15.1,25.8])
        stoneBank(c,s*x,z+0.27,y-0.24,0.86,s>0?1:0);
    }
    for(const [i,z] of [-28.3,-17.4,-6.2,4.8,15.9].entries()) {
      kilnChamber(c,-9.3,z,level(z),i);
      if(i<4) {
        const F=c.frame(-9.3,level(z)-2.60,z+5.44,0);
        for(let k=0;k<5;k++)F.box(0,0.76+k*0.56,-0.78+k*0.31,2.02,0.54,0.68,BRICK[(k+i)%5]);
      }
    }
    for(const s of SIDE) for(const [i,z] of [-33.5,-21.1,-9.9,1.1,12.0,23.5,34.0].entries()) {
      const x=s*(i%2?21.96:20.40);
      c.build(x,z,5.11,4.76,-s*PI/2,ceramicWorkshop,level(z),
        {name:`${['藍釉工房','赤土の器店','松影の陶房'][i%3]}・${s<0?'西坂':'東坂'}`,index:i});
    }
    for(const [i,z] of [-32,-10.1,1.4,12.4,24.1,35.8].entries()) {
      turningYard(c,10.23,z,level(z),-1,i);
      if(i<=2)turningYard(c,-15.35,z+5.1,level(z+5.1),1,i+7);
    }
    for(const z of [-9,12.5,34.6])plankBridge(c,29.15,35.70,z,level(z)+0.057);
    for(const s of SIDE)for(const [i,z] of [-32.7,-24.1,-14.9,-5.9,3.7,12.7,23.3,32.1].entries()) {
      const x=s*(s>0?39.4+(i%2)*1.7:32.2+(i%2)*3.1);
      c.tree(x,z,i%3===1?'pine':'maple',0.96+(i%3)*0.17,c.height(x,z));
    }
    for(const [i,z] of [-31.5,-21.5,-10.6,0.4,11.7,22.6,32.0].entries()) {
      const side=i%2===0?1:-1,x=side*3.78;
      const F=c.frame(x,level(z),z,0);
      if(i%3===0)potFlowers(F,0,0,0,i);else andon(F,0,0,0,0.98);
      c.reserve(x,z,0.52,0.54);
      const secondX=-side*5.38,F2=c.frame(secondX,level(z),z+1.33,0);
      stoneBank(c,secondX-0.68,z+1.34,level(z)+0.16,0.80,i);
      for(let j=0;j<6;j++) {
        const bx=Math.cos(j*2.4)*0.51,bz=Math.sin(j*2.4)*0.64;
        F2.box(bx,0.16+j%3*0.10,bz,0.57,0.34+j%3*0.15,0.58,
          ['#788047','#9a9c4e','#6d804c'][j%3]);
      }
      c.reserve(secondX,z+1.33,1.12,0.95,1);
    }
    for(const [i,z] of [-35.7,-25.6,-15.7,-4.25,5.3,16.9,28.3,36.4].entries()){
      const x=-27.9, h=level(z), F=c.frame(x,h,z,0);
      if(i%2===0) {
        for(let j=0;j<3;j++)jar(F,0.22*Math.sin(j*2),0.045,-0.67+j*0.68,0.87+j*0.16,POTS[(i+j)%POTS.length]);
        andon(F,0,1.1,0,0.72);
      } else {
        rail(F,0,-0.75,0,1.35,0.025);
        potFlowers(F,-0.56,0.37,0.032,i);
      }
      c.reserve(x,z,0.97,1.44,3);
    }
    c.features.workshops=c.buildings.length;
  }

  function buildWillow(x,y,z,scale,seed) {
    const F=A.makeFrame(x,y,z,0,scale);
    const leaves=['#427f36','#568d38','#68a143','#78b046','#89b64e'];
    F.box(0,0.19,0,0.99,0.37,0.88,'#67503a');
    F.box(0,1.70,0,0.49,3.2,0.54,'#79533a',0,0,0,-0.061);
    for(const side of SIDE) {
      F.box(side*0.35,2.99,0.10,0.31,1.58,0.33,'#866047',0,0,0,-side*0.57);
      F.box(side*0.36,0.21,0.32,0.49,0.34,0.27,'#725034',0,side*0.38);
    }
    for(let i=0;i<31;i++) {
      const a=i*2.39996,r=0.30+Math.sqrt(i/31)*1.55,dx=Math.sin(a)*r,dz=Math.cos(a)*r;
      const top=4.75-r*0.49+hash3(i,seed,3)*0.45,fall=1.37+hash3(i,seed,11)*1.48;
      F.box(dx,top,dz,0.69,0.53,0.66,leaves[i%5],0,i*0.6);
      if(i>7) for(let j=0;j<3;j++) {
        const h=fall*(0.36-j*0.029),pa=j*0.068;
        F.box(dx+Math.sin(a)*pa,top-fall*(j+0.58)/3,dz+Math.cos(a)*pa,
          0.22-j*0.037,h,0.245-j*0.04,leaves[(i+j)%5],0,i+j*0.28,0.04,-0.057*j);
      }
    }
    F.collider(0.39,0.39,0.12);
    A.Scene.treePlots.push({x,z,r:2.3*scale});
  }

  const builders={sake_canal:beerCanal,firefly_kawadoko:fireflyGorge,kiln_hillside:kilnHill};

  H.ScenicDistricts={themes,builders,buildWillow};
})();
