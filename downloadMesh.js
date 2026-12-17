import * as THREE from "./build/three.module.js";

function forEachTriangle(scene, callback) {
  scene.updateMatrixWorld(true);

  const instanceMatrix = new THREE.Matrix4();
  const matrix = new THREE.Matrix4();
  const vertices = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ];

  scene.children.forEach((child) => {
    if (!child.isMesh && !child.isInstancedMesh) return;

    const geometry = child.geometry;
    const positions = geometry.attributes.position;
    if (!positions) return;

    const indices = geometry.index?.array;
    const triangleCount = indices
      ? indices.length / 3
      : positions.count / 3;
    const instanceCount = child.isInstancedMesh ? child.count : 1;

    for (let instance = 0; instance < instanceCount; instance++) {
      if (child.isInstancedMesh) {
        child.getMatrixAt(instance, instanceMatrix);
        if (instanceMatrix.determinant() === 0) continue;
        matrix.copy(child.matrixWorld).multiply(instanceMatrix);
      } else {
        matrix.copy(child.matrixWorld);
      }

      for (let triangle = 0; triangle < triangleCount; triangle++) {
        const offset = triangle * 3;
        for (let vertex = 0; vertex < 3; vertex++) {
          const index = indices ? indices[offset + vertex] : offset + vertex;
          vertices[vertex]
            .fromBufferAttribute(positions, index)
            .applyMatrix4(matrix);
        }
        callback(vertices[0], vertices[1], vertices[2]);
      }
    }
  });
}

export function downloadOBJ(scene, renderer, camera, featureName) {
  renderer.render(scene, camera);
  const lines = ["o LIITH"];
  const vertexIndices = new Map();
  let vertexOffset = 0;

  function getVertexIndex(vertex) {
    const key = `${vertex.x},${vertex.y},${vertex.z}`;
    let index = vertexIndices.get(key);
    if (index === undefined) {
      index = ++vertexOffset;
      vertexIndices.set(key, index);
      lines.push(`v ${vertex.x} ${vertex.y} ${vertex.z}`);
    }
    return index;
  }

  forEachTriangle(scene, (first, second, third) => {
    lines.push(
      `f ${getVertexIndex(first)} ${getVertexIndex(second)} ${getVertexIndex(third)}`
    );
  });

  downloadText(lines.join("\n"), `${featureName}.obj`, "text/plain");
}

export function downloadSTL(scene, renderer, camera, featureName) {
  renderer.render(scene, camera);
  let triangleCount = 0;
  forEachTriangle(scene, () => {
    triangleCount++;
  });

  if (triangleCount > 0xffffffff) {
    throw new RangeError("STL export exceeds the binary triangle limit.");
  }

  const buffer = new ArrayBuffer(84 + triangleCount * 50);
  const bytes = new Uint8Array(buffer);
  const header = new TextEncoder().encode(`LIITH ${featureName}`);
  bytes.set(header.subarray(0, 80));

  const view = new DataView(buffer);
  view.setUint32(80, triangleCount, true);
  let offset = 84;
  const edge1 = new THREE.Vector3();
  const edge2 = new THREE.Vector3();
  const normal = new THREE.Vector3();

  function writeFloat(value) {
    view.setFloat32(offset, value, true);
    offset += 4;
  }

  forEachTriangle(scene, (first, second, third) => {
    normal
      .subVectors(second, first)
      .cross(edge1.subVectors(third, first))
      .normalize();
    [normal, first, second, third].forEach((vector) => {
      writeFloat(vector.x);
      writeFloat(vector.y);
      writeFloat(vector.z);
    });
    view.setUint16(offset, 0, true);
    offset += 2;
  });

  downloadBlob(new Blob([buffer], { type: "model/stl" }), `${featureName}.stl`);
}

function downloadText(content, filename, type) {
  downloadBlob(new Blob([content], { type }), filename);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}