/* MIT, Liquid Glass by Bilal Abdullah Gursen; Distortion Waves by Jakub Antalik. Source notices in vendor/liquid-glass/. Card shader adapter and original Wave color/rim shader. */
window.MimoOptics=(()=>{
function bezierEase(x1, y1, x2, y2) {
  const b = (s, a, c) => {
    const r = 1 - s
    return 3 * r * r * s * a + 3 * r * s * s * c + s * s * s
  }
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let lo = 0
    let hi = 1
    for (let i = 0; i < 24; i++) {
      const s = (lo + hi) / 2
      if (b(s, x1, x2) < x) lo = s
      else hi = s
    }
    return b((lo + hi) / 2, y1, y2)
  }
}

const EASING = bezierEase(0.22, 1, 0.36, 1)

/* The last front curve asked for, kept so frames make nothing new. */
let curve = [0.22, 1, 0.36, 1]
let curveFn = EASING

/** The front's travel curve: the style's own, or the default. */
function frontEasing(s) {
  const a = s.easeX1 ?? 0.22
  const b = s.easeY1 ?? 1
  const c = s.easeX2 ?? 0.36
  const d = s.easeY2 ?? 1
  if (a === 0.22 && b === 1 && c === 0.36 && d === 1) return EASING
  if (a !== curve[0] || b !== curve[1] || c !== curve[2] || d !== curve[3]) {
    curve = [a, b, c, d]
    curveFn = bezierEase(Math.min(Math.max(a, 0), 1), b, Math.min(Math.max(c, 0), 1), d)
  }
  return curveFn
}
const RIM_EASING = bezierEase(0.42, 0, 0.58, 1)

const smooth = (a, b, x) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}


function duration(s) {
  return s.anticipation + Math.max(s.travel * 0.6, s.linger + s.rimFade, s.linger + s.hairlineLinger + s.hairlineFade, s.particleLife)
}


function newFront() {
  return {
    ox: 0,
    oy: 0,
    tilt: 0,
    spine: 0,
    radius: 0,
    moved: 0,
    squash: 1,
    time: 0,
    energy: 0,
    swell: 0,
    width: 0,
    height: 0,
    gravity: 0,
    glow: 0,
    clearRadius: 0,
    hairClearRadius: 0,
    rim: 0,
    sparkle: 0,
    flying: 0,
    launched: false,
    hasCleared: false,
    ring: false,
    sideways: false,
    hold: 0,
  }
}

const COVER_ZONE = 60
const ARC_SQUASH = 1.4
const RELEASE = 0.22
const GATHERED_GLOW = 0.5
const OVERSHOOT = 100
const MAX_TILT = 0.45
const SETTLE_START = 0.2
const SETTLE_END = 0.55

/** Where the wave is at `progress`, 0–1 of its duration (WaveFront.init).
    Give `out` to have it filled in rather than a new front made: a frame
    loop keeps one, and leaves the collector nothing to pick up. */
function waveFront(progress, source, width, height, style, focus, out) {
  const dur = duration(style)
  const t = Math.min(Math.max(progress, 0), 1) * dur
  const sinceLaunch = t - style.anticipation
  const gathered = smooth(0, Math.max(style.anticipation, 0.001), t)
  const x = Math.min(Math.max(sinceLaunch / style.travel, 0), 1)
  const moved = frontEasing(style)(x)

  const ring = style.type === 'center'
  const sideways = style.type === 'horizontal'
  const fullSquash = ring ? 1 : ARC_SQUASH
  const midX = source.x + source.w / 2
  const midY = source.y + source.h / 2
  const startRadius = Math.min(source.w, source.h) / 2
  const length = sideways ? source.h : source.w
  const startSpine = ring ? 0 : Math.max(0, length / 2 - startRadius)
  const turned = sideways ? Math.PI / 2 : 0
  const ax = Math.cos(turned)
  const ay = Math.sin(turned)

  let lean = 0
  if (!ring && focus) {
    const off = sideways ? focus.y - midY : focus.x - midX
    lean = Math.min(Math.max(off / Math.max(length / 2, 1), -1), 1)
  }
  const fullShift = ((lean * length) / 2) * style.orientation
  const fullLean = lean * style.orientation * MAX_TILT
  const fullTilt = turned + fullLean
  const opening = smooth(0, 0.45, moved)

  const cs = Math.cos(fullTilt)
  const sn = Math.sin(fullTilt)
  let reach = 0
  // The four corners of the area.
  for (let i = 0; i < 4; i++) {
    const dx = (i & 1 ? width : 0) - midX - fullShift * ax
    const dy = (i & 2 ? height : 0) - midY - fullShift * ay
    reach = Math.max(reach, Math.hypot((cs * dx + sn * dy) * fullSquash, -sn * dx + cs * dy))
  }
  const crossed = reach + (style.swell + COVER_ZONE) * fullSquash
  const settling = 1 - smooth(SETTLE_START, SETTLE_END, x)
  const launchRadius = startRadius + Math.max(style.launchGap, 0)
  const radius = sinceLaunch < 0 ? launchRadius + style.inhale * (1 - gathered) : launchRadius + (crossed + OVERSHOOT - launchRadius) * moved
  const gatheredGlow = Math.min(GATHERED_GLOW * Math.max(style.gatherGlow, 0), 1)
  const clearStart = startRadius - style.rimSoftness
  const clearEnd = reach + (style.rimSoftness + style.swell) * fullSquash
  const f = out ?? newFront()
  // The lean toward the press is in place as the front leaves the source: it
  // turns in over the first tenth of the move, not while the front opens.
  const facing = smooth(0, 0.1, moved)
  f.ox = midX + fullShift * facing * ax
  f.oy = midY + fullShift * facing * ay
  f.tilt = turned + fullLean * facing
  f.spine = startSpine * (1 - opening)
  f.radius = radius
  f.moved = moved
  f.squash = 1 + (fullSquash - 1) * smooth(0, 0.5, moved)
  f.time = t
  f.energy = smooth(0, 0.05, x) * settling
  f.swell = style.swell * smooth(0, 0.3, moved)
  f.width = width
  f.height = height
  f.gravity = style.pull * gathered * (1 - smooth(0, RELEASE, sinceLaunch))
  f.glow = sinceLaunch < 0 ? gatheredGlow * gathered : (gatheredGlow + (1 - gatheredGlow) * smooth(0, 0.07, x)) * settling
  f.clearRadius = clearStart + (clearEnd - clearStart) * RIM_EASING((sinceLaunch - style.linger) / Math.max(style.rimFade, 0.01))
  f.hairClearRadius = clearStart + (clearEnd - clearStart) * RIM_EASING((sinceLaunch - style.linger - style.hairlineLinger) / Math.max(style.hairlineFade, 0.01))
  f.rim = style.rimStrength * smooth(0, 0.1, x) * (1 - smooth(0.9, 1, t / dur))
  f.sparkle = smooth(0, Math.max(style.anticipation, 0.001) * 0.35, t)
  f.flying = Math.max(sinceLaunch, 0)
  f.launched = sinceLaunch > 0
  f.hasCleared = radius > crossed
  f.ring = ring
  f.sideways = sideways
  f.hold = ring ? startRadius : 0
  return f
}


const LUMPS = 7
const LUMP_BUFFER = new Float32Array(LUMPS * 3)
const lumpHash = (i, a, b) => {
  const v = Math.sin(i * a + b) * 43758.5453
  return v - Math.floor(v)
}
/** Fills and returns a shared buffer: read it before the next call. */
function rimLumps(time, width, height, cornerRadius, pulse) {
  const ex = Math.max(width / 2 - cornerRadius, 0)
  const ey = Math.max(height / 2 - cornerRadius, 0)
  const perimeter = 4 * (ex + ey + 0.5 * Math.PI * cornerRadius)
  const out = LUMP_BUFFER
  for (let i = 0; i < LUMPS; i++) {
    const a = lumpHash(i, 12.9898, 1.3)
    const b = lumpHash(i, 78.233, 4.1)
    const c = lumpHash(i, 39.425, 2.7)
    const centre = (perimeter * (i + 0.35 * a)) / LUMPS + time * (-22 + 44 * b) * (1 + 2 * pulse)
    const length = (perimeter / LUMPS) * (0.2 + 0.25 * c)
    const breath = (0.25 + 0.3 * pulse) * Math.sin(time * (1.1 + 1.2 * a) * (1 + pulse) + i * 2.4)
    out[i * 3] = centre
    out[i * 3 + 1] = length
    out[i * 3 + 2] = (0.2 + 2.6 * b) * (1 + breath)
  }
  return out
}


function oklab(c) {
  const lin = (v) => {
    const x = v / 255
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
  }
  const [r, g, b] = [lin(c[0]), lin(c[1]), lin(c[2])]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

const FAN = 0.22
const BOW = 0.3
const pHash = (i, n, salt) => {
  const v = Math.sin(i * 12.9898 + n * 78.233 + salt * 37.719) * 43758.5453
  return v - Math.floor(v)
}


function makeParticles(style) {
  const out = []
  for (let k = 0; k < Math.round(style.particleCount); k++) {
    const i = k + 1
    const scatter = (step) => (i * step) % 1
    const small = scatter(0.5497004779)
    out.push({
      index: i,
      column: (scatter(0.7548776662) * 2 - 1) * 0.92,
      heading: scatter(0.7548776662) * 2 * Math.PI,
      pace: 0.35 + 0.72 * Math.sqrt(scatter(0.8191725134)),
      drift: 15 + 50 * scatter(0.6710436067),
      sway: 3 + 11 * scatter(0.4142135624),
      swayRate: 2.5 + 3.5 * scatter(0.7320508076),
      twinkleRate: 8 + 12 * scatter(0.2360679775),
      phase: scatter(0.6180339887) * 2 * Math.PI,
      life: style.particleLife * (0.4 + 0.6 * scatter(0.6457513111)),
      size: style.particleSize * (0.55 + 0.45 * small * small),
      brightness: 0.3 + 0.7 * scatter(0.6055512755),
      hop: 0.16 + 0.14 * scatter(0.1231056256),
      hopOffset: scatter(0.472135955),
    })
  }
  return out
}

/** A particle's place and opacity. */

/** A particle's place and opacity at this point of the wave. Give `out` to
    have it filled in rather than a new spot made for every particle. */
function particleAt(p, front, source, style, out = { x: 0, y: 0, a: 0 }) {
  const twinkle = 0.5 + 0.5 * Math.sin(front.time * p.twinkleRate + p.phase)
  const glint = p.brightness * (0.7 + 0.3 * twinkle)
  const spread = Math.min(Math.max(style.particleSpread, 0), 1)
  const midX = source.x + source.w / 2
  const midY = source.y + source.h / 2
  if (!front.launched) {
    const hops = front.time / p.hop + p.hopOffset
    const count = Math.floor(hops)
    const along = hops - count
    const hopping = smooth(0, 0.25, along) * (1 - smooth(0.55, 1, along))
    const ending = 1 - smooth(style.anticipation * 0.75, style.anticipation, front.time)
    const a = front.sparkle * hopping * ending * glint * style.gatherDots
    if (front.ring) {
      const angle = pHash(p.index, count, 1) * 2 * Math.PI
      const nearest = Math.min(source.w, source.h) / 2 + style.particleGap + style.particleFlight
      const away = nearest + Math.max(style.particleReach - nearest, 0) * pHash(p.index, count, 2)
      const d = away - style.particleFlight * along * along
      out.x = midX + Math.cos(angle) * d
      out.y = midY + Math.sin(angle) * d
      out.a = a
      return out
    }
    const half = (front.sideways ? source.h : source.w) / 2
    const face = (front.sideways ? source.w : source.h) / 2
    const x = (pHash(p.index, count, 1) * 2 - 1) * (half + 24)
    const nearest = style.particleGap + style.particleFlight
    const away = nearest + Math.max(style.particleReach - nearest, 0) * pHash(p.index, count, 2)
    const corner = Math.min(source.w, source.h) / 2
    // From `far` off the source's face to the face itself: `x` along its
    // long side, kept off the rounded ends where it lands.
    const far = face + away
    const landing = Math.min(Math.max(x, -half + corner), half - corner)
    const startX = front.sideways ? midX + far : midX + x
    const startY = front.sideways ? midY + x : midY - far
    const dx = (front.sideways ? midX + face : midX + landing) - startX
    const dy = (front.sideways ? midY + landing : midY - face) - startY
    const len = Math.max(Math.hypot(dx, dy), 1)
    const travelled = style.particleFlight * along * along
    out.x = startX + (dx / len) * travelled
    out.y = startY + (dy / len) * travelled
    out.a = a
    return out
  }
  const burning = 1 - smooth(p.life * 0.55, p.life, front.flying)
  const a = burning * glint
  const swaying = p.sway * Math.sin(p.swayRate * front.flying + p.phase) * Math.min(front.flying / 0.25, 1)
  if (front.ring) {
    const edge = Math.min(source.w, source.h) / 2
    const d = edge + ((front.radius - edge) * p.pace + p.drift * front.flying) * spread
    const dx = Math.cos(p.heading)
    const dy = Math.sin(p.heading)
    out.x = front.ox + dx * d - dy * swaying
    out.y = front.oy + dy * d + dx * swaying
    out.a = a
    return out
  }
  const start = Math.min(source.w, source.h) / 2
  const widening = 1 + FAN * front.moved * p.pace * spread
  const xx = ((p.column * (front.sideways ? source.h : source.w)) / 2) * widening + swaying
  const h = (start + (front.radius - start) * p.pace * spread) * (1 - BOW * p.column * p.column) + p.drift * front.flying * spread
  const cs = Math.cos(front.tilt)
  const sn = Math.sin(front.tilt)
  out.x = front.ox + cs * xx + sn * h
  out.y = front.oy + sn * xx - cs * h
  out.a = a
  return out
}


return {makeParticles,particleAt,CARD_VERTEX:"#version 300 es\nin vec2 aPos;\nvoid main(){gl_Position=vec4(aPos,0.,1.);}",CARD_FRAGMENT:"#version 300 es\nprecision highp float;\nuniform sampler2D uScene;\nuniform vec2 uViewport,uPixels,uCenter,uHalf,uRadial;\nuniform float uRadius,uBendCurve,uEdgeBand,uBodyX,uCssPx,uTint,uDark;\nuniform vec3 uTintColor;\nout vec4 outColor;\nfloat shape(vec2 q){float r=min(uRadius,min(uHalf.x,uHalf.y));vec2 a=abs(q)-uHalf+r;return length(max(a,0.))+min(max(a.x,a.y),0.)-r;}\nfloat radialRatio(float d) {\n  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);\n}\n// d = shape(q): the caller has it already.\nvec2 radialBend(vec2 q, float d) {\n  vec2 c = q - vec2(uBodyX, 0.0);\n  float k = pow(radialRatio(d), uBendCurve) * (1.0-smoothstep(-0.5*uCssPx,1.5*uCssPx,d));\n  return -c / max(length(c), 1e-4) * k * uRadial;\n}\n\nvec3 backdrop(vec2 p,float lod){return textureLod(uScene,clamp(p/uViewport,vec2(0.001),vec2(.999)),lod).rgb;}\nvoid main(){\n vec2 p=vec2(gl_FragCoord.x/uPixels.x,1.-gl_FragCoord.y/uPixels.y)*uViewport;\n vec2 q=p-uCenter;float d=shape(q);if(d>1.5)discard;\n float mask=1.-smoothstep(-.8,1.2,d);\n vec3 c=backdrop(p+radialBend(q,d),1.35);\n if(d>-12.){vec3 sum=c*2.;float w=2.;\n for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 tap=q+vec2(cos(a),sin(a))*2.8;float dt=shape(tap);float weight=step(dt,0.);sum+=backdrop(uCenter+tap+radialBend(tap,dt),.6)*weight;w+=weight;}\n c=mix(c,sum/w,1.-smoothstep(1.,12.,-d));}\n float lum=dot(c,vec3(.2126,.7152,.0722));\n c=clamp(mix(vec3(lum),c,1.5),0.,1.);\n float readingZone=smoothstep(1.0,8.0,-d);float localTint=mix(max(0.35,uTint-0.33),uTint,readingZone);\n vec3 material=mix(c,uTintColor,localTint);\n float rim=exp(-abs(d+1.)*1.25);\n material=mix(material,clamp(mix(c,vec3(1.),.42),0.,1.),rim*mix(.34,.62,uDark));\n material=clamp(material-exp(-abs(d+3.5)*.55)*.045,0.,1.);\n outColor=vec4(material*mask,mask);\n}\n",WAVE_VERTEX:"#version 300 es\nin vec2 aPos;\nout vec2 vUv;\nvoid main() {\n  vUv = aPos * 0.5 + 0.5;\n  gl_Position = vec4(aPos, 0.0, 1.0);\n}",WAVE_FRAGMENT:"#version 300 es\nprecision highp float;\nuniform vec2 uSize;\nuniform vec2 uPx;\nuniform float uF[19];\nuniform sampler2D uC0;\nuniform sampler2D uC1;\nuniform sampler2D uC2;\nuniform sampler2D uR0;\nuniform sampler2D uR1;\nuniform sampler2D uR2;\nuniform int uContent;\nuniform int uRevealed;\nuniform int uLens;\nuniform int uLive;\nuniform int uSame;\nuniform int uRound;\nuniform float uFloor;\nuniform float uRelease;\nuniform float uAmplitude;\nuniform float uLensWidth;\nuniform float uAberration;\nuniform float uBlur;\nuniform float uBlurAhead;\nuniform float uBlurBehind;\nuniform float uNear;\nuniform vec3 uPal[9];\nuniform int uPalCount;\nuniform vec3 uAhead;\nuniform vec3 uBehind;\nuniform float uLead;\nuniform float uTail;\nuniform float uStrength;\nuniform float uRimWidth;\nuniform float uRimSoftness;\nuniform float uCorner;\nuniform float uUneven;\nuniform float uPulse;\nuniform float uHairW;\nuniform float uHairO;\nuniform float uHairWhite;\nuniform vec3 uLumps[7];\nout vec4 outColor;\n\nconst float coverZone = 60.0;\nconst float PI = 3.14159265;\n\nstruct Field { float d; vec2 n; vec2 q; vec2 raw; float g; };\n\nfloat heldAt(vec2 p) {\n  if (uF[16] <= 0.0) return 1.0;\n  return smoothstep(uF[16] * 0.9, uF[16] * 1.8, length(p - vec2(uF[0], uF[1])));\n}\n\nField fieldAt(vec2 p) {\n  vec2 raw = p - vec2(uF[0], uF[1]);\n  float cs = cos(uF[14]), sn = sin(uF[14]);\n  vec2 q = vec2(cs * raw.x + sn * raw.y, -sn * raw.x + cs * raw.y);\n  float spine = uF[2], radius = uF[3], squash = uF[4], time = uF[5], swell = uF[7];\n  float mx = q.x * squash;\n  vec2 v = vec2(max(abs(mx) - spine, 0.0), q.y);\n  float l = max(length(v), 1e-3);\n  vec2 grad = vec2(v.x * sign(q.x) * squash, v.y) / l;\n  float g = max(length(grad), 1e-3);\n  float bend;\n  if (uF[15] > 0.5) {\n    float a = atan(q.y, q.x);\n    bend = 0.62 * sin(2.0 * a + time * 1.1) + 0.38 * sin(3.0 * a - time * 1.5 + 1.7);\n  } else {\n    float s = mx * 0.0058;\n    bend = 0.62 * sin(s + time * 1.1) + 0.38 * sin(s * 2.1 - time * 1.5 + 1.7);\n  }\n  vec2 n = grad / g;\n  Field o;\n  o.d = (l - radius) / g + swell * bend;\n  o.n = vec2(cs * n.x - sn * n.y, sn * n.x + cs * n.y);\n  o.q = q;\n  o.raw = raw;\n  o.g = g;\n  return o;\n}\n\n/* The progressive blur, as the stacked blurred copies: near over sharp, far\n   over that, each taking over where the last ends.\n\n   Every read names its level. These calls sit inside branches that differ\n   from one pixel to the next, where the derivatives a plain texture() picks\n   its mip level from are undefined: along each branch's boundary it would\n   read a far smaller level, and draw the boundary as a thin dotted line. */\nvec3 side(sampler2D a, sampler2D b, sampler2D c, vec2 s, float tn, float tf) {\n  vec2 uv = clamp(s, vec2(0.5), uSize - 0.5) / uSize;\n  vec3 col = textureLod(a, uv, 0.0).rgb;\n  if (tn > 0.0) col = mix(col, textureLod(b, uv, 0.0).rgb, tn);\n  if (tf > 0.0) col = mix(col, textureLod(c, uv, 0.0).rgb, tf);\n  return col;\n}\n\nconst vec3 spectrum[5] = vec3[5](\n  vec3(0.571, 0.0, 0.0), vec3(0.343, 0.206, 0.0), vec3(0.086, 0.588, 0.086), vec3(0.0, 0.206, 0.343), vec3(0.0, 0.0, 0.571)\n);\n\nvec3 lensed(int which, vec2 s, vec2 split, float tn, float tf) {\n  if (dot(split, split) < 0.0625) {\n    return which == 0 ? side(uC0, uC1, uC2, s, tn, tf) : side(uR0, uR1, uR2, s, tn, tf);\n  }\n  vec3 o = vec3(0.0);\n  for (int i = 0; i < 5; i++) {\n    float along = float(i) / 4.0 * 2.0 - 1.0;\n    vec3 c = which == 0 ? side(uC0, uC1, uC2, s + split * along, tn, tf) : side(uR0, uR1, uR2, s + split * along, tn, tf);\n    o += c * spectrum[i];\n  }\n  return o;\n}\n\nfloat continuousRectSDF(vec2 p, vec2 halfSize, float radius) {\n  float a = min(radius * 1.528665, min(halfSize.x, halfSize.y));\n  vec2 q = abs(p) - (halfSize - a);\n  if (q.x <= 0.0 || q.y <= 0.0) return max(abs(p.x) - halfSize.x, abs(p.y) - halfSize.y);\n  const float n = 3.26;\n  vec2 u = q / a;\n  float norm = pow(pow(u.x, n) + pow(u.y, n), 1.0 / n);\n  vec2 gg = pow(u / max(norm, 1e-4), vec2(n - 1.0));\n  return (norm - 1.0) * a / max(length(gg), 1e-3);\n}\n\n/* The area's edge: the continuous corners of an iOS screen, or the circular\n   ones CSS draws. */\nfloat edgeSDF(vec2 p, vec2 halfSize, float radius) {\n  if (uRound == 0) return continuousRectSDF(p, halfSize, radius);\n  float r = min(radius, min(halfSize.x, halfSize.y));\n  vec2 q = abs(p) - (halfSize - r);\n  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;\n}\n\nvec2 perimeterAt(vec2 p, vec2 halfSize, float r) {\n  float ex = max(halfSize.x - r, 0.0);\n  float ey = max(halfSize.y - r, 0.0);\n  float arc = 0.5 * PI * r;\n  float P = 4.0 * (ex + ey + arc);\n  float ax = abs(p.x), ay = abs(p.y);\n  if (ax > ex && ay > ey) {\n    vec2 v = p - vec2(sign(p.x) * ex, sign(p.y) * ey);\n    float a, base;\n    if (p.x >= 0.0 && p.y < 0.0) { a = atan(v.x, -v.y); base = ex; }\n    else if (p.x >= 0.0) { a = atan(v.y, v.x); base = ex + arc + 2.0 * ey; }\n    else if (p.y >= 0.0) { a = atan(-v.x, v.y); base = 3.0 * ex + 2.0 * arc + 2.0 * ey; }\n    else { a = atan(-v.y, -v.x); base = 3.0 * ex + 3.0 * arc + 4.0 * ey; }\n    return vec2(base + r * clamp(a, 0.0, 0.5 * PI), P);\n  }\n  bool sideHit = ax > ex ? true : (ay > ey ? false : (halfSize.x - ax) < (halfSize.y - ay));\n  if (sideHit) return vec2(p.x >= 0.0 ? ex + arc + (p.y + ey) : 3.0 * ex + 3.0 * arc + 2.0 * ey + (ey - p.y), P);\n  return vec2(p.y < 0.0 ? (p.x >= 0.0 ? p.x : P + p.x) : ex + 2.0 * arc + 2.0 * ey + (ex - p.x), P);\n}\n\nfloat rimThickness(float s, float P) {\n  float t = 0.08;\n  for (int i = 0; i < 7; i++) {\n    float ds = s - uLumps[i].x;\n    ds -= P * floor(ds / P + 0.5);\n    float k = ds / uLumps[i].y;\n    t += uLumps[i].z * exp(-k * k);\n  }\n  return t / 1.0498;\n}\n\nfloat dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }\n\nvec3 paletteAt(float u) {\n  float x = fract(u) * float(uPalCount);\n  int i = min(int(x), uPalCount - 1);\n  int j = i + 1 == uPalCount ? 0 : i + 1;\n  float m = fract(x);\n  m = m * m * (3.0 - 2.0 * m);\n  return mix(uPal[i], uPal[j], m);\n}\n\nvec3 oklabToSRGB(vec3 c) {\n  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;\n  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;\n  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;\n  l = l * l * l; m = m * m * m; s = s * s * s;\n  vec3 lin = clamp(vec3(\n    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,\n    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,\n    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s\n  ), 0.0, 1.0);\n  return mix(12.92 * lin, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lin));\n}\n\nvoid main() {\n  vec2 p = vec2(gl_FragCoord.x, uPx.y - gl_FragCoord.y) * (uSize.x / uPx.x);\n\n  if (uLive == 0) {\n    outColor = vec4(uRevealed == 1 ? textureLod(uR0, p / uSize, 0.0).rgb : textureLod(uC0, p / uSize, 0.0).rgb, 1.0);\n    return;\n  }\n\n  Field w = fieldAt(p);\n  float energy = uF[6], gravity = uF[10];\n  float held = heldAt(p);\n\n  // ─── The two screens, through the swell (waveLens) ───\n  vec2 s = p;\n  vec2 split = vec2(0.0);\n  if (uLens == 1) {\n    float u = w.d / (uLensWidth * (w.d > 0.0 ? 0.85 : 1.5));\n    float lift = exp(-u * u);\n    float r = max(length(w.raw), 1.0);\n    vec2 swollen = w.n * energy * uAmplitude * lift * held;\n    vec2 inward = w.raw / r;\n    s = p - swollen + inward * gravity * exp(-r / 900.0) * held;\n    split = (swollen - inward * gravity * exp(-r / 240.0) * held) * uAberration;\n  }\n  // The progressive blur, read where the pixel is (waveBlurMask).\n  float bu = w.d / (w.d > 0.0 ? uBlurAhead : uBlurBehind);\n  float radius = energy * uBlur * exp(-bu * bu) * held;\n  float tn = clamp(radius / max(uNear, 1e-3), 0.0, 1.0);\n  tn = tn * tn * (3.0 - 2.0 * tn);\n  float tf = clamp((radius - uNear) / max(uBlur - uNear, 1e-3), 0.0, 1.0);\n  tf = tf * tf * (3.0 - 2.0 * tf);\n\n  float cover = 1.0;\n  if (uContent == 1 && uF[17] > 0.5) cover = smoothstep(-coverZone, coverZone, w.d);\n  if (uContent == 0) cover = 0.0;\n\n  // How much of this pixel the canvas owns. All of it when opaque; over a\n  // page, only what the wave changes: where the lens moves, splits or blurs\n  // the screen, and where the revealed screen has taken over from the\n  // content the page is still showing. Each reaches 1 well before its\n  // effect can be seen, so the hand-over to the page has no seam.\n  float own = uFloor;\n  if (own < 1.0) {\n    float moved = max(smoothstep(0.03, 0.4, length(s - p)), smoothstep(0.03, 0.4, length(split)));\n    own = max(own, max(moved, smoothstep(0.0, 0.6, radius)));\n    // (Ours, for a whole page: behind the front the page itself is the revealed screen already, so\n    // the canvas lets go of it uRelease points behind the front. 0: it keeps all of it, as the package does.)\n    float kept = uRelease > 0.0 ? smoothstep(-uRelease - 40.0, -uRelease, w.d) : 1.0;\n    if (uSame == 0 && uContent == 1) own = max(own, (1.0 - smoothstep(0.9, 1.0, cover)) * kept);\n  }\n\n  vec3 col = vec3(0.0);\n  if (own > 0.0) {\n    if (uSame == 1) {\n      col = lensed(0, s, split, tn, tf);\n    } else {\n      bool showRevealed = uRevealed == 1 && w.d <= coverZone + 6.0 && cover < 1.0;\n      if (showRevealed) col = lensed(1, s, split, tn, tf);\n      if (cover > 0.0) col = mix(col, lensed(0, s, split, tn, tf), cover);\n    }\n  }\n\n  // ─── The colour (waveBand) ───\n  float d = w.d, time = uF[5], glow = uF[11], rim = uF[13];\n  vec2 c = p - uSize * 0.5;\n  float inset = max(-edgeSDF(c, uSize * 0.5, uCorner), 0.0);\n  bool nearEdge = rim > 0.0 && inset < max(uRimWidth * 2.2 * (1.0 + 1.9 * uUneven), uHairW * 0.5 + 0.75);\n  if (glow <= 0.0 && !nearEdge) {\n    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);\n    return;\n  }\n  bool ring = uF[15] > 0.5;\n  float turn = atan(w.q.y, w.q.x);\n  float along = w.q.x * 0.0068;\n  float lobes = ring\n    ? 0.5 + 0.5 * sin(2.0 * turn + time * 1.4) * cos(turn - time * 0.7 + 1.2)\n    : 0.5 + 0.5 * sin(along * 1.3 + time * 1.4) * cos(along * 0.6 - time * 0.7 + 1.2);\n  float bandA = 0.0;\n  if (glow > 0.0 && d < uLead) {\n    if (d >= 0.0) {\n      float k = 1.0 - d / uLead;\n      bandA = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);\n    } else {\n      bandA = pow(1.0 - clamp(-d / (uTail * mix(0.6, 1.3, lobes)), 0.0, 1.0), 2.3);\n    }\n    bandA *= glow * uStrength * mix(0.6, 1.0, exp(-inset / 140.0)) * held;\n  }\n  float aroundA = atan(c.y / uSize.y, c.x / uSize.x);\n  float rimA = 0.0;\n  float hairA = 0.0;\n  float shimmer = 0.5;\n  if (nearEdge) {\n    vec2 edge = perimeterAt(c, uSize * 0.5, uCorner);\n    float thickness = 1.0;\n    if (uUneven > 0.0) thickness = max(1.0 + (rimThickness(edge.x, edge.y) - 1.0) * uUneven, 0.04);\n    float hk = inset / (uRimWidth * thickness);\n    float hug = exp(-hk * hk);\n    float reached = 1.0 - smoothstep(-uLead * 0.7, uLead * 0.5, d);\n    float kept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[12]) / w.g);\n    shimmer = 0.5 + 0.5 * sin(time * 3.4 - edge.x / edge.y * 4.0 * PI);\n    rimA = hug * reached * kept * rim * mix(1.0, 0.7 + 0.3 * shimmer, uPulse);\n    if (uHairW > 0.0) {\n      float line = 1.0 - smoothstep(uHairW * 0.5, uHairW * 0.5 + 0.75, inset);\n      float hairKept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[18]) / w.g);\n      hairA = line * reached * hairKept * rim * uHairO\n        * mix(0.5, 1.0, smoothstep(0.1, 1.5, thickness))\n        * mix(1.0, 0.55 + 0.45 * shimmer, uPulse);\n    }\n  }\n  float a = 1.0 - (1.0 - bandA) * (1.0 - rimA);\n  float total = 1.0 - (1.0 - a) * (1.0 - hairA);\n  if (total <= 0.0005) {\n    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);\n    return;\n  }\n  float flow = 0.62 + (ring ? turn / (2.0 * PI) : along * 0.2) + time * 0.13 + d * 0.0015 + (ring ? 0.0 : 0.05 * sin(w.q.y * 0.009 + time));\n  vec3 lab = paletteAt(flow);\n  lab = mix(lab, uAhead, 0.5 * exp(-pow((d - 30.0) / 50.0, 2.0)));\n  lab = mix(lab, uBehind, 0.5 * exp(-pow((d + 84.0) / 72.0, 2.0)));\n  lab.yz *= 1.22;\n  lab = mix(lab, vec3(0.99, 0.0, 0.0), 0.7 * exp(-pow((d + 8.0) / 26.0, 2.0)));\n  vec3 rimLab = paletteAt(aroundA / (2.0 * PI) + time * (0.12 + 0.25 * uPulse) + inset * 0.0012);\n  rimLab.yz *= 1.1;\n  lab = mix(lab, rimLab, rimA / (rimA + bandA + 1e-4));\n  vec3 rgb = oklabToSRGB(lab);\n  if (hairA > 0.0) {\n    vec3 hair = mix(oklabToSRGB(rimLab), vec3(1.0), uHairWhite * (0.5 + 0.5 * shimmer));\n    rgb = (rgb * a * (1.0 - hairA) + hair * hairA) / total;\n  }\n  float noise = dither(gl_FragCoord.xy) * 2.0 / 255.0;\n  // The colour over the screens, as the band view over the transition —\n  // premultiplied, so it lies as well over the page where the canvas is clear.\n  float over = clamp(total + noise, 0.0, 1.0);\n  outColor = vec4(col * own * (1.0 - over) + clamp(rgb + noise, 0.0, 1.0) * over, 1.0 - (1.0 - own) * (1.0 - over));\n}",duration,waveFront,newFront,rimLumps,oklab};})();
