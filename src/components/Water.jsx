import { useEffect, useRef } from 'react'
import { sunk } from '../lib/useIntro.js'

const RIPPLES = 6

const vertex = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'

// The water is soft, so it does not need every pixel of a large screen or more than 60 pictures a second.
const MAX_PIXELS = 1.5e6
const FRAME = 15

// Night sky, a horizon, and water that mirrors the logo and catches its light.
const fragment = `
precision highp float;
uniform vec2 size;        // canvas pixels
uniform float time;
uniform float horizon;    // pixels from the bottom
uniform vec4 logoBox;     // left, bottom, width, height
uniform sampler2D logo;
uniform vec3 drops[${RIPPLES}]; // x, y, age in seconds (negative = unused)

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
}

void main(){
  vec2 p=gl_FragCoord.xy;
  float H=size.y;
  vec3 deep=vec3(.020,.086,.122), mist=vec3(.055,.180,.235), moon=vec3(.80,.94,.97);
  float lightX=logoBox.x+logoBox.z*.5;
  vec3 c;

  if(p.y>horizon){
    float up=(p.y-horizon)/H;
    c=mix(mist,deep,smoothstep(0.,.42,up));
    vec2 g=(p-vec2(lightX,logoBox.y+logoBox.w*.45))/H;
    c+=moon*.085*exp(-dot(g,g)*9.);
    vec2 cell=floor(p/(H*.035));
    vec2 at=(cell+.2+.6*vec2(hash(cell),hash(cell+7.)))*H*.035;
    c+=moon*step(.93,hash(cell+3.))*smoothstep(H*.0016,0.,distance(p,at))*.55*smoothstep(.05,.3,up);
  } else {
    float d=(horizon-p.y)/H;
    float z=1./(d+.045);
    vec2 w=vec2((p.x-lightX)/H*z*2.2, z*1.6);
    float a=noise(w*vec2(1.,1.5)+vec2(time*.10,time*.42));
    float b=noise(w*vec2(2.3,3.6)+vec2(-time*.16,time*.60));
    float swell=a*.62+b*.38;
    vec2 slope=vec2(a-.5,b-.5);

    for(int i=0;i<${RIPPLES};i++){
      float age=drops[i].z;
      if(age<0.) continue;
      vec2 r=(p-drops[i].xy)/H; r.y*=2.6;
      float dist=length(r), ring=dist-age*.16;
      float wave=sin(ring*110.)*exp(-ring*ring*420.)*exp(-age*1.5);
      slope+=wave*.55*normalize(r+1e-4);
      swell+=wave*.22;
    }

    c=mix(mist,deep,smoothstep(0.,.30,d));
    c+=moon*.022*(swell-.5)*smoothstep(.6,.05,d);

    // moon path
    float x=(p.x-lightX)/H, spread=.07+d*.42;
    // on tall screens the text sits on the water, so the light ends sooner
    float clear=size.x<size.y ? smoothstep(.26,.13,d) : 1.;
    float path=exp(-x*x/(spread*spread))*clear;
    c+=moon*path*smoothstep(.54,.80,swell)*mix(.62,.14,smoothstep(0.,.5,d));

    // mirrored logo
    vec2 m=vec2(p.x+slope.x*H*(.012+d*.10), horizon+(horizon-p.y)*1.15+slope.y*H*(.01+d*.10));
    vec2 uv=(m-logoBox.xy)/logoBox.zw;
    if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
      vec4 l=texture2D(logo,vec2(uv.x,1.-uv.y));
      c=mix(c,l.rgb*vec3(.66,.86,.93),l.a*.44*smoothstep(.46,.02,d)*clear);
    }
  }
  // dissolve into the page
  c=mix(deep,c,smoothstep(0.,H*.16,p.y));
  c+=(hash(p+fract(time))-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`

async function start(canvas, logoImg, progress) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  // Asking for the result too early freezes the page until the graphics chip is done.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise(requestAnimationFrame)
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Water shader:', gl.getProgramInfoLog(program))
    return null
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  const u = (name) => gl.getUniformLocation(program, name)
  const at = { size: u('size'), time: u('time'), horizon: u('horizon'), box: u('logoBox'), drops: u('drops') }

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, logoImg)
  for (const [key, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, key, value)

  const drops = Array.from({ length: RIPPLES }, () => ({ x: 0, y: 0, born: -Infinity }))
  let scale = 1
  let time = 8
  let nextDrop = 0
  let lastSplash = 0
  let rest = { x: 0, bottom: 0, w: 0, h: 0 } // where the logo sits once it has risen, in canvas pixels

  return {
    measure() {
      const box = canvas.getBoundingClientRect()
      const l = logoImg.getBoundingClientRect()
      scale = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(MAX_PIXELS / (box.width * box.height)))
      canvas.width = Math.round(box.width * scale)
      canvas.height = Math.round(box.height * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at.size, canvas.width, canvas.height)
      const h = l.height * scale
      rest = { x: (l.left - box.left) * scale, bottom: (box.bottom - l.bottom) * scale + sunk(progress.get()) * h, w: l.width * scale, h }
      gl.uniform1f(at.horizon, rest.bottom - h * 0.06)
    },
    ripple(x, y) {
      drops[nextDrop] = { x, y, born: time }
      nextDrop = (nextDrop + 1) % RIPPLES
    },
    drop(clientX, clientY) {
      const box = canvas.getBoundingClientRect()
      this.ripple((clientX - box.left) * scale, (box.bottom - clientY) * scale)
    },
    draw(seconds) {
      time += seconds
      const p = progress.get()
      gl.uniform4f(at.box, rest.x, rest.bottom - sunk(p) * rest.h, rest.w, rest.h)
      // The logo stirs the water while it comes up
      if (p > 0.05 && p < 0.9 && time - lastSplash > 0.28) {
        lastSplash = time
        this.ripple(rest.x + rest.w * (0.2 + 0.6 * Math.random()), rest.bottom - rest.h * 0.12)
      }
      gl.uniform1f(at.time, time)
      gl.uniform3fv(at.drops, drops.flatMap((d) => [d.x, d.y, time - d.born < 5 ? time - d.born : -1]))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    stop: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}

// Draws the water behind the welcome section. Without WebGL the CSS gradient on .hero stays visible.
export function Water({ logoRef, progress }) {
  const host = useRef(null)

  useEffect(() => {
    const logoImg = logoRef.current
    const hero = host.current.parentElement
    // A new canvas per mount, because a lost WebGL context cannot be reused.
    const canvas = document.createElement('canvas')
    host.current.append(canvas)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let water = null
    let frame = 0
    let last = 0
    let visible = true
    let gone = false

    const tick = (now) => {
      frame = 0
      if (now - last >= FRAME || progress.get() < 1) {
        water.draw(Math.min((now - last) / 1000, 0.05))
        last = now
      }
      if (visible && !reduced.matches) frame = requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!water || frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const resize = new ResizeObserver(() => {
      water.measure()
      water.draw(0)
    })
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    let lastX = 0
    let lastY = 0
    const onPointer = (e) => {
      if (!water || reduced.matches) return
      if (e.type === 'pointermove' && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 70) return
      lastX = e.clientX
      lastY = e.clientY
      water.drop(e.clientX, e.clientY)
    }

    logoImg.decode().then(() => start(canvas, logoImg, progress)).then((made) => {
      if (gone) return made?.stop()
      water = made
      if (!water) return canvas.remove()
      resize.observe(hero)
      resize.observe(logoImg)
      seen.observe(hero)
      reduced.addEventListener('change', wake)
      hero.addEventListener('pointermove', onPointer, { passive: true })
      hero.addEventListener('pointerdown', onPointer, { passive: true })
    }, () => canvas.remove())

    return () => {
      gone = true
      reduced.removeEventListener('change', wake)
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      hero.removeEventListener('pointermove', onPointer)
      hero.removeEventListener('pointerdown', onPointer)
      water?.stop()
      canvas.remove()
    }
  }, [logoRef, progress])

  return <div ref={host} className="water" aria-hidden="true" />
}
