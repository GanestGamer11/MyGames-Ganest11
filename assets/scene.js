// Paisagem em resolução nativa de 480 x 96 pixels.
(() => {
  const ctx = document.querySelector('canvas').getContext('2d');
  let seed = 731;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 90);
  ['#211645','#532e92','#a354c4','#f181aa','#ffb986'].forEach((c,i) => sky.addColorStop(i/4,c));
  rect(0,0,480,96,sky);
  const glow = ctx.createRadialGradient(341,40,12,341,40,87);
  glow.addColorStop(0,'#ff9893');
  glow.addColorStop(1,'#ff6fa000');
  rect(0,0,480,96,glow);
  for (let i=0;i<188;i++) {
    const x=random()*480,y=random()*51;
    rect(x,y,1,1,'#ffddffc0');
    if(i%16===0) {
      rect(x-1,y,3,1,'#ffe4ff99');
      rect(x,y-1,1,3,'#ffe4ff99');
    }
  }
  for (let y=-18;y<=18;y++) {
    const w=Math.round(Math.sqrt(334-y*y));
    rect(341-w,40+y,2*w+1,1,y<5?'#fff2cb':'#ffdeb2');
  }
  for(let i=0;i<34;i++) {
    const x=random()*500,y=18+random()*48;
    if(x>300 && x<370 && y<44) continue;
    for(let j=0;j<8;j++) {
      const h=random()*5;
      rect(x+random()*30-15,y-h,6+random()*18,h+1,'#ff9cc530');
    }
    rect(x-20,y+2,random()*50+10,1,'#ffccbc80');
  }
  function pine(x,y,h,color) {
    rect(x,y-h,1,h,color);
    for(let i=3;i<h-1;i++) {
      const w=Math.floor(i*.21*(.65+random()*.6));
      rect(x-w,y-h+i,2*w+1,1,color);
    }
  }
  function ridge(points, color, trees=0) {
    let noise=0;
    for(let i=1;i<points.length;i++) {
      const [x0,y0]=points[i-1], [x1,y1]=points[i];
      for(let x=x0;x<x1;x++) {
        noise=noise*.83+random()*2-1;
        const y=Math.round(y0+(y1-y0)*(x-x0)/(x1-x0)+noise);
        rect(x,y,1,100,color);
        if(trees && random()<.4) pine(x,y+2,4+random()*trees,color);
      }
    }
  }
  ridge([[0,55],[130,48],[208,64],[247,47],[258,54],[271,50],[313,66],[338,61],[354,63],[399,47],[480,58]],'#854797');
  ridge([[0,65],[211,66],[231,57],[248,64],[263,59],[296,72],[325,68],[347,75],[390,57],[408,51],[444,66],[480,47]],'#573580');
  // Torres e janelas acesas sobre a serra.
  const stone='#382460',shade='#241843';
  function tower(x,base,w,h,tip) {
    const y=base-h;
    rect(x,y,w,h,stone);
    rect(x+w*.6,y,w*.4,h,shade);
    rect(x-1,y,w+2,2,shade);
    for(let i=0;i<tip;i++) {
      const half=Math.floor((w/2+1)*(i/tip)**1.5);
      rect(x+w/2-half,y-tip+i,2*half+1,1,shade);
    }
    if(tip>10) {
      rect(x+w/2,y-tip-4,1,6,stone);
      rect(x+w/2+1,y-tip-4,5,2,'#ff798b');
      rect(x+w/2+5,y-tip-3,3,1,'#ff798b');
    }
    for(let j=4;j<h-2;j+=6)
      for(let i=1;i<w;i+=3) rect(x+i,y+j,1,2,random()<.5?'#ffc680':shade);
  }
  tower(381,60,8,27,13);
  tower(392,59,6,20,10);
  tower(371,62,6,18,8);
  tower(378,61,6,16,8);
  tower(387,60,6,11,6);
  tower(400,60,4,12,7);
  tower(365,65,4,12,5);
  ridge([[0,80],[200,69],[245,75],[284,69],[311,81],[338,78],[355,68],[368,58],[382,54],[403,57],[415,64],[452,59],[480,55]],stone);
  ridge([[0,72],[188,77],[225,69],[256,80],[290,88],[311,86],[328,96],[362,83],[387,80],[422,63],[446,71],[480,51]],'#221841',10);
  const ink='#100e24';
  for(const [x,y,h] of [[469,84,77],[455,76,46],[438,80,37],[227,90,39],[241,89,28],[262,91,23],[400,91,30],[415,90,36]]) pine(x,y,h,ink);
  ridge([[0,79],[205,76],[236,82],[266,80],[307,94],[343,102],[381,95],[424,78],[480,63]],ink,7);
  // Gato de cachecol no penhasco.
  for(let x=248;x<312;x++) {
    const y=78+Math.floor((310-x)/19)+Math.floor(random()*2);
    rect(x,y,1,20,ink);
    rect(x,y,1,random()*2,'#673979');
    if(random()<.35) rect(x,y-2,1,3,'#39234e');
  }
  rect(303,84,12,5,ink);
  const sprite=[
    '     #      # ',
    '     ##    ## ',
    '     ######## ',
    '     ######## ',
    '     #####y#y ',
    '      ####### ',
    '    rrrrrrrr  ',
    '  rr  #####   ',
    'rr   ######   ',
    '    #######   ',
    '   ########   ',
    '   #########  ',
    '#  #########  ',
    '## ########## ',
    ' ###########  '];
  sprite.forEach((row,y)=>[...row].forEach((c,x)=>{
    if(c!==' ') rect(283+x,64+y,1,1,({r:'#ff557d',y:'#ffdb88','#':ink})[c]);
  }));
})();
