(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,9558,e=>{"use strict";var t=e.i(69808),r=e.i(40335),i=e.i(9869);e.s(["AppFolder",0,function({groups:e}){let[n,a]=(0,r.useState)(!1),o=(0,r.useRef)(null);function l(e){n&&"Escape"===e.key&&(e.preventDefault(),a(!1),o.current?.focus({preventScroll:!0}))}return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsxs)("button",{ref:o,type:"button",className:"app-launcher-card app-launcher-more app-folder-trigger","aria-expanded":n,"aria-controls":"all-meemon-apps",onClick:()=>a(e=>!e),onKeyDown:l,children:[(0,t.jsx)("span",{className:"app-launcher-art",children:(0,t.jsx)("img",{src:i.raisedAppIcons.more,alt:"",width:"384",height:"384","data-meemon-app-icon-image":""})}),(0,t.jsx)("span",{className:"app-launcher-copy",children:(0,t.jsx)("strong",{children:"แอปอื่น ๆ"})})]}),(0,t.jsxs)("div",{className:"all-apps-panel",id:"all-meemon-apps",hidden:!n,inert:!n,onKeyDown:l,children:[(0,t.jsx)("div",{className:"all-apps-heading",children:(0,t.jsx)("h3",{children:"แอปทั้งหมด"})}),(0,t.jsx)("div",{className:"all-apps-groups",children:e.map(e=>(0,t.jsxs)("section",{className:"all-app-group",children:[(0,t.jsx)("div",{className:"all-app-group-heading",children:(0,t.jsx)("h4",{children:e.title})}),(0,t.jsx)("div",{className:"all-app-list",children:e.apps.map(e=>(0,t.jsxs)("a",{href:e.href,className:"all-app-link","data-meemon-app-launch":"","data-meemon-app-icon":e.image,"data-meemon-app-label":e.label,children:[(0,t.jsx)("span",{className:"all-app-icon",children:(0,t.jsx)("img",{src:e.image,alt:"",width:"640",height:"640",loading:"lazy","data-meemon-app-icon-image":""})}),(0,t.jsx)("span",{children:(0,t.jsx)("strong",{children:e.label})})]},e.href))})]},e.title))})]})]})}])},15810,e=>{"use strict";var t=e.i(69808),r=e.i(40335);let i=`#version 300 es
void main() {
  vec2 corners[3] = vec2[3](vec2(-1, -1), vec2(3, -1), vec2(-1, 3));
  gl_Position = vec4(corners[gl_VertexID], 0, 1);
}`,n=`#version 300 es
precision highp float;

uniform sampler2D photo;
uniform vec2 lensSize;
uniform vec2 bufferSize;
uniform vec4 photoBounds;
uniform vec2 highlightPoint;
uniform float cornerRadius;
out vec4 color;

vec3 sceneColor(vec2 point) {
  return texture(photo, (point - photoBounds.xy) / photoBounds.zw).rgb;
}

void main() {
  vec2 point = vec2(gl_FragCoord.x, bufferSize.y - gl_FragCoord.y) * lensSize / bufferSize;
  vec2 centered = point - lensSize * 0.5;
  vec2 shoulder = abs(centered) - lensSize * 0.5 + cornerRadius;
  vec2 outside = max(shoulder, 0.0);
  float distance = length(outside) + min(max(shoulder.x, shoulder.y), 0.0) - cornerRadius;
  float edgeWidth = max(fwidth(distance), 0.2);
  float coverage = 1.0 - smoothstep(-edgeWidth, edgeWidth, distance);
  if (coverage < 0.001) discard;

  vec2 rimDirection = length(outside) > 0.01
    ? normalize(outside) * sign(centered)
    : (shoulder.x > shoulder.y ? vec2(sign(centered.x), 0.0) : vec2(0.0, sign(centered.y)));
  float depth = max(-distance, 0.0);
  float lip = 1.0 - smoothstep(0.0, 9.0, depth);
  float tilt = 0.92 * lip;
  vec3 normal = vec3(rimDirection * tilt, sqrt(1.0 - tilt * tilt));
  vec3 ray = refract(vec3(0, 0, -1), normal, 1.0 / 1.46);
  float thickness = 21.0 * smoothstep(0.0, 1.6, depth);
  vec2 offset = ray.xy * thickness / max(-ray.z, 0.15);

  vec3 transmitted = sceneColor(point + offset);
  vec3 reflected = sceneColor(point + rimDirection * 10.0);
  float lighting = 0.65 + 0.35 * dot(rimDirection, normalize(vec2(-0.55, -1.0)));
  float highlight = 1.0 - smoothstep(0.0, 52.0, length(point - highlightPoint));
  vec3 material = mix(transmitted, vec3(0.105, 0.075, 0.11), 0.59);
  material += reflected * lighting * lip * lip * (0.17 + 0.16 * highlight);
  material += vec3(1.0, 0.93, 0.83) * lighting * exp(-depth / 0.9) * 0.22;
  color = vec4(material, coverage);
}`;function a(e,t,r){let i=e.createShader(t);return i?(e.shaderSource(i,r),e.compileShader(i),e.getShaderParameter(i,e.COMPILE_STATUS))?i:(e.deleteShader(i),null):null}e.s(["HeroGlassCaption",0,function({imageSrc:e}){let o=(0,r.useRef)(null),l=(0,r.useRef)(null);return(0,r.useEffect)(()=>{let e,t=o.current,r=l.current,s=t?.closest("figure"),c=s?.querySelector("img");if(!t||!r||!s||!c)return;let d=window.matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)"),h=window.matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)"),m=null,p=0,u=()=>{if(p=0,d.matches||!c.complete||!c.naturalWidth)return void t.removeAttribute("data-refracted");void 0===e&&(e=function(e){let t=e.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!0,powerPreference:"low-power"});if(!t)return null;let r=a(t,t.VERTEX_SHADER,i),o=a(t,t.FRAGMENT_SHADER,n),l=t.createProgram();if(l&&r&&o&&(t.attachShader(l,r),t.attachShader(l,o),t.linkProgram(l)),t.deleteShader(r),t.deleteShader(o),!l||!t.getProgramParameter(l,t.LINK_STATUS))return t.deleteProgram(l),null;let s=t.createTexture();if(!s)return t.deleteProgram(l),null;t.useProgram(l),t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR);let c=t.getUniformLocation(l,"lensSize"),d=t.getUniformLocation(l,"bufferSize"),h=t.getUniformLocation(l,"photoBounds"),m=t.getUniformLocation(l,"highlightPoint"),p=t.getUniformLocation(l,"cornerRadius"),u="";return{draw(r,i,n){if(t.isContextLost())return!1;let a=e.getBoundingClientRect(),o=r.getBoundingClientRect();if(!a.width||!a.height||!o.width||!o.height)return!1;let l=r.currentSrc||r.src;if(u!==l)try{t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,r),t.generateMipmap(t.TEXTURE_2D),u=l}catch{return!1}let s=Math.min(o.width/r.naturalWidth,o.height/r.naturalHeight),g=r.naturalWidth*s,f=r.naturalHeight*s,v=Math.min(window.devicePixelRatio||1,2),E=Math.round(a.width*v),x=Math.round(a.height*v);return e.width!==E&&(e.width=E),e.height!==x&&(e.height=x),t.viewport(0,0,E,x),t.clear(t.COLOR_BUFFER_BIT),t.uniform2f(c,a.width,a.height),t.uniform2f(d,E,x),t.uniform2f(m,n?n.x-a.left:-100,n?n.y-a.top:-100),t.uniform4f(h,o.left-a.left+(o.width-g)/2,o.top-a.top+(o.height-f)/2,g,f),t.uniform1f(p,Math.min(i,a.width/2,a.height/2)),t.drawArrays(t.TRIANGLES,0,3),!0},dispose(){t.deleteTexture(s),t.deleteProgram(l)}}}(r));let o=Number.parseFloat(getComputedStyle(t).borderTopLeftRadius)||0,l=h.matches?m:null;t.toggleAttribute("data-refracted",!!e?.draw(c,o,l))};function g(){p||(p=window.requestAnimationFrame(u))}function f(t){"touch"!==t.pointerType&&h.matches&&!d.matches&&e&&(m={x:t.clientX,y:t.clientY},g())}function v(){m&&(m=null,g())}function E(e){e.preventDefault(),t.removeAttribute("data-refracted")}function x(){e=void 0,g()}let T=new ResizeObserver(g);return T.observe(t),T.observe(c),c.addEventListener("load",g),s.addEventListener("pointermove",f),s.addEventListener("pointerleave",v),r.addEventListener("webglcontextlost",E),r.addEventListener("webglcontextrestored",x),d.addEventListener("change",g),h.addEventListener("change",v),window.addEventListener("resize",g),g(),()=>{T.disconnect(),c.removeEventListener("load",g),s.removeEventListener("pointermove",f),s.removeEventListener("pointerleave",v),r.removeEventListener("webglcontextlost",E),r.removeEventListener("webglcontextrestored",x),d.removeEventListener("change",g),h.removeEventListener("change",v),window.removeEventListener("resize",g),window.cancelAnimationFrame(p),e?.dispose(),t.removeAttribute("data-refracted")}},[e]),(0,t.jsxs)("figcaption",{className:"hero-glass-caption",ref:o,children:[(0,t.jsx)("canvas",{"aria-hidden":"true",ref:l}),(0,t.jsx)("span",{children:"การ์ดทอง Meemon 7 เดือน 7"})]})}])}]);