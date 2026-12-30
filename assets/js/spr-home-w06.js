/* sPhoton v1.5 · W06-r07 Home Cluster 1 WebGL Flow Controller
 * Integrates approved W06-r06 WebGL shader & CSS sticky B/B2 constellation into live site:
 * - On-demand CSP-safe point chunk loading (pts-d.js 12k / pts-m.js 5.1k, 0 KB when static, non-LCP-blocking)
 * - W04 declarative widget contract: SPhotonHomeFlow { init, destroy, refresh, getState }, data-key dynamic
 *   slot mapping (supports Manager reorder, 0..5+ items, procedural slot fallback, missing-media fallback,
 *   ResizeObserver text shields, 10x Elementor re-render lifecycle)
 * - W05 Option-2 static circuit breaker + Footer [data-spr-reduce] integration + mobile runtime frame-budget breaker
 */
(() => {
  'use strict';

  const CHUNK_URLS = {
    d: '/assets/js/spr-home-w06-pts-d.js',
    m: '/assets/js/spr-home-w06-pts-m.js',
  };
  const CHUNK_PROMISES = new Map();
  const DECODED_CHUNKS = new Map();
  const INSTANCES = new WeakMap();

  let uidSeq = 0;
  let totalInits = 0;
  let totalDestroys = 0;

  const VERT_SRC = `precision highp float;
attribute vec4 a,b;
uniform vec4 src,dst,view;
uniform vec2 mid;
uniform float t,swap;
uniform vec4 shield[6];
varying vec4 tint;
float hash(vec2 x){return fract(sin(dot(x,vec2(43.81,137.17)))*4153.71);}
void main(){
  float r=hash(a.xy),z=hash(b.yx),k=hash(vec2(a.x,b.x));
  vec2 start=src.xy+src.zw*(a.xy-.5),end=dst.xy+dst.zw*(b.xy-.5);
  float phase=clamp((t-.29*(1.-a.y)-.038*r)/.672,0.,1.);
  float u=smoothstep(0.,.32,phase);
  float v=smoothstep(.66,1.,phase);
  float width=min(view.x,1080.);
  float lane=floor(z*3.)-1.;
  float edgeNoise=(k-.5)*(.016+.036*abs(lane));
  float h=phase*6.283;
  vec2 anchor=mix(src.xy,dst.xy,phase);
  float lean=sin(h+.27*lane);
  float envelope=sin(phase*3.14159);
  vec2 wave=vec2(
    anchor.x+width*envelope*(.34*lean+.036*lane+edgeNoise),
    mix(mix(src.y,mid.y,min(phase*2.,1.)),mix(mid.y,dst.y,max(0.,phase*2.-1.)),step(.50,phase))+width*envelope*(.027*lane+.012*cos(h*3.+lane)+edgeNoise)
  );
  if(view.x<700.){
    float center=1.-smoothstep(55.,161.,abs(wave.y-mid.y));
    wave.x=mix(wave.x,mid.x+width*(.042*lean+lane*.012+edgeNoise*.52),center);
  }
  vec2 p=mix(mix(start,wave,u),end,v);
  float flare=sin(3.14159*clamp(u-v,0.,1.));
  float angle=z*6.283;
  p.x+=width*.017*sin(angle)*flare;
  p.y+=width*.022*cos(angle)*flare;
  if(swap>0.5){
    float u2=smoothstep(0.,1.,clamp((t-.72*a.y)/.28,0.,1.));
    float pulse=sin(3.14159265*u2);
    vec2 shift=vec2(.018*sin(angle)+.085*sin(6.283*a.y),.022*cos(angle));
    p=dst.xy+dst.zw*(mix(a.xy,b.xy,u2)-.5+shift*pulse);
    u=1.;v=u2;flare=pulse;
  }
  float depth=1.+.34*(z-.5)*flare;
  float power=mix(a.z,b.z,v);
  float edge=mix(a.w,b.w,v);
  float spread=clamp((u-v)*1.8,0.,1.);
  if(swap>0.5)spread=flare*.78;
  float rad=mix(src.z,dst.z,v)/440.;
  if(swap>0.5)rad=dst.z/440.;
  float size=clamp(rad,.76,1.22)*(.95+2.3*power+1.1*k)*depth;
  float halo=step(.993,k)*step(.61,power);
  gl_PointSize=(size*(1.+spread*.44)+halo*10.)*view.z;
  gl_Position=vec4(p.x/view.x*2.-1.,1.-2.*p.y/view.y,0.,1.);
  float br=(.23+.68*power)*(1.-.28*flare)*mix(1.,.49*(1.-smoothstep(.14,.36,hash(a.yx))),spread)*view.w;
  for(int m=0;m<6;m++){
    vec2 distanceToText=abs(p-shield[m].xy)-shield[m].zw;
    br*=.12+.88*smoothstep(0.,23.,max(distanceToText.x,distanceToText.y));
  }
  tint=vec4(.62+.23*edge+.09*power,.08+.75*edge,br,halo);
}`;

  const FRAG_SRC = `precision mediump float;
varying vec4 tint;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float value=mix(1.-smoothstep(.38,1.,d),.9*exp(-d*d*45.)+.17*exp(-d*d*4.),tint.w)*tint.z;
  gl_FragColor=vec4(vec3(1.,tint.xy)*value,value);
}`;

  const clamp = x => Math.min(1, Math.max(0, x));

  function hashSlug(str) {
    let h = 2166136261;
    const s = String(str || 'fallback');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Deterministic 3-layer isometric photon diamond cloud for Manager-added unknown product keys (W04 contract)
  function buildProceduralSlot(key, count) {
    let seed = hashSlug(key) || 1234567;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const out = new Uint16Array(count * 4);
    const layers = 3;
    for (let i = 0; i < count; i++) {
      const layer = i % layers;
      const cy = 0.22 + layer * 0.28;
      const rx = 0.34 - layer * 0.015;
      const ry = 0.135;
      let x, y, pwr;
      if (i % 4 === 0) {
        const a = rand() * Math.PI * 2;
        const r = 0.03 + rand() * 0.085;
        x = 0.5 + Math.cos(a) * r;
        y = cy + Math.sin(a) * r * 0.52;
        pwr = 0.45 + rand() * 0.5;
      } else {
        const u = rand() * 4;
        const seg = u | 0;
        const f = u - seg;
        const corners = [[0.5, cy - ry], [0.5 + rx, cy], [0.5, cy + ry], [0.5 - rx, cy]];
        const c0 = corners[seg];
        const c1 = corners[(seg + 1) & 3];
        x = c0[0] + (c1[0] - c0[0]) * f + (rand() - 0.5) * 0.022;
        y = c0[1] + (c1[1] - c0[1]) * f + (rand() - 0.5) * 0.016;
        pwr = 0.25 + rand() * 0.72;
      }
      const o = i * 4;
      out[o] = Math.round(clamp(x) * 65535);
      out[o + 1] = Math.round(clamp(y) * 65535);
      out[o + 2] = Math.round(clamp(pwr) * 65535);
      out[o + 3] = Math.round((0.35 + rand() * 0.5) * 65535);
    }
    return out;
  }

  function decodeBase64ToBytes(b64) {
    if (typeof Uint8Array.fromBase64 === 'function') {
      return Uint8Array.fromBase64(b64);
    }
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function decodeChunk(tier) {
    if (DECODED_CHUNKS.has(tier)) return DECODED_CHUNKS.get(tier);
    const rawEntry = window.__SPR_W06_PTS__ && window.__SPR_W06_PTS__[tier];
    if (!rawEntry || !rawEntry.b64) return null;

    const bytes = decodeBase64ToBytes(rawEntry.b64);
    const slots = rawEntry.slots || ['orbit', 'workdone', 'ecom', 'chat', 'clinic'];
    const slotCount = slots.length;
    const count = rawEntry.count;
    let u16;

    if (rawEntry.v === 2) {
      const words = new Uint32Array(bytes.buffer, bytes.byteOffset, count * slotCount);
      u16 = new Uint16Array(count * slotCount * 4);
      const scaleCoord = 65535 / 539;
      const scalePwr = 65535 / 127;
      const scaleEdg = 65535 / 63;
      const n = count * slotCount;
      for (let idx = 0; idx < n; idx++) {
        const w = words[idx];
        const p = w & 0x7ffff;
        const pwr = (w >>> 19) & 0x7f;
        const edg = w >>> 26;
        const o = idx * 4;
        u16[o] = Math.round((p % 540) * scaleCoord);
        u16[o + 1] = Math.round(((p / 540) | 0) * scaleCoord);
        u16[o + 2] = Math.round(pwr * scalePwr);
        u16[o + 3] = Math.round(edg * scaleEdg);
      }
    } else {
      u16 = new Uint16Array(bytes.buffer, bytes.byteOffset, count * slotCount * 4);
    }

    const decoded = { tier, count, slots, u16 };
    DECODED_CHUNKS.set(tier, decoded);
    // Free raw base64 string reference once decoded
    rawEntry.b64 = null;
    return decoded;
  }

  function loadPointChunk(tier) {
    if (DECODED_CHUNKS.has(tier)) return Promise.resolve(DECODED_CHUNKS.get(tier));
    if (tier === 'm' && DECODED_CHUNKS.has('d')) return Promise.resolve(DECODED_CHUNKS.get('d'));
    const existing = decodeChunk(tier);
    if (existing) return Promise.resolve(existing);
    if (CHUNK_PROMISES.has(tier)) return CHUNK_PROMISES.get(tier);

    const p = new Promise((resolve, reject) => {
      const onReady = ev => {
        if (ev && ev.detail && ev.detail !== tier) return;
        const dec = decodeChunk(tier);
        if (dec) {
          window.removeEventListener('spr:w06-pts', onReady);
          resolve(dec);
        }
      };
      window.addEventListener('spr:w06-pts', onReady);
      const s = document.createElement('script');
      s.src = CHUNK_URLS[tier];
      s.async = true;
      s.dataset.sprW06Chunk = tier;
      s.onload = () => {
        const dec = decodeChunk(tier);
        window.removeEventListener('spr:w06-pts', onReady);
        if (dec) resolve(dec);
        else reject(new Error('Invalid W06 point chunk: ' + tier));
      };
      s.onerror = () => {
        window.removeEventListener('spr:w06-pts', onReady);
        CHUNK_PROMISES.delete(tier);
        reject(new Error('Failed to load W06 point chunk: ' + tier));
      };
      (document.head || document.documentElement).appendChild(s);
    });
    CHUNK_PROMISES.set(tier, p);
    return p;
  }

  // W05 Option-2 Static Circuit Breaker
  function evaluateCircuitBreaker(reduceMq, runtimeReason) {
    if (reduceMq && reduceMq.matches) return 'reduce';
    if (document.body && (document.body.classList.contains('spr-reduced') || document.body.hasAttribute('data-spr-static'))) return 'user-reduced';
    if (window.location.search.includes('static') || document.documentElement.dataset.sprForceStatic === '1') return 'static';
    if (navigator.connection && navigator.connection.saveData) return 'save-data';
    if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) return 'low-cpu';
    if (runtimeReason) return runtimeReason;
    return null;
  }

  function isVisible(el) {
    return Boolean(el && !el.hidden && el.offsetWidth > 0 && el.offsetHeight > 0 && getComputedStyle(el).display !== 'none');
  }

  function buildBufferWithProceduralKeys(baseChunk, requiredKeys) {
    const baseSlots = baseChunk.slots;
    const extraKeys = [];
    for (const k of requiredKeys) {
      if (!baseSlots.includes(k) && !extraKeys.includes(k)) extraKeys.push(k);
    }
    if (extraKeys.length === 0) {
      const slotMap = new Map();
      baseSlots.forEach((k, idx) => slotMap.set(k, idx));
      return {
        u16: baseChunk.u16,
        count: baseChunk.count,
        strideBytes: baseSlots.length * 8,
        slotMap,
        proceduralKeys: [],
      };
    }
    const totalSlots = baseSlots.length + extraKeys.length;
    const count = baseChunk.count;
    const merged = new Uint16Array(count * totalSlots * 4);
    const baseWidth = baseSlots.length * 4;
    const totalWidth = totalSlots * 4;
    const extraClouds = extraKeys.map(k => buildProceduralSlot(k, count));

    for (let i = 0; i < count; i++) {
      const dstBase = i * totalWidth;
      const srcBase = i * baseWidth;
      merged.set(baseChunk.u16.subarray(srcBase, srcBase + baseWidth), dstBase);
      for (let e = 0; e < extraClouds.length; e++) {
        merged.set(extraClouds[e].subarray(i * 4, i * 4 + 4), dstBase + baseWidth + e * 4);
      }
    }
    const slotMap = new Map();
    baseSlots.forEach((k, idx) => slotMap.set(k, idx));
    extraKeys.forEach((k, idx) => slotMap.set(k, baseSlots.length + idx));
    return {
      u16: merged,
      count,
      strideBytes: totalSlots * 8,
      slotMap,
      proceduralKeys: extraKeys,
    };
  }

  function init(rootEl) {
    const stageRoot = (rootEl && rootEl.matches && rootEl.matches('[data-spr-flow-root]'))
      ? rootEl
      : ((rootEl || document).querySelector('[data-spr-flow-root], .spr-w06-stage'));
    if (!stageRoot || !document.body || !document.body.hasAttribute('data-w06-c1')) return null;
    if (INSTANCES.has(stageRoot)) destroy(stageRoot);

    totalInits++;
    const uid = 'spr-w06-' + (++uidSeq);
    stageRoot.dataset.sprFlowUid = uid;

    const ac = new AbortController();
    const { signal } = ac;
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const track = stageRoot.querySelector('.w06-track, #w06-track');
    const solSec = stageRoot.querySelector('#san-pham');
    const plane = solSec ? solSec.querySelector('[data-w06-plane], .plane') : null;
    const stillBox = solSec ? solSec.querySelector('[data-w06-still], #stillERP') : null;
    const detailBox = solSec ? solSec.querySelector('[data-w06-detail], .detail') : null;
    const flowTrack = stageRoot.querySelector('.w06-flow-track');
    let canvas = flowTrack ? flowTrack.querySelector('canvas') : null;
    let createdCanvas = false;
    if (!canvas && flowTrack) {
      canvas = document.createElement('canvas');
      canvas.id = 'w06-gl';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.hidden = true;
      flowTrack.appendChild(canvas);
      createdCanvas = true;
    }

    const state = {
      uid,
      stageRoot,
      track,
      solSec,
      plane,
      stillBox,
      detailBox,
      flowTrack,
      canvas,
      createdCanvas,
      ac,
      ro: null,
      mo: null,
      gl: null,
      program: null,
      buf: null,
      aa: -1,
      bb: -1,
      boundA: -1,
      boundB: -1,
      strideBytes: 40,
      slotMap: new Map([['orbit', 0], ['workdone', 1], ['ecom', 2], ['chat', 3], ['clinic', 4]]),
      proceduralKeys: [],
      loadedTier: null,
      loadedPoints: 0,
      points: 0,
      limit: 4096,
      uTick: null,
      uSwap: null,
      ready: false,
      webglUnavailable: false,
      chunkLoading: false,
      idleTimer: 0,
      resizeTimer: 0,
      enabled: false,
      raf: 0,
      probeRaf: 0,
      draws: 0,
      progress: -1,
      prevT: -1,
      run: 0,
      pin: 0,
      stops: [0, 1],
      stageBottomY: 99999,
      delta: 0,
      index: -1,
      activeKey: null,
      manual: null,
      anim: null,
      items: [],
      fallbackMediaKeys: [],
      addedNodes: [],
      listenerCount: 0,
      runtimeReason: null,
      breakerReason: null,
      cachedReason: null,
      lastScrollRafTs: 0,
      frameSamples: [],
      warmupDraws: 0,
      disposed: false,
    };

    const on = (target, type, fn, opts) => {
      if (!target) return;
      target.addEventListener(type, fn, typeof opts === 'object' ? { ...opts, signal } : { capture: Boolean(opts), signal });
      state.listenerCount++;
    };

    // Ensure wire fallback & empty box exist for W04 resilience
    let wireFallback = stillBox ? stillBox.querySelector('.w06-wire-fallback') : null;
    if (stillBox && !wireFallback) {
      wireFallback = document.createElement('div');
      wireFallback.className = 'w06-wire-fallback';
      const badge = document.createElement('span');
      badge.className = 'w06-wire-fallback__badge';
      badge.textContent = 'MINH HỌA · DỰ PHÒNG';
      wireFallback.appendChild(badge);
      stillBox.appendChild(wireFallback);
      state.addedNodes.push(wireFallback);
    }
    let emptyBox = plane ? plane.querySelector('.w06-empty-box') : null;
    if (plane && !emptyBox) {
      emptyBox = document.createElement('div');
      emptyBox.className = 'w06-empty-box';
      const badge = document.createElement('span');
      badge.className = 'w06-wire-fallback__badge';
      badge.textContent = 'CHƯA CÓ SẢN PHẨM HIỂN THỊ';
      emptyBox.appendChild(badge);
      plane.appendChild(emptyBox);
      state.addedNodes.push(emptyBox);
    }

    // Collect items declaratively by data-key (W04 contract: supports reorder & variable item counts)
    const buttons = plane ? [...plane.querySelectorAll('.star')] : [];
    const articles = detailBox ? [...detailBox.querySelectorAll('article')] : [];
    const imgs = stillBox ? [...stillBox.querySelectorAll('img')] : [];

    buttons.forEach((btn, idx) => {
      const key = btn.dataset.key || (btn.id ? btn.id.replace(/^product-/, '').replace('smartclinic', 'clinic') : ('item-' + idx));
      btn.dataset.key = key;
      const article = articles.find(a => a.dataset.key === key) || articles[idx] || null;
      const img = imgs.find(im => im.dataset.key === key) || imgs[idx] || null;
      let brokenImg = false;

      if (img) {
        const src = (img.getAttribute('src') || '').trim();
        if (!src || img.dataset.broken === '1' || (img.complete && img.naturalWidth === 0)) {
          brokenImg = true;
        } else {
          on(img, 'error', () => {
            item.brokenImg = true;
            if (!state.fallbackMediaKeys.includes(key)) state.fallbackMediaKeys.push(key);
            syncSelectedMedia();
          });
        }
      } else {
        brokenImg = true;
      }
      if (brokenImg && !state.fallbackMediaKeys.includes(key)) state.fallbackMediaKeys.push(key);

      const item = { idx, key, btn, article, img, brokenImg };
      state.items.push(item);

      on(btn, 'click', () => {
        const curY = window.scrollY;
        const n = state.items.length;
        const segs = Math.max(1, n - 1);
        state.manual = {
          p: state.run && n > 1 ? clamp((curY - state.stops[1]) / state.run) * segs : 0,
          from: Math.max(0, state.index),
          i: idx,
          y: curY,
        };
        state.anim = state.ready && state.enabled && !state.cachedReason && idx !== state.index
          ? performance.now()
          : null;
        if (state.raf) {
          cancelAnimationFrame(state.raf);
          state.raf = 0;
        }
        paint(false, 0);
      });
    });

    // Hide orphaned articles/images if Manager removed a button (W04 subset safety)
    const activeArticles = new Set(state.items.map(it => it.article).filter(Boolean));
    articles.forEach(a => { if (!activeArticles.has(a)) a.hidden = true; });
    const activeImgs = new Set(state.items.map(it => it.img).filter(Boolean));
    imgs.forEach(im => { if (!activeImgs.has(im)) im.hidden = true; });

    if (plane) plane.dataset.empty = state.items.length === 0 ? 'true' : 'false';
    const illustNote = solSec ? solSec.querySelector('.w06-illust-note') : null;
    if (illustNote) illustNote.hidden = state.items.length === 0;
    if (stillBox) stillBox.hidden = state.items.length === 0;

    function syncReason() {
      const r = evaluateCircuitBreaker(reduceMq, state.runtimeReason);
      state.breakerReason = r;
      const rootData = document.documentElement.dataset;
      if (r) {
        if (rootData.sprMode !== 'static') rootData.sprMode = 'static';
      } else if ('sprMode' in rootData) {
        delete rootData.sprMode;
      }
      state.cachedReason = r || (state.webglUnavailable ? 'unavailable' : null);
      return state.cachedReason;
    }

    function syncSelectedMedia() {
      const activeItem = state.items[state.index] || null;
      if (!stillBox) return;
      if (activeItem && activeItem.brokenImg) {
        stillBox.dataset.mediaFallback = '1';
      } else {
        delete stillBox.dataset.mediaFallback;
      }
    }

    function select(i) {
      if (state.items.length === 0) {
        state.index = -1;
        state.activeKey = null;
        return;
      }
      const next = Math.max(0, Math.min(state.items.length - 1, i));
      if (next === state.index) return;
      state.index = next;
      state.activeKey = state.items[next].key;
      state.items.forEach((it, j) => {
        const isAct = j === next;
        it.btn.classList.toggle('active', isAct);
        it.btn.setAttribute('aria-pressed', String(isAct));
        if (it.article) it.article.hidden = !isAct;
        if (it.img) it.img.hidden = !isAct || it.brokenImg;
      });
      syncSelectedMedia();
    }

    function off() {
      state.enabled = false;
      stageRoot.classList.remove('is-live');
      if (canvas) canvas.hidden = true;
      if (state.probeRaf) {
        cancelAnimationFrame(state.probeRaf);
        state.probeRaf = 0;
      }
    }

    function initWebGL(chunk) {
      if (state.disposed || !canvas) return false;
      const gl = state.gl || canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
      });
      if (!gl) {
        state.webglUnavailable = true;
        off();
        return false;
      }
      state.gl = gl;

      if (!state.program) {
        const program = gl.createProgram();
        const compile = (type, code) => {
          const sh = gl.createShader(type);
          gl.shaderSource(sh, code);
          gl.compileShader(sh);
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            const log = gl.getShaderInfoLog(sh);
            gl.deleteShader(sh);
            throw new Error(log || 'Shader compile error');
          }
          gl.attachShader(program, sh);
          gl.deleteShader(sh);
        };
        compile(gl.VERTEX_SHADER, VERT_SRC);
        compile(gl.FRAGMENT_SHADER, FRAG_SRC);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          throw new Error(gl.getProgramInfoLog(program) || 'Program link error');
        }
        state.program = program;
      }

      gl.useProgram(state.program);
      if (!state.buf) state.buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, state.buf);

      const requiredKeys = ['orbit', ...state.items.map(it => it.key)];
      const built = buildBufferWithProceduralKeys(chunk, requiredKeys);
      gl.bufferData(gl.ARRAY_BUFFER, built.u16, gl.STATIC_DRAW);

      state.slotMap = built.slotMap;
      state.strideBytes = built.strideBytes;
      state.proceduralKeys = built.proceduralKeys;
      state.loadedTier = chunk.tier;
      state.loadedPoints = built.count;
      state.aa = gl.getAttribLocation(state.program, 'a');
      state.bb = gl.getAttribLocation(state.program, 'b');
      state.limit = gl.getParameter(gl.MAX_VIEWPORT_DIMS)[1] || 4096;
      state.boundA = -1;
      state.boundB = -1;

      gl.enableVertexAttribArray(state.aa);
      gl.enableVertexAttribArray(state.bb);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      state.ready = true;
      return true;
    }

    function requestChunkForViewport() {
      if (state.disposed || syncReason()) return;
      const wantTier = stageRoot.clientWidth <= 900 ? 'm' : 'd';
      if (state.loadedTier === 'd' || state.loadedTier === wantTier) return;
      if (state.chunkLoading) return;
      state.chunkLoading = true;

      loadPointChunk(wantTier)
        .then(chunk => {
          state.chunkLoading = false;
          if (state.disposed || syncReason()) return;
          try {
            if (initWebGL(chunk)) {
              layout();
            }
          } catch (err) {
            state.webglUnavailable = true;
            state.ready = false;
            syncReason();
            off();
          }
        })
        .catch(() => {
          state.chunkLoading = false;
          state.webglUnavailable = true;
          syncReason();
          off();
        });
    }

    function scheduleDeferredChunkLoad() {
      if (state.disposed || syncReason() || state.ready || state.chunkLoading) return;
      if (window.scrollY > 4) {
        requestChunkForViewport();
        return;
      }
      if (state.idleTimer) return;
      // Defer strictly past First Paint so Hero WebP LCP paints first, then load right away
      requestAnimationFrame(() => {
        if (state.disposed) return;
        state.idleTimer = window.setTimeout(() => {
          state.idleTimer = 0;
          if (!state.disposed) requestChunkForViewport();
        }, 0);
      });
    }

    function geometry() {
      if (!track || !solSec) return;
      const H = window.innerHeight || 1;
      const w = stageRoot.clientWidth || window.innerWidth;
      const sm = w <= 900;
      const headerEl = document.querySelector('header[data-spr-header], header');
      const header = headerEl ? headerEl.offsetHeight : 0;
      const n = state.items.length;
      const space = H - solSec.offsetHeight;
      const canStick = n > 1 && space >= header + 2;
      const scaleSteps = n > 1 ? (n - 1) / 3 : 0;
      state.run = canStick ? Math.round(H * (sm ? 0.76 : 1.18) * scaleSteps) : 0;
      state.pin = state.run ? Math.round((space + header) / 2) : header;

      track.style.setProperty('--pin', state.run ? state.pin + 'px' : 'auto');
      track.style.setProperty('--run', state.run + 'px');

      const y = track.getBoundingClientRect().top + window.scrollY;
      const maxDoc = Math.max(1, document.documentElement.scrollHeight - H);
      const last = state.run
        ? y - state.pin
        : Math.min(maxDoc, y + solSec.clientHeight * 0.38 - H * 0.46);
      const heroImg = stageRoot.querySelector('.spr-orbit img') || stageRoot.querySelector('.spr-hero__art') || stageRoot;
      const hero = heroImg.getBoundingClientRect();
      state.stops = [
        Math.max(0, Math.min(last * 0.28, hero.y + window.scrollY + hero.height / 2 - H * 0.64)),
        Math.max(1, last),
      ];
      const stageRect = stageRoot.getBoundingClientRect();
      state.stageBottomY = Math.round(stageRect.bottom + window.scrollY + 32);
      state.delta = solSec.getBoundingClientRect().top - track.getBoundingClientRect().top;
      if (canvas) {
        canvas.style.top = Math.round(stageRect.top + window.scrollY - state.stops[1]) + 'px';
      }
      state.prevT = -1;
      state.progress = -1;
      if (state.index < 0 && n > 0) select(0);
    }

    function layout() {
      if (syncReason() || !state.ready || !state.gl || !canvas) {
        off();
        paint(false, 0);
        return;
      }
      // Upgrade mobile 5.1k chunk to desktop 12k chunk if window resized > 900px
      if (stageRoot.clientWidth > 900 && state.loadedTier === 'm' && !state.chunkLoading) {
        requestChunkForViewport();
      }

      const gl = state.gl;
      const top = stageRoot.getBoundingClientRect().top;
      const box = node => {
        if (!node) return [0, 0, 1, 1];
        const b = node.getBoundingClientRect();
        return [
          b.x + b.width * 0.5,
          b.y - top + b.height * 0.5 - (solSec && solSec.contains(node) ? state.delta : 0),
          Math.max(1, b.width),
          Math.max(1, b.height),
        ];
      };

      const heroNode = stageRoot.querySelector('.spr-orbit img') || stageRoot.querySelector('.spr-hero__art') || stageRoot;
      const metricsSec = stageRoot.querySelector('.spr-metrics');
      const targetNode = (stillBox && !stillBox.hidden) ? stillBox : (solSec || stageRoot);

      const s = box(heroNode);
      const e = box(targetNode);
      const m = isVisible(metricsSec) ? box(metricsSec) : [stageRoot.clientWidth * 0.5, (s[1] + e[1]) * 0.5, 1, 1];

      const w = Math.max(1, stageRoot.clientWidth);
      const sm = w <= 900;
      const h = Math.max(1, stageRoot.clientHeight - state.run);
      const scale = Math.min(window.devicePixelRatio || 1, sm ? 1.55 : 1.22, state.limit / h);

      state.points = Math.min(state.loadedPoints, sm ? 5100 : 12000);
      const cw = Math.max(1, Math.floor(w * scale));
      const ch = Math.max(1, Math.floor(h * scale));
      if (canvas.width !== cw) canvas.width = cw;
      if (canvas.height !== ch) canvas.height = ch;
      canvas.style.height = h + 'px';
      gl.viewport(0, 0, canvas.width, canvas.height);

      const loc = name => gl.getUniformLocation(state.program, name);
      gl.uniform4fv(loc('src'), s);
      gl.uniform4fv(loc('dst'), e);
      gl.uniform4f(loc('view'), w, h, scale, sm ? 0.83 : 0.68);

      // Collect up to 6 text protection shields dynamically (metrics cells + heading + intro / [data-spr-avoid])
      const candidateNodes = [
        ...stageRoot.querySelectorAll('.spr-metrics div'),
        solSec ? solSec.querySelector('h2') : null,
        solSec ? solSec.querySelector('.intro') : null,
        ...stageRoot.querySelectorAll('[data-spr-avoid]'),
      ];
      const seen = new Set();
      const shieldData = [];
      for (const n of candidateNodes) {
        if (!n || seen.has(n) || !isVisible(n)) continue;
        seen.add(n);
        const [bx, by, bw, bh] = box(n);
        const isMetricCell = n.parentElement && n.parentElement.classList.contains('spr-metrics');
        shieldData.push(
          bx,
          by,
          Math.min(bw / 2, isMetricCell ? (sm ? 64 : 107) : 310),
          bh / 2 + 3
        );
        if (shieldData.length >= 24) break;
      }
      while (shieldData.length < 24) {
        shieldData.push(-9999, -9999, 0, 0);
      }

      gl.uniform4fv(loc('shield[0]'), shieldData);
      gl.uniform2f(loc('mid'), w * 0.5, m[1]);
      state.uTick = loc('t');
      state.uSwap = loc('swap');
      state.enabled = true;
      state.prevT = -1;
      state.progress = -1;
      paint(false, 0);
    }

    function slotForItemIndex(idx) {
      if (idx < 0 || idx >= state.items.length) return 0;
      const key = state.items[idx].key;
      return state.slotMap.has(key) ? state.slotMap.get(key) : 1;
    }

    function checkMobileScrollBudget(rafTs) {
      if (!rafTs || state.disposed || !state.enabled || document.hidden) return false;
      if (state.points > 5100) return false; // Mobile tier only (<= 900px)
      const sim = typeof window.__SPR_W06_SIM_FRAME_MS__ === 'number' ? window.__SPR_W06_SIM_FRAME_MS__ : null;
      const prevTs = state.lastScrollRafTs;
      state.lastScrollRafTs = rafTs;
      if (state.warmupDraws < 2) {
        state.warmupDraws++;
        return false;
      }
      const dt = sim !== null ? sim : (prevTs > 0 ? (rafTs - prevTs) : 0);
      if (dt <= 0 || dt > 120) return false; // Ignore first frame after scroll pause
      state.frameSamples.push(dt > 32 ? 1 : 0);
      if (state.frameSamples.length > 24) state.frameSamples.shift();
      let slowCount = 0;
      for (let i = 0; i < state.frameSamples.length; i++) slowCount += state.frameSamples[i];
      if (slowCount >= 4 || (sim !== null && slowCount >= 3)) {
        state.runtimeReason = 'frame-budget';
        syncReason();
        off();
        return true;
      }
      return false;
    }

    function paint(fromScroll, rafTs) {
      state.raf = 0;
      if (state.disposed) return;

      const n = state.items.length;
      const segs = Math.max(1, n - 1);
      const y = window.scrollY;
      const offset = Math.min(state.run, Math.max(0, y - state.stops[1]));
      const p = state.run && n > 1 ? (offset / state.run) * segs : 0;

      if (state.manual && state.run && n > 1 && Math.abs(y - state.manual.y) > 12) {
        const forward = y > state.manual.y;
        const dest = forward
          ? Math.min(segs, Math.floor(state.manual.p + 0.15) + 1)
          : Math.max(0, Math.ceil(state.manual.p - 0.15) - 1);
        const span = dest - state.manual.p;
        if (Math.abs(span) < 0.01 || (p - state.manual.p) / span >= 1 || y < state.stops[1] - 12) {
          state.manual = null;
          state.anim = null;
        } else {
          state.manual.blend = clamp(((p - state.manual.p) / span - 0.12) / 0.72);
          state.manual.dest = dest;
          state.anim = null;
        }
      } else if (state.manual && (!state.run || n <= 1) && y < state.stops[1] - 100) {
        state.manual = null;
        state.anim = null;
      }

      const j = n > 1 ? Math.min(segs - 1, Math.floor(p)) : 0;
      let t = clamp((y - state.stops[0]) / Math.max(1, state.stops[1] - state.stops[0]));
      let slotA = 0;
      let slotB = n > 0 ? slotForItemIndex(0) : 0;
      let isProductSwap = false;
      let chosen = 0;

      if (n === 0) {
        slotA = 0;
        slotB = 0;
        t = 0;
      } else if (state.manual) {
        chosen = state.manual.i;
        slotA = slotForItemIndex(state.manual.from);
        slotB = slotForItemIndex(chosen);
        isProductSwap = true;
        t = 1;
        if (state.manual.blend != null) {
          slotA = slotForItemIndex(state.manual.i);
          slotB = slotForItemIndex(state.manual.dest);
          t = state.manual.blend;
          chosen = t < 0.5 ? state.manual.i : state.manual.dest;
        } else if (state.anim !== null) {
          t = clamp((performance.now() - state.anim) / 530);
          if (t < 1) {
            if (!state.raf) state.raf = requestAnimationFrame(ts => paint(false, ts));
          } else {
            state.anim = null;
          }
        }
      } else if (t >= 1 && state.run && n > 1) {
        slotA = slotForItemIndex(j);
        slotB = slotForItemIndex(j + 1);
        isProductSwap = true;
        t = clamp((p - j - 0.25) / 0.5);
        chosen = t < 0.5 ? j : j + 1;
      }

      select(chosen);

      if (state.cachedReason || !state.enabled || !state.gl || !state.points) {
        return;
      }

      // Zero-DOM-read check: pause WebGL draws completely when scrolled below Cluster 1
      if (y > state.stageBottomY && !state.anim) {
        return;
      }

      if (fromScroll && !state.anim && checkMobileScrollBudget(rafTs)) {
        return;
      }

      if (state.progress < 0) {
        if (canvas) canvas.hidden = false;
        stageRoot.classList.add('is-live');
      }

      const swapVal = isProductSwap ? 1 : 0;
      const stateKeyA = slotA * 2 + swapVal;
      if (state.boundA === stateKeyA && state.boundB === slotB && state.prevT === t) return;

      const gl = state.gl;
      state.prevT = t;
      state.progress = (isProductSwap ? (1 + j) : 0) + t;

      if (state.boundA !== stateKeyA) {
        gl.vertexAttribPointer(state.aa, 4, gl.UNSIGNED_SHORT, true, state.strideBytes, slotA * 8);
        gl.uniform1f(state.uSwap, swapVal);
        state.boundA = stateKeyA;
      }
      if (state.boundB !== slotB) {
        gl.vertexAttribPointer(state.bb, 4, gl.UNSIGNED_SHORT, true, state.strideBytes, slotB * 8);
        state.boundB = slotB;
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(state.uTick, t);
      gl.drawArrays(gl.POINTS, 0, state.points);
      state.draws++;
    }

    function start() {
      if (state.disposed) return;
      try {
        geometry();
        if (syncReason()) {
          off();
          paint(false, 0);
        } else if (!state.ready) {
          const wantTier = stageRoot.clientWidth <= 900 ? 'm' : 'd';
          const cached = DECODED_CHUNKS.get('d') || DECODED_CHUNKS.get(wantTier);
          if (cached && initWebGL(cached)) {
            layout();
          } else {
            paint(false, 0);
            scheduleDeferredChunkLoad();
          }
        } else {
          layout();
        }
      } catch (err) {
        state.ready = false;
        state.webglUnavailable = true;
        syncReason();
        off();
      }
    }

    if (canvas) {
      on(canvas, 'webglcontextlost', ev => {
        ev.preventDefault();
        state.ready = false;
        state.webglUnavailable = true;
        state.program = null;
        state.buf = null;
        syncReason();
        off();
      });
      on(canvas, 'webglcontextrestored', () => {
        state.webglUnavailable = false;
        syncReason();
        const chunk = DECODED_CHUNKS.get(state.loadedTier || (stageRoot.clientWidth <= 900 ? 'm' : 'd'));
        if (chunk) {
          try {
            if (initWebGL(chunk)) layout();
          } catch {
            state.webglUnavailable = true;
            syncReason();
            off();
          }
        } else {
          start();
        }
      });
    }

    on(window, 'scroll', () => {
      if (document.hidden) return;
      if (!state.ready && !state.chunkLoading && !state.cachedReason) {
        requestChunkForViewport();
      }
      if (!state.raf) state.raf = requestAnimationFrame(ts => paint(true, ts));
    }, { passive: true });

    on(window, 'resize', () => {
      clearTimeout(state.resizeTimer);
      state.resizeTimer = window.setTimeout(start, 100);
    });

    if (typeof reduceMq.addEventListener === 'function') {
      on(reduceMq, 'change', start);
    }
    if (navigator.connection && typeof navigator.connection.addEventListener === 'function') {
      on(navigator.connection, 'change', start);
    }
    on(document, 'visibilitychange', () => {
      if (!document.hidden) start();
    });

    // React to Footer "Giảm chuyển động" toggle ([data-spr-reduce] / body.spr-reduced)
    on(document, 'change', ev => {
      if (ev.target && ev.target.matches && ev.target.matches('[data-spr-reduce]')) {
        // Wait microtask for spr-h34-count.js to toggle body.spr-reduced
        queueMicrotask(start);
      }
    });

    if (typeof window.MutationObserver === 'function' && document.body) {
      state.mo = new MutationObserver(() => start());
      state.mo.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'data-spr-static'],
      });
    }

    // Recalculate shields & geometry when copy length changes (W04 ResizeObserver contract)
    if (typeof window.ResizeObserver === 'function') {
      let lastW = stageRoot.clientWidth;
      let lastSolH = solSec ? solSec.offsetHeight : 0;
      state.ro = new ResizeObserver(() => {
        if (state.disposed) return;
        const nw = stageRoot.clientWidth;
        const nh = solSec ? solSec.offsetHeight : 0;
        if (nw === lastW && Math.abs(nh - lastSolH) < 2) return;
        lastW = nw;
        lastSolH = nh;
        clearTimeout(state.resizeTimer);
        state.resizeTimer = window.setTimeout(start, 60);
      });
      state.ro.observe(stageRoot);
      if (solSec) state.ro.observe(solSec);
    }

    start();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!state.disposed) start();
      });
    }

    const api = {
      uid,
      root: stageRoot,
      refresh: () => start(),
      destroy: () => destroy(stageRoot),
      getState: () => ({
        uid,
        stops: state.stops,
        draws: state.draws,
        progress: state.progress,
        index: state.index,
        activeKey: state.activeKey,
        itemKeys: state.items.map(it => it.key),
        proceduralKeys: state.proceduralKeys,
        fallbackMediaKeys: state.fallbackMediaKeys,
        loadedTier: state.loadedTier,
        points: state.points,
        run: state.run,
        pin: state.pin,
        live: stageRoot.classList.contains('is-live'),
        reason: syncReason(),
        listenerCount: state.listenerCount,
        totalInits,
        totalDestroys,
      }),
    };

    INSTANCES.set(stageRoot, { state, api });
    window.inspectFlow = api.getState;
    return api;
  }

  function destroy(rootEl) {
    const stageRoot = (rootEl && INSTANCES.has(rootEl))
      ? rootEl
      : ((rootEl || document).querySelector('[data-spr-flow-root], .spr-w06-stage'));
    if (!stageRoot || !INSTANCES.has(stageRoot)) return false;

    const { state } = INSTANCES.get(stageRoot);
    state.disposed = true;
    totalDestroys++;

    if (state.raf) cancelAnimationFrame(state.raf);
    if (state.probeRaf) cancelAnimationFrame(state.probeRaf);
    clearTimeout(state.resizeTimer);
    if (state.idleTimer) {
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(state.idleTimer);
      clearTimeout(state.idleTimer);
    }

    state.ac.abort();
    if (state.ro) state.ro.disconnect();
    if (state.mo) state.mo.disconnect();

    if (state.gl) {
      if (state.buf) state.gl.deleteBuffer(state.buf);
      if (state.program) state.gl.deleteProgram(state.program);
    }

    state.addedNodes.forEach(n => n.remove());
    if (state.createdCanvas && state.canvas) {
      state.canvas.remove();
    } else if (state.canvas) {
      state.canvas.hidden = true;
    }

    stageRoot.classList.remove('is-live');
    delete stageRoot.dataset.sprFlowUid;
    if (state.track) {
      state.track.style.removeProperty('--pin');
      state.track.style.removeProperty('--run');
    }

    INSTANCES.delete(stageRoot);
    return true;
  }

  function refresh(rootEl) {
    const stageRoot = (rootEl && INSTANCES.has(rootEl))
      ? rootEl
      : ((rootEl || document).querySelector('[data-spr-flow-root], .spr-w06-stage'));
    if (stageRoot && INSTANCES.has(stageRoot)) {
      INSTANCES.get(stageRoot).api.refresh();
      return INSTANCES.get(stageRoot).api;
    }
    return init(stageRoot);
  }

  function getState(rootEl) {
    const stageRoot = (rootEl && INSTANCES.has(rootEl))
      ? rootEl
      : ((rootEl || document).querySelector('[data-spr-flow-root], .spr-w06-stage'));
    if (stageRoot && INSTANCES.has(stageRoot)) {
      return INSTANCES.get(stageRoot).api.getState();
    }
    return { live: false, totalInits, totalDestroys };
  }

  window.SPhotonHomeFlow = { init, destroy, refresh, getState };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => init(), { once: true });
  } else {
    init();
  }
})();
