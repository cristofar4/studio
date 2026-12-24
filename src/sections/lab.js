import gsap from 'gsap'
import { $, $$, calm, img } from '../lib.js'
const LOOKS = ['Clean', 'Dots', 'Two ink', 'Rush', 'Split', 'Misprint', 'Melt'], SAMPLES = ['l-blonde', 'w-afro', 'l-paint', 'l-collar']
const FS = `precision highp float;uniform sampler2D t;uniform float ia,mode,amt;uniform vec2 lv;varying vec2 v;
const float A=.8;
vec2 fit(vec2 p){p.y=1.-p.y;if(ia>A)p.x=(p.x-.5)*A/ia+.5;else p.y=(p.y-.5)*ia/A+(.5-(.5-ia/A*.5)*.35);return p;}
vec3 S(vec2 p){return texture2D(t,clamp(fit(p),.002,.998)).rgb;}
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
float N(vec3 c){return clamp((L(c)-lv.x)/(lv.y-lv.x),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
vec3 sm(vec2 p,float r){return (S(p)*2.+S(p+vec2(r,0))+S(p-vec2(r,0))+S(p+vec2(0,r))+S(p-vec2(0,r)))/6.;}
void main(){vec2 p=v;vec3 o=S(p),c=o;vec2 q=vec2(p.x*A,p.y);
if(mode<.5){vec3 b=sm(p,.006);c=o+(o-b)*.7;c=mix(vec3(L(c)),c,1.32);c=mix(c,c*c*(3.-2.*c),.55);c*=vec3(1.01,.985,.94);}
else if(mode<1.5){float n=78.;mat2 r=mat2(.7071,-.7071,.7071,.7071);vec2 g=r*q*n,cl=floor(g)+.5;vec2 b=(cl*r)/n;b.x/=A;float l=pow(N(sm(b,.005)),.8);float d=length(g-cl);float a=smoothstep(.05,-.05,d-sqrt(1.-l)*.73);c=mix(vec3(1.,.30,.11),vec3(.08,.07,.07),a);c=mix(c,vec3(.98,.95,.9),smoothstep(.62,.72,l)*(1.-a));}
else if(mode<2.5){float l=N(o);c=mix(vec3(.10,.13,.66),vec3(1.,.42,.55),smoothstep(0.,.55,l));c=mix(c,vec3(1.,.95,.72),smoothstep(.5,1.,l));}
else if(mode<3.5){vec2 m=(p-vec2(.5,.56))/vec2(.24,.36);float k=smoothstep(.75,1.7,length(m));vec3 s=vec3(0);float w=0.;float j=h(gl_FragCoord.xy)-.5;for(int i=0;i<28;i++){float f=(float(i)+j-13.5)/13.5;float g=1.-abs(f)*.7;s+=S(p+vec2(f*.26*k,f*.012*k))*g;w+=g;}c=s/w;c=mix(vec3(L(c)),c,1.12);}
else if(mode<4.5){vec2 g=vec2(.024/A,.024);vec2 cell=step(.5,p);vec2 f=abs(p-.5);float gap=step(g.x*.5,f.x)*step(g.y*.5,f.y);vec2 off=vec2(cell.x-.5,cell.y-.5);vec2 z=(p-.5)*(cell.x==cell.y?.8:1.)+.5+off*vec2(-.05,.06)*(cell.x==cell.y?1.:-1.);c=S(z);if(cell.x==cell.y){float l=L(c);c=vec3(l*l*(3.-2.*l));}else c=mix(vec3(L(c)),c,1.3);c=mix(vec3(.96,.95,.93),c,gap);}
else if(mode<5.5){float r=S(p+vec2(.022,.006)).r,g=S(p+vec2(-.004,-.012)).g,b=S(p+vec2(-.024,.010)).b;c=vec3(r,g,b);c=smoothstep(.04,.94,c);c=floor(c*7.+.5+(h(gl_FragCoord.xy)-.5)*.9)/7.;c*=vec3(1.,.97,.9);}
else{float y=.40+.045*sin(p.x*9.)+.03*sin(p.x*23.+1.);if(p.y<y){float d=y-p.y;vec2 u=vec2(p.x+sin(d*14.+p.x*6.)*.05*d*2.5,y+.012*sin(d*30.));c=S(u);c=mix(c,c*1.08,.5);}}
gl_FragColor=vec4(mix(o,clamp(c,0.,1.),amt),1.);}`
export function initLab() {
  const out = $('#lab'), msg = $('#labmsg'), x2 = out.getContext('2d'), g = Object.assign(document.createElement('canvas'), { width: 1000, height: 1250 }), gl = g.getContext('webgl', { preserveDrawingBuffer: true })
  if (!gl) { msg.textContent = 'This browser has WebGL switched off, so the editor cannot run here.'; return }
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o }
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0)
  const U = n => gl.getUniformLocation(pr, n), u = { ia: U('ia'), mode: U('mode'), amt: U('amt'), lv: U('lv') }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());[[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b))
  let mode = 1, s = 0, ready = false; const amt = $('#amt'), wipe = { v: 1 }
  const render = (w, h, m, a) => { if (g.width !== w || g.height !== h) { g.width = w; g.height = h } gl.viewport(0, 0, w, h); gl.uniform1f(u.mode, m); gl.uniform1f(u.amt, a); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  const show = (a = amt.value / 100) => { if (!ready) return; render(1000, 1250, mode, a); x2.drawImage(g, 0, 0) }
  $('#doors').innerHTML = LOOKS.map((n, i) => `<button class="door" type="button" role="radio" aria-checked="${i === mode}" tabindex="${i === mode ? 0 : -1}"><canvas width="320" height="400"></canvas><span>${n}</span></button>`).join('')
  const doors = $$('.door')
  const thumbs = () => doors.forEach((d, i) => { render(320, 400, i, 1); $('canvas', d).getContext('2d').drawImage(g, 0, 0) })
  // Darkest and lightest 3% of the photo, so the ink effects suit night shots and snow alike
  const levels = c => {
    const s = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }).getContext('2d'); s.drawImage(c, 0, 0, 64, 64)
    const d = s.getImageData(0, 0, 64, 64).data, l = []; for (let i = 0; i < d.length; i += 4) l.push((d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255)
    l.sort((a, b) => a - b); const lo = l[123], hi = Math.max(l[3972], lo + .15); gl.uniform2f(u.lv, lo, hi)
  }
  const load = im => { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 2048 / Math.max(w, h)), c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.uniform1f(u.ia, c.width / c.height); levels(c); ready = true; thumbs(); show() }
  const sample = () => { const im = new Image(); im.onload = () => load(im); im.src = img(SAMPLES[s]) }
  const pick = (i, focus) => {
    mode = i; doors.forEach((d, k) => { d.setAttribute('aria-checked', k === i); d.tabIndex = k === i ? 0 : -1 }); if (focus) doors[i].focus()
    if (calm) return show(); wipe.v = 0; gsap.to(wipe, { v: 1, duration: .7, ease: 'power3.out', overwrite: true, onUpdate: () => show(wipe.v * amt.value / 100) })
  }
  doors.forEach((d, i) => { d.addEventListener('click', () => pick(i)); d.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); pick((i + k + LOOKS.length) % LOOKS.length, true) } }) })
  amt.addEventListener('input', () => show())
  const own = async f => {
    if (!f) return; if (!f.type.startsWith('image/')) return msg.textContent = 'That file is not a photo. Try a JPG or PNG.'
    const url = URL.createObjectURL(f), im = new Image()
    im.onload = () => { load(im); URL.revokeObjectURL(url); msg.textContent = 'That is your photo. Now open a door.' }
    im.onerror = () => { URL.revokeObjectURL(url); msg.textContent = 'This browser cannot open that photo. Try a JPG or PNG.' }; im.src = url
  }
  $('#file').addEventListener('change', e => { own(e.target.files[0]); e.target.value = '' })
  const drop = $('#drop');['dragover', 'dragleave', 'drop'].forEach(n => drop.addEventListener(n, e => { e.preventDefault(); drop.classList.toggle('over', n === 'dragover'); if (n === 'drop') own(e.dataTransfer.files[0]) }))
  $('#swap').addEventListener('click', () => { s = (s + 1) % SAMPLES.length; sample(); msg.textContent = '' })
  $('#save').addEventListener('click', () => { if (!ready) return; render(1600, 2000, mode, amt.value / 100); g.toBlob(b => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: `afters-${LOOKS[mode].toLowerCase().replace(' ', '-')}.jpg` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); msg.textContent = 'Saved to your downloads.' }, 'image/jpeg', .92) })
  const cmp = $('#cmp'); cmp.addEventListener('pointerdown', () => show(0));['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup'].forEach(n => cmp.addEventListener(n, () => show()))
  cmp.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') show(0) }); cmp.addEventListener('contextmenu', e => e.preventDefault())
  sample()
}
