// Render the overhead view once in a browser with Three.js. Only the WebP ships with the site.
import * as T from "three";

const tau = Math.PI * 2;
const { cos, sin, pow, sign } = Math;

export function renderTsukiYo() {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(1640, 1000);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-41, 41, 22, -28, .1, 300);
  camera.position.z = 150;

  // Each horizontal ring specifies the x and y radii, height and roundness.
  function shell(rows, n = 192) {
    const verts = [],
      indices = [];
    for (let j = 0; j < rows.length; j++) {
      const [rx, ry, z, a = 1] = rows[j];
      const shape = t => sign(t) * pow(Math.abs(t), a);
      for (let i = 0; i < n; i++) {
        const v = tau * i / n;
        verts.push(rx * shape(cos(v)), ry * shape(sin(v)), z);
        if (j) {
          const k = (j - 1) * n + i,
            l = (j - 1) * n + (i + 1) % n;
          indices.push(k, l, k + n, l, l + n, k + n);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }

  function add(geo, mat) {
    const obj = new T.Mesh(geo, mat);
    scene.add(obj);
    return obj;
  }

  // Shade the shoulder from directly above. The blue deepens under the cap,
  // then gives way to clear glass and reflected light along the outer rim.
  const glassMaterial = new T.ShaderMaterial({
    vertexShader: `
    varying vec3 P, N;
    void main() {
      P = position;
      N = normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
   `,
    fragmentShader: `
    varying vec3 P, N;
    float lobe(vec3 reflection, vec3 light, float power){
      return pow(max(0.,dot(reflection,normalize(light))),power);
    }
    float band(float a,float c,float w) {return exp(-pow(abs((a-c)/w),2.));}
    void main(){
      vec3 n=normalize(N);
      vec3 r=reflect(vec3(0.,0.,-1.),n);
      vec2 xy=P.xy;
      float d=pow(pow(abs(xy.x/39.),2.44)+pow(abs(xy.y/18.8),2.44),1./2.44);
      float a=atan(xy.y,xy.x);
      float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.984,78.243)))*43758.545312);
      vec3 ink=mix(vec3(.017,.079,.14),vec3(.075,.296,.397),smoothstep(.33,.91,d));
      ink+=vec3(.016,.081,.113)*band(d,.863,.083)*(.7+.3*cos(a*4.));
      ink*=1.-.56*band(d,.919,.021);
      ink*=.49+.51*smoothstep(15.,24.,length(xy-vec2(3.,-4.)));
      float ripple=.6+.26*sin(8.*a)+.1*cos(45.*a)+.04*cos(145.*a);
      vec3 glass=vec3(.14,.35,.37)+vec3(.42,.48,.45)*ripple;
      glass+=vec3(.3)*band(d,.944,.009)-vec3(.22)*band(d,.964,.006);
      glass+=vec3(.35)*band(d,.979,.012)*(.5+.5*cos(a*7.-2.));
      vec3 col=mix(ink,glass,smoothstep(.918,.955,d));
      vec3 reflected=vec3(.9,.98,1.);
      float spec=.0;
      spec+=.32*lobe(r,vec3(-.7,.9,.8),8.);
      spec+=.72*lobe(r,vec3(-.75,.72,.54),90.);
      spec+=.88*lobe(r,vec3(-1.,.15,-.42),50.);
      spec+=.82*lobe(r,vec3(.72,.32,.38),100.);
      spec+=.45*lobe(r,vec3(.82,-.6,-.21),55.);
      spec+=.8*lobe(r,vec3(-.1,.7,-.65),80.);
      spec+=.38*band(r.y,.86,.034)*smoothstep(.0,.35,r.z);
      spec+=.7*band(r.x,-.56,.043)*smoothstep(.0,.24,r.y)*smoothstep(.0,.7,r.z);
      spec+=.40*band(r.x,.88,.022)*smoothstep(.05,.28,-r.y)*smoothstep(.0,.35,r.z);
      spec+=.49*band(d,.897,.006)*(.47+.53*sin(a*7.));
      spec+=.5*band(d,.994,.003);
      col+=reflected*spec;
      col+=.02*(grain-.5);
      float opacity=1.-.19*smoothstep(.93,.964,d);
      gl_FragColor=vec4(col,opacity);
    }
   `
  });
  add(shell([
    [.01, .01, 0],
    [35, 16, 0, .82],
    [38, 18, 2, .82],
    [39, 18.8, 5, .82],
    [39, 18.8, 37, .82],
    [38.9, 18.75, 39, .82],
    [38.35, 18.57, 40.5, .82],
    [37.5, 18.25, 41.5, .82],
    [36.3, 17.8, 42.4, .82],
    [34.8, 17.37, 43.3, .82],
    [31, 16.75, 44.7, .83],
    [26, 16.25, 46, .88],
    [21, 15.5, 47.1, .93],
    [17.8, 14.9, 47.7],
    [15.9, 14.1, 48.1],
    [13, 13, 48.8],
    [12.1, 12.1, 49.6],
    [11.9, 11.9, 51.2],
    [11.9, 11.9, 60],
    [0, 0, 60],
  ]), glassMaterial);
  const light = new T.DirectionalLight(0xfff7e2, 3.3);
  light.position.set(-35, 55, 90);
  const rim = new T.DirectionalLight(0xdaf8ff, 1.4);
  rim.position.set(80, -25, 35);
  scene.add(light, rim, new T.HemisphereLight(0xfffaf6, 0x7a9fcb, 1.32));
  // A pair of metallic cords cast a thin contact shadow on the neck.
  const metal = new T.MeshPhongMaterial({
    color: 0xbabec6,
    specular: 0xb3bec4,
    shininess: 17
  });
  function thread(pts, w = .37) {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
    const g = new T.TubeGeometry(curve, 96, w, 12, false);
    add(g, new T.MeshBasicMaterial({
      color: 0x000f17,
      opacity: .66,
      transparent: true
    })).position.set(.45, -.75, -1.25);
    add(g, metal);
  }
  thread([[-9, -7, 51], [-13, -10, 50], [-13.8, -12.5, 51], [-12.4, -13.5, 51.5], [-10, -12, 51.7], [-9, -9, 51]]);
  thread([[-7, -11, 51], [-11, -13, 51.3], [-13, -12.1, 52], [-13.9, -10.5, 51.8], [-12.5, -9, 51.6], [-11, -10, 51]]);
  thread([
    [-11, -11, 52],
    [-15.2, -13.2, 52],
    [-20.4, -15.6, 50],
    [-25, -20, 42],
    [-32, -21.7, 24],
    [-36.9, -20.7, 9],
  ], .45);
  thread([[-12, -11, 52], [-14.4, -14.5, 52], [-17, -19, 51], [-19, -23, 34], [-23.4, -25.1, 16]], .45);
  for (const p of [
    [-36.9, -20.7, 9],
    [-23.4, -25.1, 16],
  ]) add(new T.SphereGeometry(.74, 24, 12), metal).position.set(...p);
  // Facets on the black screw cap surround a recessed, polished top.
  function cap(rows, n = 96, flat = false) {
    const g = shell(rows.map(([r, z]) => [r, r, z]), n);
    add(g, new T.MeshPhongMaterial({
      color: 0x0e1117,
      flatShading: flat,
      specular: flat ? 0x5b6470 : 0x323a44,
      shininess: flat ? 14 : 62
    }));
  }
  cap([[13.9, 53], [15, 54], [15, 65], [14.6, 66], [13.2, 67]], 16, true);
  cap([
    [13.4, 66.5],
    [13.18, 67.2],
    [12.65, 67.55],
    [12.4, 67.56],
    [12.2, 67.33],
    [12.05, 67.30],
    [11.95, 67.49],
    [11.75, 67.56],
    [9, 67.85],
    [5, 67.99],
    [.001, 68],
  ]);
  renderer.render(scene, camera);
  renderer.dispose();
  return renderer.domElement;
}
