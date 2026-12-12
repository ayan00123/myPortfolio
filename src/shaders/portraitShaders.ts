export const portraitVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uDissolve;
  uniform float uPixelRatio;
  uniform float uBasePointSize;

  attribute vec3 aColor;
  attribute vec3 aRandom;
  attribute float aLuminance;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Gentle organic breathing motion when assembled as 3D dot sculpture
    float activeSculpt = 1.0 - smoothstep(0.0, 0.35, uDissolve);
    vec3 pos = position;
    pos.x += sin(uTime * 1.15 + pos.y * 3.2 + aRandom.y) * 0.0045 * activeSculpt;
    pos.y += cos(uTime * 0.95 + pos.x * 3.0 + aRandom.x * 6.28) * 0.0045 * activeSculpt;
    pos.z += sin(uTime * 1.3 + aRandom.y) * 0.008 * activeSculpt;

    // Staggered dissolve dispersion when clicked
    float delay = aRandom.x * 0.28;
    float progress = clamp((uDissolve - delay) / (1.0 - delay), 0.0, 1.0);
    float easeOut = 1.0 - pow(1.0 - progress, 3.0);

    float angle = aRandom.y + easeOut * 2.2;
    vec2 radial = normalize(pos.xy + vec2(cos(angle), sin(angle)) * 0.15);
    vec3 scatter = vec3(
      radial.x * 1.15 + cos(angle) * 0.45,
      radial.y * 1.15 + sin(angle) * 0.45 + 0.18,
      (aRandom.z - 0.3) * 1.65
    );

    pos += scatter * easeOut * aRandom.z * 1.45;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Crisp dot scaling with depth & dissolve fade
    float lumScale = mix(0.76, 1.18, aLuminance);
    float sizeFade = mix(1.0, 0.18, easeOut);
    gl_PointSize = uBasePointSize * lumScale * sizeFade * uPixelRatio * (3.2 / -mvPosition.z);

    vAlpha = (1.0 - smoothstep(0.15, 0.92, progress)) * mix(0.95, 1.0, aLuminance);
  }
`;

export const portraitFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.01) discard;

    // Circular antialiased dot sprite
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float circle = 1.0 - smoothstep(0.32, 0.5, dist);
    // Subtle contrast boost so dots read vividly against dark backdrop
    vec3 boosted = pow(vColor, vec3(0.94)) * 1.06;

    gl_FragColor = vec4(boosted, circle * vAlpha);
  }
`;
