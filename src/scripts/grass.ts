/**
 * Wind over the footer tea field.
 *
 * Draws the photo on a WebGL canvas and bends it with gusts that travel left
 * to right: small flutter in each leaf, plus a wider push as a gust passes.
 * Near leaves (bottom) move more than the far rows. The photo stays in the
 * page underneath and is what shows if WebGL or motion is unavailable.
 */
const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
varying vec2 v;uniform sampler2D t;uniform float s;uniform vec2 box,img;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 px=v*box;
 float depth=mix(.18,1.,smoothstep(0.,1.,v.y));
 float size=mix(26.,64.,v.y);
 float gust=smoothstep(.35,.85,n(vec2(px.x/420.-s*.55,v.y*1.6+s*.06)));
 vec2 leaf=vec2(n(px/size+vec2(-s*1.5,s*.35))-.5,n(px/size+vec2(17.-s*1.2,9.-s*.5))-.5);
 vec2 d=leaf*vec2(9.,5.)*(.45+gust)+vec2(gust*9.,-gust*2.5);
 d*=depth*smoothstep(0.,.06,v.y);
 float k=max(box.x/img.x,box.y/img.y);
 vec2 vis=box/(img*k);
 vec2 uv=vec2(.5,0.)+(v-vec2(.5,0.))*vis;
 uv=uv*vec2(.965,.965)+vec2(.0175,0.)-d/(img*k);
 vec4 c=texture2D(t,clamp(uv,.001,.999));
 c.rgb*=1.+(gust-.35)*.14*depth;
 gl_FragColor=c;
}`;

export function initGrass(root: HTMLElement): void {
  const field = root.querySelector<HTMLElement>('[data-grass]');
  const img = field?.querySelector('img');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!field || !img || reduce.matches) return;

  let started = false;
  const start = async () => {
    if (started) return;
    started = true;
    img.loading = 'eager';
    try { await img.decode(); } catch { return; }
    const canvas = document.createElement('canvas');
    canvas.className = 'fields__wind';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, value);
    const u = (name: string) => gl.getUniformLocation(program, name);
    const uTime = u('s'), uBox = u('box');
    gl.uniform2f(u('img'), img.naturalWidth, img.naturalHeight);

    let time = 0, last = 0, raf = 0;
    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => {
      const { clientWidth: w, clientHeight: h } = field;
      const dpr = Math.min(1.5, window.devicePixelRatio);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uBox, w, h);
      draw();
    };
    const frame = (now: number) => {
      time += last ? Math.min(50, now - last) / 1000 : 0;
      last = now;
      field.dataset.windTime = time.toFixed(2);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (root.dataset.playing === 'true') raf = requestAnimationFrame(frame);
    };
    canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); canvas.remove(); field.classList.remove('is-windy'); });
    field.append(canvas);
    new ResizeObserver(size).observe(field);
    size();
    field.classList.add('is-windy');
    root.addEventListener('motionchange', sync);
    reduce.addEventListener('change', () => { canvas.hidden = reduce.matches; field.classList.toggle('is-windy', !reduce.matches); });
    sync();
  };
  new IntersectionObserver((e, io) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); void start(); } }, { rootMargin: '300px' }).observe(field);
}
