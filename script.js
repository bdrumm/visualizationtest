// Basic Three.js scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Dummy data for the last 7 days (amplitudes)
const dummyData = [0.1, 0.3, 0.2, 0.5, 0.4, 0.6, 0.3];

// Shaders
const vertexShader = `
  uniform float time;
  uniform float amplitudes[7];
  varying float vDisplacement;

  void main() {
    vec3 pos = position;

    // Cycle through days, with smooth transition
    float day_period = 5.0; // seconds per day, shortened for demo
    float day_progress = mod(time, day_period) / day_period;
    int current_day = int(mod(floor(time / day_period), 7.0));
    int next_day = int(mod(float(current_day + 1), 7.0));

    float current_amplitude = amplitudes[current_day];
    float next_amplitude = amplitudes[next_day];

    float amplitude = mix(current_amplitude, next_amplitude, day_progress);

    vDisplacement = sin(pos.x * 5.0 + time) * amplitude + sin(pos.y * 5.0 + time) * amplitude;
    pos.z += vDisplacement;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = `
  varying float vDisplacement;

  void main() {
    // A more bluish, watery color scheme
    float r = 0.1 + abs(vDisplacement) * 1.5;
    float g = 0.3 + abs(vDisplacement) * 1.0;
    float b = 0.8;
    gl_FragColor = vec4(r, g, b, 1.0);
  }
`;

// Uniforms
const uniforms = {
  time: { value: 0.0 },
  amplitudes: { value: dummyData }
};

// Wave geometry and material
const geometry = new THREE.PlaneGeometry(10, 10, 100, 100);
const material = new THREE.ShaderMaterial({
  uniforms: uniforms,
  vertexShader: vertexShader,
  fragmentShader: fragmentShader,
});

const plane = new THREE.Mesh(geometry, material);
scene.add(plane);

camera.position.z = 5;
plane.rotation.x = -Math.PI / 4;

// Animation loop
const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);

    uniforms.time.value = clock.getElapsedTime();

    renderer.render(scene, camera);
}

animate();

// Handle window resizing
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
