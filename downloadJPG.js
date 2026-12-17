export function downloadJPG(scene, renderer, camera, featureName) {
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);

  const image = renderer.domElement.toDataURL("image/jpeg");
  const link = document.createElement("a");
  link.href = image.replace(/^data:image\/[^;]/, "data:application/octet-stream");
  link.download = `${featureName}.jpg`;
  link.click();
}