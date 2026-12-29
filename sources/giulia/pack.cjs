// Node CommonJS. Use the Draco encoder distributed in Three.js 0.174.0.
const fs=require('node:fs'),path=require('node:path'),zip=require('node:zlib'),assert=require('node:assert');
// The distributed encoder is CommonJS in an ESM package.
const local=path.resolve('node_modules/.cache/garage-draco-encoder.cjs');
fs.mkdirSync(path.dirname(local),{recursive:true});
fs.copyFileSync(path.resolve('node_modules/three/examples/jsm/libs/draco/gltf/draco_encoder.js'),local);
const enc=require(local)({});
const source=zip.gunzipSync(fs.readFileSync(process.argv[2]));
const dataStart=28+source.readUInt32LE(12);
const gltf=JSON.parse(source.toString('utf8',20,dataStart-8));
const sourceViews=gltf.bufferViews;
const sourceAccessors=gltf.accessors;
assert.equal(gltf.images,undefined);
function raw(id){
  const a=sourceAccessors[id],view=sourceViews[a.bufferView];
  assert(!a.byteOffset&&!view.byteStride);
  const ArrayClass={5125:Uint32Array,5123:Uint16Array,5126:Float32Array}[a.componentType];
  const array=new ArrayClass(source.buffer,source.byteOffset+dataStart+(view.byteOffset||0),a.count*(a.type==='VEC3'?3:1));
  return array instanceof Uint16Array ? Uint32Array.from(array) : array;
}
const name='KHR_draco_mesh_compression';
gltf.extensionsUsed.push(name);
gltf.extensionsRequired=[...(gltf.extensionsRequired||[]),name];
gltf.accessors=[];
gltf.bufferViews=[];
let size=0,faces=0;
const parts=[];
function accessor(id){
  const {bufferView,...a}=sourceAccessors[id];
  return gltf.accessors.push(a)-1;
}
let min=Infinity,max=0;
for(const shape of gltf.meshes)for(const pr of shape.primitives){
  const {attributes:{POSITION, NORMAL},indices}=pr;
  assert(pr.mode===undefined||pr.mode===4);
  const pos=raw(POSITION),normal=raw(NORMAL),index=raw(indices);
  const count=pos.length/3;
  const builder=new enc.MeshBuilder(),mesh=new enc.Mesh(),encoder=new enc.Encoder(),buf=new enc.DracoInt8Array();
  builder.AddFacesToMesh(mesh,index.length/3,index);
  const attributes={
    POSITION:builder.AddFloatAttributeToMesh(mesh,enc.POSITION,count,3,pos),
    NORMAL:builder.AddFloatAttributeToMesh(mesh,enc.NORMAL,count,3,normal)
  };
  encoder.SetSpeedOptions(4,5);
  encoder.SetAttributeQuantization(enc.POSITION,17);
  encoder.SetAttributeQuantization(enc.NORMAL,13);
  encoder.SetEncodingMethod(enc.MESH_EDGEBREAKER_ENCODING);
  const length=encoder.EncodeMeshToDracoBuffer(mesh,buf);
  assert(length>0);
  const out=Buffer.alloc((length+3)&~3);
  for(let k=0;k<length;++k)out[k]=buf.GetValue(k);
  for(const ob of [mesh,buf,encoder,builder])enc.destroy(ob);
  parts.push(out);
  const bufferView=gltf.bufferViews.push({buffer:0,byteOffset:size,byteLength:length})-1;
  size+=out.length;
  faces+=index.length/3;
  max=Math.max(max,length);min=Math.min(min,length);
  pr.attributes={POSITION:accessor(POSITION),NORMAL:accessor(NORMAL)};
  pr.indices=accessor(indices);
  pr.extensions={[name]:{bufferView,attributes}};
}
gltf.buffers=[{byteLength:size}];
const json=Buffer.from(JSON.stringify(gltf));
const j=Buffer.alloc((json.length+3)&~3,32);
json.copy(j);
const header=Buffer.alloc(20),bin=Buffer.alloc(8);
header.write('glTF');
header.writeUInt32LE(2,4);
header.writeUInt32LE(28+j.length+size,8);
header.writeUInt32LE(j.length,12);
header.write('JSON',16);
bin.writeUInt32LE(size);
bin.write('BIN',4);
const bytes=Buffer.concat([header,j,bin,...parts]);
const result=zip.gzipSync(bytes,{level:9});
fs.writeFileSync(process.argv[3],result);
console.log('Mesh parts / faces / smallest / largest / raw / packed',parts.length,faces,min,max,bytes.length,result.length);
