// Loaded only through play.html's import map. Preserve the original deformation,
// triangle order and filtering, with the editor renderer as a CPU fallback.
export * from './head.js?v=2&original';
import {paintBody as software,cage as originalCage} from './head.js?v=2&original';
let renderer,disabled=false;
function init(img,rows){
 const surface=document.createElement('canvas');
 const gl=surface.getContext('webgl2',{alpha:true,failIfMajorPerformanceCaveat:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true});
 if(!gl)return null;
 surface.addEventListener('webglcontextlost',()=>{disabled=true;renderer=null});
 const program=gl.createProgram();
 function shader(type,source){
  const s=gl.createShader(type);
  gl.shaderSource(s,'#version 300 es\n'+source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('shader');
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`layout(location=0) in vec2 xy;
 layout(location=1) in vec2 uv;
 out vec2 tex;
 void main(){tex=uv;gl_Position=vec4(xy,0.,1.);}`);
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D src;
 in vec2 tex;
 out vec4 color;
 void main(){color=texture(src,tex);}`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link');
 gl.useProgram(program);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 const cols=rows[0].length,vertices=new Float32Array(rows.length*cols*4),indices=[];
 for(let r=1;r<rows.length;r++)for(let c=1;c<cols;c++){
  const a=(r-1)*cols+c-1;
  indices.push(a,a+1,a+cols+1,a,a+cols+1,a+cols)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,2,gl.FLOAT,false,16,i*8)}
 if(gl.getError()!==gl.NO_ERROR)throw Error('mesh');
 let previous='';
 return (ctx,body,geometry,opacity)=>{
  const m=geometry.affine,signature=[m.a,m.b,m.c,m.d,m.e,m.f].join();
  if(previous!==signature){
   // Leave a narrow margin around the actual mesh instead of rasterizing empty padding.
   const pad=120,w=img.width+pad*2,h=img.height+pad*2;
   if(surface.width!==w){surface.width=w;surface.height=h;gl.viewport(0,0,w,h)}
   let i=0;
   for(const row of geometry.rows)for(const p of row){
    vertices[i++]=2*(p.x+pad)/w-1;vertices[i++]=1-2*(p.y+pad)/h;
    vertices[i++]=p.u/img.width;vertices[i++]=p.v/img.height
   }
   gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
   previous=signature
  }
  ctx.save();ctx.globalAlpha*=opacity;
  ctx.transform(body.a,body.b,body.c,body.d,body.e,body.f);
  ctx.drawImage(surface,-120,-120);ctx.restore()
 }
}
export function paintBody(ctx,body,img,geometry,opacity){
 if(!disabled){
  try{
   renderer??=init(img,geometry.rows);
   if(renderer)return renderer(ctx,body,geometry,opacity)
  }catch{renderer=null}
  disabled=true
 }
 software(ctx,body,img,geometry,opacity)
}
// Resting or held poses reuse the last set of mesh points without rounding angles.
let lastKey,lastCage;
export function cage(read){
 const key=['tilt','nod','shake','shiftX','shiftY','stretch'].map(k=>read('head',k)).join();
 if(lastKey!==key){lastCage=originalCage(read);lastKey=key}
 return lastCage
}
