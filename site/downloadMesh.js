import * as THREE from "./build/three.module.js";

function forEachTriangle(scene, callback) {
  scene.updateMatrixWorld(true);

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
      const matrix = child.matrixWorld.clone();
      if (child.isInstancedMesh) {
        const instanceMatrix = new THREE.Matrix4();
        child.getMatrixAt(instance, instanceMatrix);
        matrix.multiply(instanceMatrix);
      }

      for (let triangle = 0; triangle < triangleCount; triangle++) {
        const offset = triangle * 3;
        const vertices = [0, 1, 2].map((vertex) => {
          const index = indices ? indices[offset + vertex] : offset + vertex;
          return new THREE.Vector3()
            .fromBufferAttribute(positions, index)
            .applyMatrix4(matrix);
        });
        callback(vertices);
      }
    }
  });
}

export function downloadOBJ(scene, renderer, camera, featureName) {
  renderer.render(scene, camera);
  const lines = ["o LIITH"];
  let vertexOffset = 1;

  forEachTriangle(scene, (vertices) => {
    vertices.forEach((vertex) => {
      lines.push(`v ${vertex.x} ${vertex.y} ${vertex.z}`);
    });
    lines.push(
      `f ${vertexOffset} ${vertexOffset + 1} ${vertexOffset + 2}`
    );
    vertexOffset += 3;
  });

  downloadText(lines.join("\n"), `${featureName}.obj`, "text/plain");
}

export function downloadSTL(scene, renderer, camera, featureName) {
  renderer.render(scene, camera);
  const lines = [`solid ${featureName}`];

  forEachTriangle(scene, ([first, second, third]) => {
    const normal = second
      .clone()
      .sub(first)
      .cross(third.clone().sub(first))
      .normalize();
    lines.push(`  facet normal ${normal.x} ${normal.y} ${normal.z}`);
    lines.push("    outer loop");
    [first, second, third].forEach((vertex) => {
      lines.push(`      vertex ${vertex.x} ${vertex.y} ${vertex.z}`);
    });
    lines.push("    endloop", "  endfacet");
  });

  lines.push(`endsolid ${featureName}`);
  downloadText(lines.join("\n"), `${featureName}.stl`, "model/stl");
}

function downloadText(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}