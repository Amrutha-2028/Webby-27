// The mascot: the logo head on shoulders, with a mouth driven by lip-sync cues.
const GP={H1:"M121 58C116 33 94 16 66 21c-6 1-6 8 0 9 17 4 27 15 28 34Z",H2:"M160 50C158 22 138 3 108 5c-6 0-7 7-1 9 17 7 25 19 25 37Z",
E1:"M107 68C94 58 78 60 68 72c8 13 24 16 40 11Z",E2:"M168 64c12-11 25-11 33-2-5 13-18 19-33 17Z",
HEAD:"M101 74c0-21 14-33 36-33s36 11 36 32c0 12-3 20-6 30-3 14-12 22-28 22s-26-8-30-21c-4-11-8-18-8-30Z",
TUFT:"M122 46c2-11 12-15 20-10 7-5 15 0 15 8 0 9-9 16-18 15-10 0-18-5-17-13Z",BEARD:"M126 116c0 17 5 26 15 32 9-7 13-17 13-32Z",
SN:"M132 98h17c3 0 4 3 2 5l-7 6a5 5 0 0 1-7 0l-7-6c-2-2-1-5 2-5Z",
BODY:"M96 214C94 176 104 150 118 128L160 128C174 146 190 172 192 214Z"};
const INK='#17113f',COAT='#fff',C2='#c9bff5',HORN='#8d7df2',NOSE='#c3b6f3';
const VIS={X:[8,0,1],A:[7,.4,0],B:[9,4,0],C:[9,8.5,0],D:[10.5,13,0],E:[7.5,9.5,0],F:[4.5,6.5,0],G:[7.5,4,0],H:[8.5,9,0]};
function mouthAt(t){const v=[0,0,0];let n=0;for(let k=-2;k<=2;k++){const u=t+k*.018;const c=MOUTH.find(m=>u>=m.start&&u<m.end)||{value:'X'};const s=VIS[c.value]||VIS.X;for(let i=0;i<3;i++)v[i]+=s[i];n++}v[1]*=1.22;return v.map(x=>x/n)}
function goatSVG(t,o){ // o:{tilt,brow,look:[x,y],blink,bob,ear,wave,smile}
 let [w,h,sm]=mouthAt(t);const cx=140.5,y0=114.5,j=h*.62,ol=(d,x='')=>`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round" ${x}/>`;
 const ear1=`transform="rotate(${o.ear||0} 106 72)"`,ear2=`transform="rotate(${-(o.ear||0)} 168 70)"`;
 const beard=`transform="translate(0 ${j})"`,muz=`<ellipse cx="140" cy="${107+j*.45}" rx="25" ry="${18+j*.55}" fill="${NOSE}"/>`;
 const bl=Math.max(.06,1-(o.blink||0));
 const eye=x=>`<g transform="translate(${x} 77) scale(1 ${bl})"><ellipse rx="9.500" ry="11.500" fill="${INK}"/><circle cx="${3+(o.look?.[0]||0)*2.4}" cy="${-4.5+(o.look?.[1]||0)*2.4}" r="3.700" fill="#fff"/><circle cx="${-2.5+(o.look?.[0]||0)*1.6}" cy="${4.5+(o.look?.[1]||0)*1.6}" r="1.600" fill="#fff" opacity=".8"/></g>`;
 const br=o.brow||0,brow=(x,s)=>`<path d="M${x-8} ${61-br*5+s*1.5}q8 ${-5-br*2} 16 ${-s*3}" fill="none" stroke="${INK}" stroke-width="3.200" stroke-linecap="round" opacity="${.25+.75*Math.min(1,Math.abs(br))}"/>`;
 const mouth=h<.9?`<path d="M129 114.500q6 ${6*sm+1} 11.500 0 6 ${6*sm+1} 11.500 0" fill="none" stroke="${INK}" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`
 :`<clipPath id="mc"><path d="M${cx-w} ${y0}Q${cx} ${y0-2.5} ${cx+w} ${y0}Q${cx+w*.95} ${y0+h*1.25} ${cx} ${y0+h*1.3}Q${cx-w*.95} ${y0+h*1.25} ${cx-w} ${y0}Z"/></clipPath><g clip-path="url(#mc)"><rect x="120" y="105" width="42" height="40" fill="#2a1146"/><ellipse cx="${cx}" cy="${y0+h*1.35}" rx="${w*.8}" ry="${h*.55}" fill="#ff6b7d"/><rect x="${cx-w*.62}" y="${y0-4}" width="${w*1.24}" height="6.200" rx="1.500" fill="#fff"/></g><path d="M${cx-w} ${y0}Q${cx} ${y0-2.5} ${cx+w} ${y0}Q${cx+w*.95} ${y0+h*1.25} ${cx} ${y0+h*1.3}Q${cx-w*.95} ${y0+h*1.25} ${cx-w} ${y0}Z" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/>`;
 const HT=`transform="translate(${o.shake||0} ${o.bob||0}) rotate(${o.tilt||0} 140 130)"`;
 const u=o.wave||0,hx=196+4*Math.sin(t*7)*u,hy=228-96*u;
 // raised foreleg: a bent arm drawn as one thick stroke with a dark hoof on the end
 const arm=`M166 196Q${190} ${206-10*u} ${hx} ${hy+22}L${hx+1} ${hy+8}`,hf=`M${hx-12} ${hy+6}L${hx-10} ${hy-12}Q${hx} ${hy-18} ${hx+12} ${hy-12}L${hx+14} ${hy+6}Z`;
 const hoof=u>.02?`<path d="${arm}" fill="none" stroke="${INK}" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/><path d="${hf}" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${arm}" fill="none" stroke="${COAT}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M150 178Q172 172 182 184L176 206 168 214H146Z" fill="${COAT}"/><path d="${hf}" fill="#6a58d6"/><path d="M${hx+1} ${hy-15}V${hy-3}" stroke="${INK}" stroke-width="3"/>`:'';
 return `<svg viewBox="48 -10 190 224" width="100%" height="100%">
 ${ol(GP.BODY)}<g ${HT}>${ol(GP.H1)}${ol(GP.H2)}${ol(GP.E1,ear1)}${ol(GP.E2,ear2)}${ol(GP.BEARD,beard)}${ol(GP.HEAD)}${ol(GP.TUFT)}<ellipse cx="140" cy="${107+j*.45}" rx="25" ry="${18+j*.55}" fill="${INK}" stroke="${INK}" stroke-width="9"/></g>
 <path d="${GP.BODY}" fill="${COAT}"/><path d="M118 128C112 150 128 172 146 172S172 150 160 128Z" fill="${C2}"/>
 <g ${HT}><path d="${GP.H1}${GP.H2}" fill="${HORN}"/><path d="M104 27l-6 9M117 41l-9 5M141 17l-7 9M154 33l-10 5" stroke="#6a58d6" stroke-width="3" stroke-linecap="round"/><path d="${GP.E1}" fill="${C2}" ${ear1}/><path d="${GP.E2}" fill="${C2}" ${ear2}/>
 <path d="${GP.BEARD}" fill="${COAT}" ${beard}/><path d="${GP.HEAD}" fill="${COAT}"/><path d="${GP.TUFT}" fill="${COAT}"/>${muz}${mouth}<path d="${GP.SN}" fill="${INK}"/>${eye(119)}${eye(156)}${brow(118,1)}${brow(157,-1)}</g>${hoof}</svg>`}
