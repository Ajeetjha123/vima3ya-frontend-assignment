import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const t = (1 + Math.sqrt(5)) / 2;

const baseVertices = [
  [-1, t, 0],
  [1, t, 0],
  [-1, -t, 0],
  [1, -t, 0],
  [0, -1, t],
  [0, 1, t],
  [0, -1, -t],
  [0, 1, -t],
  [t, 0, -1],
  [t, 0, 1],
  [-t, 0, -1],
  [-t, 0, 1],
];

const faceIndices = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

const SCALE = 1.6;

function normalize(v) {
  const len = Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

const positions = [];
const normals = [];

for (const [i0, i1, i2] of faceIndices) {
  const v0 = baseVertices[i0].map((x) => x * SCALE);
  const v1 = baseVertices[i1].map((x) => x * SCALE);
  const v2 = baseVertices[i2].map((x) => x * SCALE);

  const e1 = sub(v1, v0);
  const e2 = sub(v2, v0);
  const n = normalize(cross(e1, e2));

  positions.push(...v0, ...v1, ...v2);
  normals.push(...n, ...n, ...n);
}

const posArray = new Float32Array(positions);
const normArray = new Float32Array(normals);

let minX = Infinity,
  minY = Infinity,
  minZ = Infinity;
let maxX = -Infinity,
  maxY = -Infinity,
  maxZ = -Infinity;
for (let i = 0; i < posArray.length; i += 3) {
  minX = Math.min(minX, posArray[i]);
  minY = Math.min(minY, posArray[i + 1]);
  minZ = Math.min(minZ, posArray[i + 2]);
  maxX = Math.max(maxX, posArray[i]);
  maxY = Math.max(maxY, posArray[i + 1]);
  maxZ = Math.max(maxZ, posArray[i + 2]);
}

const vertexCount = posArray.length / 3; // 60
const posBytes = Buffer.from(posArray.buffer);
const normBytes = Buffer.from(normArray.buffer);

const gltfJson = {
  asset: { version: "2.0", generator: "custom-script/icosahedron" },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ mesh: 0, name: "AbstractGem" }],
  meshes: [
    {
      name: "IcosahedronMesh",
      primitives: [
        {
          attributes: { POSITION: 0, NORMAL: 1 },
          material: 0,
          mode: 4,
        },
      ],
    },
  ],
  accessors: [
    {
      bufferView: 0,
      byteOffset: 0,
      componentType: 5126,
      count: vertexCount,
      type: "VEC3",
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
    },
    {
      bufferView: 1,
      byteOffset: 0,
      componentType: 5126,
      count: vertexCount,
      type: "VEC3",
    },
  ],
  bufferViews: [
    { buffer: 0, byteOffset: 0, byteLength: posBytes.length, target: 34962 },
    {
      buffer: 0,
      byteOffset: posBytes.length,
      byteLength: normBytes.length,
      target: 34962,
    },
  ],
  buffers: [{ byteLength: posBytes.length + normBytes.length }],
  materials: [
    {
      name: "GemMaterial",
      pbrMetallicRoughness: {
        baseColorFactor: [0.05, 0.55, 1.0, 1.0],
        metallicFactor: 0.95,
        roughnessFactor: 0.05,
      },
      doubleSided: true,
    },
  ],
};

function pad4(buf, padByte = 0x00) {
  const rem = buf.length % 4;
  if (rem === 0) return buf;
  const pad = Buffer.alloc(4 - rem, padByte);
  return Buffer.concat([buf, pad]);
}

function buildGLB(json, bin) {
  let jsonBuf = pad4(Buffer.from(JSON.stringify(json), "utf8"), 0x20);
  let binBuf = pad4(bin, 0x00);

  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const glb = Buffer.alloc(totalLen);
  let o = 0;

  glb.writeUInt32LE(0x46546c67, o);
  o += 4;
  glb.writeUInt32LE(2, o);
  o += 4;
  glb.writeUInt32LE(totalLen, o);
  o += 4;

  glb.writeUInt32LE(jsonBuf.length, o);
  o += 4;
  glb.writeUInt32LE(0x4e4f534a, o);
  o += 4;
  jsonBuf.copy(glb, o);
  o += jsonBuf.length;

  glb.writeUInt32LE(binBuf.length, o);
  o += 4;
  glb.writeUInt32LE(0x004e4942, o);
  o += 4;
  binBuf.copy(glb, o);

  return glb;
}

const binData = Buffer.concat([posBytes, normBytes]);
const glbData = buildGLB(gltfJson, binData);

const outDir = path.join(__dirname, "../public/models");
fs.mkdirSync(outDir, { recursive: true });

const outPath = path.join(outDir, "model.glb");
fs.writeFileSync(outPath, glbData);
console.log(` model.glb created — ${(glbData.length / 1024).toFixed(1)} KB`);
console.log(`   Vertices : ${vertexCount} (20 flat-shaded icosahedron faces)`);
