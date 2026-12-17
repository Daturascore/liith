import * as THREE from "../build/three.module.js";

function hslToRVB(h, s, l) {
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const x = chroma * (1 - Math.abs(((h * 6) % 2) - 1));
  const m = l - chroma / 2;

  let r = 0,
    g = 0,
    b = 0;
  if (h >= 0 && h < 1 / 6) [r, g, b] = [chroma, x, 0];
  else if (h < 2 / 6) [r, g, b] = [x, chroma, 0];
  else if (h < 3 / 6) [r, g, b] = [0, chroma, x];
  else if (h < 4 / 6) [r, g, b] = [0, x, chroma];
  else if (h < 5 / 6) [r, g, b] = [x, 0, chroma];
  else [r, g, b] = [chroma, 0, x];

  return new THREE.Color(
    Math.min(1, Math.max(0, r + m)),
    Math.min(1, Math.max(0, g + m)),
    Math.min(1, Math.max(0, b + m))
  );
}

export const colorKeys = {
  Spidr: {
    colorStart: hslToRVB(0.67, 1.0, 0.5),
    colorEnd: hslToRVB(1.0, 1.0, 0.5),
  },
  Irris: {
    colorStart: hslToRVB(0.7, 1.0, 0.5),
    colorEnd: hslToRVB(0.85, 1.0, 0.5),
  },
  Aurora: {
    colorStart: hslToRVB(0.62, 1.0, 0.5),
    colorEnd: hslToRVB(0.08, 1.0, 0.5),
  },
  Iriod: {
    colorStart: hslToRVB(0.45, 1.0, 0.47),
    colorEnd: hslToRVB(0.10, 1.0, 0.47),
  },
  Cymagis: {
    colorStart: hslToRVB(0.57, 1.0, 0.47),
    colorEnd: hslToRVB(0.88, 1.0, 0.47),
  },
  Ambril: {
    colorStart: hslToRVB(0.12, 1.0, 0.5),
    colorEnd: hslToRVB(0.6, 1.0, 0.5),
  },

  Nephlaz: {
    colorStart: hslToRVB(0.55, 1.0, 0.5),
    colorEnd: hslToRVB(0.25, 1.0, 0.5),
  },
  Solaris: {
    colorStart: hslToRVB(0.08, 1.0, 0.5),
    colorEnd: hslToRVB(0.92, 1.0, 0.5),
  },
  Coleop: {
    colorStart: hslToRVB(0.52, 1.0, 0.5),
    colorEnd: hslToRVB(0.95, 1.0, 0.7),
  },
  Summr: {
    colorStart: hslToRVB(0.2, 1.0, 0.5),
    colorEnd: hslToRVB(0.95, 0.6, 0.5),
  },
 
  Monochroma: {
    colorStart: new THREE.Color("white"),
    colorEnd: new THREE.Color("black"),
  },
};

export const dichroicShader = {
  uniforms: {
    time: { value: 0.0 },
    lineColorStart: { value: null },
    lineColorEnd: { value: null },
    fullColor: { value: new THREE.Color("black") },
    emissiveColor: { value: new THREE.Color("rgb(255, 255, 255)") },
    emissiveIntensity: { value: 0.0 },
    useXZ: { value: false },
  },

  vertexShader: `
   
    varying vec3 worldDirection; 
    varying vec3 worldPosition; 

    void main() {
         
        vec4 worldPos = instanceMatrix * vec4(position, 1.0);
        worldPosition = worldPos.xyz;
        worldDirection = normalize(normalMatrix * normal);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,

  fragmentShader: `
  uniform vec3 lineColorStart;
  uniform vec3 lineColorEnd;
  uniform vec3 fullColor;
  uniform vec3 emissiveColor;
  uniform float emissiveIntensity;

  varying vec3 worldDirection;
  varying vec3 worldPosition;
  float lineWidthFactor = 0.5;  

  void main() {

      vec2 coord = worldPosition.xz * 1.0;  

      vec2 grid = abs(fract(coord) - 0.5) / fwidth(coord) * lineWidthFactor;
      float line = min(grid.x, grid.y); 
      float colorFactor = 1.0 - smoothstep(0.6, 0.85, line);  

      float t = smoothstep(-0.8, 0.8, worldDirection.x);  
      vec3 mixedColor = mix(lineColorStart, lineColorEnd, t);

      vec3 emissive = emissiveColor * emissiveIntensity * colorFactor;

      vec3 baseColor = mix(mixedColor, fullColor, 0.01);  

      vec3 finalColor = mix(baseColor, fullColor, smoothstep(0.6, 1.0, line));  

      gl_FragColor = vec4(finalColor + emissive, 1.0);
  }
  `,
};
