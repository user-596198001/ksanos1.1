/* =====================================================================
   The showroom: walls, strip lights, wet floor, reflections and weather,
   drawn on the graphics card in one WebGL fragment shader. The car itself
   is a crisp SVG on top; its picture is also sent to the card so the floor
   can reflect it. It draws only when something changes (or it is raining),
   lowers its own resolution on a slow machine, and stops when hidden.
   KSANShowroom(canvas) -> { car, place, mood, lights, look } or null
   ===================================================================== */
window.KSANShowroom = function (cv) {
  'use strict';
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return null;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = ['precision highp float;uniform vec2 R;uniform float T,G,L,M,D;uniform vec4 C;uniform vec2 P,H;uniform vec3 A,B,K;uniform sampler2D S;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}',
    /* light coming off the back wall at uv (y up from the floor line, in screen heights) */
    'vec3 wall(vec2 u){float a=R.x/R.y;vec3 c=mix(B,A,smoothstep(.0,.62,u.y)*.8);c+=B*.55*exp(-pow((u.x-a*.42)*1.25,2.)*2.)*exp(-u.y*3.);',
    'float px=fract(u.x*5.2+P.x*.05);c*=1.-.28*smoothstep(.012,.0,abs(px-.5)-.002);',
    'for(int i=0;i<4;i++){float f=float(i);vec2 o=vec2(a*(.08+.25*f)-P.x*.02,1.-G-.032-P.y*.004);float d=seg(u,o,o+vec2(a*.17,0.));vec3 t=i==2?K:vec3(1.,.97,.93);c+=t*(smoothstep(.006,.002,d)*1.6+.016/(d+.03)+.0016/(d*d+.004))*D;}',
    'return c;}',
    'float drop(vec2 p,float t){vec2 i=floor(p),f=fract(p)-.5;float r=h(i),q=fract(t*.8+r);f-=(vec2(h(i+3.),h(i+7.))-.5)*.5;float d=length(f)-q*.42;return sin(d*46.)*exp(-abs(d)*16.)*(1.-q);}',
    'void main(){vec2 u=gl_FragCoord.xy/R.y;float a=R.x/R.y,y=u.y-G;vec3 c;',
    'if(y>0.){c=wall(vec2(u.x,y));if(M>1.5){vec2 q=vec2(u.x*46.+u.y*6.,u.y*3.2+T*3.4);float s=smoothstep(.93,1.,n(vec2(floor(q.x),q.y+h(vec2(floor(q.x),1.))*20.)))*smoothstep(.5,.1,abs(fract(q.x)-.5));c+=s*.10*vec3(.7,.8,1.);}}',
    'else{float z=G/max(G+0.02+y,.02);z=.55/(-y+.10);vec2 w=vec2((u.x-a*.5+P.x*.03)*z*1.3,z*2.2);',
    'float ro=n(w*3.)*.5+n(w*11.)*.3;vec2 b=vec2((n(w*vec2(9.,5.))-.5)*.010,(n(w*vec2(7.,3.)+4.)-.5)*.022);',
    'if(M>1.5){float r=drop(w*3.1,T)+drop(w*4.7+9.,T+.4);b+=vec2(r*.006,r*.010);}',
    'vec3 rf=wall(vec2(u.x,-y*1.55)+b*vec2(1.,3.));float wet=M>1.5?.72:M>.5?.5:.42;c=mix(B*.42,rf*.8,wet*(.62+.38*ro))*(1.-.35*smoothstep(0.,G,-y));',
    'vec2 gr=abs(fract(w*vec2(.9,.62))-.5);float ln=smoothstep(.492,.5,max(gr.x,gr.y));c+=ln*.035*smoothstep(G,.02,-y)*vec3(1.);',
    'vec2 cu=vec2((u.x*R.y-C.x)/C.z,(C.y-(C.y-u.y*R.y)-C.y)/C.w);float gy=C.y/R.y;float dy=gy-u.y;',
    'if(L>.5&&dy>0.){vec2 q=vec2((u.x*R.y-C.x)/C.z+b.x*.9,dy*R.y/C.w/.62+b.y*2.);vec4 s=q.x>0.&&q.x<1.&&q.y<1.&&q.y>0.?texture2D(S,vec2(q.x,q.y)):vec4(0.);c=mix(c,s.rgb/max(s.a,.001),s.a*(M>1.5?.52:.36)*(1.-q.y*.75));}',
    'if(L>.5){vec2 e=vec2((u.x*R.y-C.x-C.z*.5)/(C.z*.47),(u.y-gy)/.030);c*=1.-.72*exp(-dot(e,e)*1.6);}',
    '}',
    /* headlights: a cone from the nose, a pool on the floor */
    'if(L>1.5){vec2 o=H/R.y,q=u-o;float x=max(q.x,0.),g=smoothstep(-.004,.02,q.x)*exp(-x*2.3)*exp(-pow((q.y+x*.07)/(.012+x*.17),2.));c+=vec3(1.,.95,.84)*g*(.62+.12*n(u*9.-T*.1));c+=vec3(1.,.96,.86)*.05/(1.+dot(q,q)*900.);if(y<0.){vec2 e=vec2((u.x-o.x-.26)/.24,(y+.07)/.05);c+=vec3(1.,.94,.82)*.34*exp(-dot(e,e));}}',
    'c+=(h(gl_FragCoord.xy+fract(T))-.5)*.012;c*=1.-.30*pow(length((u-vec2(a*.5,.5))/vec2(a*.62,.72)),3.);c=c/(1.+c*.32);gl_FragColor=vec4(pow(max(c,0.),vec3(.92)),1.);}'].join('\n');
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn('showroom: ' + gl.getShaderInfoLog(o)); return null; } return o; }
  var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return null;
  var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['R', 'T', 'G', 'L', 'M', 'D', 'C', 'P', 'H', 'A', 'B', 'K', 'S'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
  var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
  /* wall colour, floor glow, accent tube */
  var MOOD = [[[.045, .047, .055], [.150, .155, .175], [1, .46, .2]], [[.055, .035, .06], [.30, .15, .10], [1, .40, .16]], [[.022, .032, .05], [.075, .10, .145], [.45, .7, 1]]];
  var S = { mood: 0, lights: 0, has: 0, rect: [0, 0, 1, 1], ground: .3, dim: 0, px: 0, py: 0, tx: 0, ty: 0, hx: 0, hy: 0 }, scale = Math.min(1.5, window.devicePixelRatio || 1), raf = 0, until = 0, t0 = performance.now(), slow = 0, lastT = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches, dead = false;
  function frame(t) {
    raf = 0; if (dead || document.hidden) return;
    var w = Math.round(cv.clientWidth * scale), h = Math.round(cv.clientHeight * scale); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    S.px += (S.tx - S.px) * .09; S.py += (S.ty - S.py) * .09; S.dim += (1 - S.dim) * .06; var c = MOOD[S.mood], r = S.rect;
    gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, (t - t0) / 1000 % 1000); gl.uniform1f(U.G, S.ground); gl.uniform1f(U.L, S.has ? S.lights ? 2 : 1 : 0); gl.uniform1f(U.M, S.mood); gl.uniform1f(U.D, S.dim); gl.uniform4f(U.C, r[0] * scale, r[1] * scale, r[2] * scale, r[3] * scale); gl.uniform2f(U.P, S.px, S.py); gl.uniform2f(U.H, S.hx * scale, S.hy * scale); gl.uniform3fv(U.A, c[0]); gl.uniform3fv(U.B, c[1]); gl.uniform3fv(U.K, c[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3); cv.dataset.frames = (+cv.dataset.frames || 0) + 1;
    if (lastT && t - lastT < 400) { slow = t - lastT > 26 ? slow + 1 : Math.max(0, slow - .5); if (slow > 14 && scale > .5) { scale = Math.max(.5, scale * .75); slow = 0; } } lastT = t;
    if ((S.mood === 2 && !still) || t < until || Math.abs(S.tx - S.px) > .004 || S.dim < .995) raf = requestAnimationFrame(frame); else lastT = 0;
  }
  function wake(ms) { until = Math.max(until, performance.now() + (ms || 0)); if (!raf) raf = requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); }); addEventListener('resize', function () { wake(100); });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; cv.hidden = true; });
  return {
    /* rect in CSS pixels from the canvas's bottom left: x, ground y, width, height of the car picture above the ground */
    lamp: function (x, y) { S.hx = x; S.hy = y; },
    place: function (x, y, w, h) { S.rect = [x, y, w, h]; S.ground = (y + h * .16) / Math.max(1, cv.clientHeight); wake(60); },
    car: function (img) { try { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); S.has = 1; } catch (e) { S.has = 0; } wake(60); }, clear: function () { S.has = 0; wake(); },
    mood: function (m) { S.mood = m; S.dim = still ? 1 : .15; wake(); }, lights: function (on) { S.lights = on ? 1 : 0; wake(); }, look: function (x, y) { if (still) return; S.tx = x; S.ty = y; wake(); }, wake: wake
  };
};
