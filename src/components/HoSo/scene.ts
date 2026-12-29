import * as T from "three";

const { PI, cos, sin, max, min } = Math;
const clamp = (v: number) => max(0, min(1, v));
const smooth = (v: number) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
const mix = T.MathUtils.lerp;
const V = T.Vector3;
const width = 2.5,
  height = 3.45; // one scene unit = 100 mm
const hingeY = height / 2,
  upperY = hingeY - 0.35,
  lowerY = upperY - 0.47;

export type Pose = {
  progress: number;
  direction: number;
  grip?: { x: number; y: number; weight: number };
  shake: number;
  pile?: { lift: number; position: number };
};

// The closed cord follows alternating tangents between the two washers.
function winding() {
  const pts: T.Vector3[] = [];
  const radius = 0.109;
  const angle = Math.asin((2 * radius) / (upperY - lowerY));
  const arc = (top: boolean, turn: number) => {
    const sign = top ? 1 : -1;
    for (let n = 0; n <= 28; ++n) {
      const a = sign * (-angle + (n / 28) * (PI + 2 * angle));
      pts.push(
        new V(
          radius * cos(a),
          (top ? upperY : lowerY) + radius * sin(a),
          (top ? 0.097 : 0.076) + turn * 0.007,
        ),
      );
    }
  };
  pts.push(new V(-0.09, upperY - 0.04, 0.092));
  for (let i = 0; i < 3; i++) arc(i === 1, i);
  return new T.CatmullRomCurve3(pts).getSpacedPoints(135);
}

// A real volume for the folded flap. Its local origin is the fold.
function flapGeometry() {
  const path = new T.Shape();
  path.moveTo(-1.25, 0);
  path.lineTo(1.25, 0);
  path.lineTo(1.225, -0.39);
  path.quadraticCurveTo(1.22, -0.5, 1.11, -0.5);
  path.lineTo(-1.11, -0.5);
  path.quadraticCurveTo(-1.22, -0.5, -1.225, -0.39);
  path.closePath();
  return new T.ExtrudeGeometry(path, {
    depth: 0.009,
    bevelSize: 0.004,
    bevelThickness: 0.003,
    bevelSegments: 2,
  });
}

function paperShadow() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 16;
  ctx.fillRect(25, 25, 206, 270);
  ctx.shadowBlur = 6;
  ctx.fillRect(25, 25, 206, 270);
  return new T.CanvasTexture(c);
}

export function makeScene(canvas: HTMLCanvasElement, prints: HTMLImageElement[]) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 50);
  const ambient = new T.HemisphereLight(0xfff9ef, 0xd7f7ff, 1.8);
  const lamp = new T.DirectionalLight(0xfff7ec, 1.98);
  lamp.position.set(-3, 5, 7);
  scene.add(ambient, lamp);
  const packet = new T.Group();
  scene.add(packet);
  const textures = prints.map((img) => {
    const map = new T.Texture(img);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    map.needsUpdate = true;
    return map;
  });
  const shadowMap = paperShadow();
  function add(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    material: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const obj = new T.Mesh(geometry, material);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const matte = (color: number) => new T.MeshStandardMaterial({ color, roughness: 0.85 });
  const paper = (map: T.Texture) =>
    new T.MeshStandardMaterial({
      map,
      color: 0xfff9ec,
      roughness: 0.92,
      side: T.DoubleSide,
    });
  function shadow(parent: T.Object3D, w: number, h: number, opacity: number) {
    const s = new T.Mesh(
      new T.PlaneGeometry(w * 1.24, h * 1.19),
      new T.MeshBasicMaterial({
        map: shadowMap,
        color: 0x061a13,
        depthWrite: false,
        transparent: true,
        opacity,
      }),
    );
    parent.add(s);
    return s;
  }
  const under = shadow(scene, width, height, 0.53);
  const edge = matte(0xe4d9be);
  const green = matte(0x23a553);
  // Two skins and three gussets leave a real slot at the top for the inserts.
  const front = add(packet, new T.PlaneGeometry(width, height), paper(textures[0]), 0, 0, -0.046);
  front.rotation.y = PI;
  add(packet, new T.PlaneGeometry(width, height - 0.088), paper(textures[1]), 0, -0.044, 0.046);
  for (const sign of [-1, 1]) {
    add(packet, new T.BoxGeometry(0.013, height - 0.085, 0.088), edge, sign * 1.244, -0.043);
  }
  add(packet, new T.BoxGeometry(width, 0.014, 0.087), edge, 0, -hingeY + 0.007);
  const flap = new T.Group();
  packet.add(flap);
  add(flap, flapGeometry(), green);
  const shadowFlap = shadow(packet, 2.42, 0.52, 0.4);
  shadowFlap.position.set(0.009, hingeY - 0.27, 0.049);
  const diskMat = matte(0xfffff7);
  const gold = new T.MeshStandardMaterial({ color: 0xcea253, metalness: 0.44, roughness: 0.33 });
  function disc(parent: T.Object3D, y: number, z: number) {
    const cyl = (r: number, thick: number, offset: number, material: T.Material) => {
      const disc = add(parent, new T.CylinderGeometry(r, r, thick, 48), material, 0, y, z + offset);
      disc.rotation.x = PI / 2;
    };
    cyl(0.052, 0.052, 0.023, edge);
    cyl(0.109, 0.019, 0.048, edge);
    cyl(0.108, 0.013, 0.059, diskMat);
    cyl(0.03, 0.009, 0.068, gold);
    cyl(0.013, 0.009, 0.073, matte(0x675330));
    add(parent, new T.RingGeometry(0.093, 0.096, 48), edge, 0, y, z + 0.066);
    const shade = add(
      parent,
      new T.CircleGeometry(0.116, 48),
      new T.MeshBasicMaterial({
        color: 0x2d1d12,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
      0.013,
      y - 0.019,
      z + 0.008,
    );
    shade.rotation.z = 0.2;
  }
  disc(flap, -0.35, 0.01);
  disc(packet, lowerY, 0.047);

  const coil = winding();
  const cord = add(packet, new T.BufferGeometry(), matte(0xd34626));
  const tip = add(packet, new T.SphereGeometry(0.039, 14, 10), matte(0xb43215));
  const end = add(packet, new T.CylinderGeometry(0.021, 0.018, 0.078, 12), gold);
  let lastThread = "";
  function thread(unwound: number, open: number, grip: Pose["grip"], invert: number) {
    const key = [unwound, open, grip?.x, grip?.y, grip?.weight, invert].join("/");
    if (lastThread === key) return;
    lastThread = key;
    const n = Math.round((1 - unwound) * (coil.length - 1));
    const points = coil.slice(0, n + 1);
    const origin = points[n].clone();
    if (open) {
      origin.set(-0.09, -0.35, 0.032).applyMatrix4(flap.matrix);
      points[0] = origin;
    }
    const extra = 0.49 + 0.56 * unwound;
    const target = new V(
      -extra,
      origin.y - 0.25 - unwound * 0.34 + open * 0.85 + invert * 0.22,
      // Keep the free end above the pocket until it has cleared the lip.
      0.13 - smooth((open - 0.64) / 0.36) * 0.21,
    );
    if (grip) {
      const pulled = new V(grip.x, grip.y, 0.13).sub(origin);
      // Keep a little slack, but don't stretch the cord past the unwrapped length.
      pulled.clampLength(0, 0.66 + coil[0].distanceTo(coil[1]) * (coil.length - 1 - n));
      target.lerp(pulled.add(origin), grip.weight);
    }
    for (let j = 1; j <= 24; ++j) {
      const t = j / 24;
      const point = origin.clone().lerp(target, t);
      point.y -= sin(t * PI) * 0.095 + sin(t * 2 * PI) * 0.065;
      point.z += sin(t * PI) * 0.071 * (1 - open);
      points.push(point);
    }
    tip.position.copy(target);
    end.position.copy(target).lerp(points[points.length - 3], 0.6);
    end.quaternion.setFromUnitVectors(
      new V(0, 1, 0),
      target
        .clone()
        .sub(points[points.length - 3])
        .normalize(),
    );
    cord.geometry.dispose();
    cord.geometry = new T.TubeGeometry(
      new T.CatmullRomCurve3(points),
      points.length + 24,
      0.011,
      7,
      false,
    );
  }
  const sheets = textures.slice(2).map((map, i, inserts) => {
    const mesh = add(scene, new T.PlaneGeometry(2.27, 3.21, 6, 16), paper(map));
    const shade = shadow(scene, 2.27, 3.21, 0.24);
    const layer = i / Math.max(1, inserts.length - 1);
    // An odd stack starts with a single centred sheet, then fans out in pairs.
    const radius = inserts.length % 2 ? Math.ceil(i / 2) : Math.floor(i / 2) + 0.5;
    const side = ((i % 2 ? 1 : -1) * radius * 2.8) / Math.max(1, inserts.length - 1);
    return { mesh, shade, side, layer };
  });
  const raycaster = new T.Raycaster();
  function rayAt(x: number, y: number) {
    const rect = canvas.getBoundingClientRect();
    const pointer = new T.Vector2(
      (2 * (x - rect.left)) / rect.width - 1,
      1 - (2 * (y - rect.top)) / rect.height,
    );
    raycaster.setFromCamera(pointer, camera);
    return raycaster;
  }
  function pickSheet(x: number, y: number) {
    const meshes = sheets.map((s) => s.mesh);
    let [hit] = rayAt(x, y).intersectObjects(meshes, false);
    if (!hit) {
      // A finger can land just outside the exposed edge of a sheet.
      const rect = canvas.getBoundingClientRect();
      const dx = rect.left + rect.width / 2 - x;
      const dy = rect.top + rect.height / 2 - y;
      const inset = min(1, 12 / Math.hypot(dx, dy));
      [hit] = rayAt(x + inset * dx, y + inset * dy).intersectObjects(meshes, false);
    }
    return hit ? sheets.findIndex((s) => s.mesh === hit.object) : null;
  }
  // Project the pointer onto the plane of the brass tip in envelope coordinates.
  // Keep the initial offset so fingers can grab near the tip without covering it.
  function grabCord(x: number, y: number) {
    const inverse = packet.matrixWorld.clone().invert();
    const plane = new T.Plane(new V(0, 0, 1), -tip.position.z);
    const point = (px: number, py: number) =>
      rayAt(px, py).ray.clone().applyMatrix4(inverse).intersectPlane(plane, new V())!;
    const offset = tip.position.clone().sub(point(x, y));
    return (px: number, py: number) => {
      const pos = point(px, py).add(offset);
      return { x: pos.x, y: pos.y, weight: 1 };
    };
  }
  let aspect = 1;
  let fanWidth = 6.06;
  function resize() {
    aspect = canvas.clientWidth / max(1, canvas.clientHeight);
    // Leave the left edge clear of the heading on the two-column layout.
    fanWidth = canvas.clientWidth === canvas.closest("main")?.clientWidth ? 5.9 : 6.8;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  }
  const twist = new T.Quaternion();
  const axis = new V(0, 0, 1);
  function draw({ progress: p, direction, grip, shake, pile }: Pose) {
    const flip = clamp(p);
    const winding = clamp(p - 1);
    const opening = smooth((p - 2) / 0.55);
    const invert = smooth((p - 2.55) / 0.45);
    const fan = smooth(p - 4);
    const rotation = mix(-0.105, 0.062, flip) + (PI - 0.06) * invert;
    const normal = max(4.35, 3.56 / aspect);
    // Pull back before the open flap swings sideways across a narrow screen.
    const swing = mix(normal, max(8.02, 6.1 / aspect), smooth((p - 2.25) / 0.51));
    const inverted = mix(swing, max(8.02, 4.4 / aspect), smooth((p - 2.78) / 0.22));
    const framing = mix(inverted, max(4.96, fanWidth / aspect), fan);
    const lift = sin(flip * PI);
    camera.position.z = framing / (2 * Math.tan(PI / 12)) + 1.68 * lift;
    const shakeX = 0.24 * shake;
    packet.rotation.order = "ZXY";
    packet.rotation.set(
      0.055 + lift * 0.075 - 0.065 * invert,
      (1 - flip) * PI * direction,
      rotation + shake * 0.075,
      "ZXY",
    );
    packet.position.set(
      shakeX,
      1.74 * invert - 0.24 * opening * (1 - invert) + 4.8 * fan + 0.12 * shake,
      0.1 + lift * 1.22 + 0.53 * sin(invert * PI),
    );
    packet.visible = fan < 0.99;
    under.position.set(
      packet.position.x + 0.07 + lift * 0.17,
      packet.position.y - 0.096 - lift * 0.15,
      -0.17,
    );
    under.scale.x = max(0.08, Math.abs(cos(flip * PI)));
    under.material.opacity = 0.53 - 0.3 * lift;
    under.rotation.z = packet.rotation.z;
    under.visible = packet.visible;
    flap.position.set(0, hingeY, 0.065 - 0.113 * opening);
    flap.rotation.x = -opening * PI;
    flap.updateMatrix();
    shadowFlap.material.opacity = 0.4 * (1 - opening);
    thread(winding, opening, grip, invert);
    packet.updateMatrixWorld();
    const stack = pile?.lift ?? 0;
    const position = pile?.position ?? 0;
    const first = Math.floor(position);
    const turn = position - first;
    const sweep = 4 * turn * (1 - turn);
    // Fit the paper above the 52px navigation row with 16px clearance on either end.
    const paperHeight = min(canvas.clientHeight - 84, canvas.clientWidth * 0.9 * 3.21 / 2.27);
    sheets.forEach(({ mesh, shade, side, layer }, i) => {
      const depth = mix(0.03, -0.03, layer);
      const t = clamp((p - 3) * 1.9 - layer * 0.9);
      // Static friction gives way, then each sheet accelerates down the slot.
      const drop = 3.54 * t * t;
      const loose = smooth((t - 0.68) / 0.32);
      const pos = packet.localToWorld(new V(-side * 0.065 * loose, drop - 0.016, depth));
      const z = depth + 0.1;
      mesh.position.set(
        mix(pos.x, side * 0.79, fan),
        mix(pos.y - 4.8 * fan, layer === 0 ? -0.05 : 0.08, fan),
        mix(pos.z, z * 3, fan),
      );
      // Rotate each insert in pocket space so its corners stay between the skins.
      twist.setFromAxisAngle(axis, -PI + side * 0.052 * loose);
      mesh.quaternion.copy(packet.quaternion).multiply(twist);
      if (fan) mesh.rotation.set(0, 0, mix(side * 0.052, -side * 0.27, fan));
      mesh.scale.setScalar(1);
      // Change the order only when the turning sheet is clear of the pile.
      const slot = T.MathUtils.euclideanModulo(i - first, sheets.length);
      const rank = T.MathUtils.euclideanModulo(slot - Math.round(turn), sheets.length);
      const raised = stack * (slot === 0 ? 1 - turn : slot === 1 ? turn : 0);
      shade.renderOrder = sheets.length - (stack > 0 ? rank : i);
      if (stack > 0) {
        // Reorder the tucked pages while the lifted sheet covers them. Avoid
        // interpolating through coincident planes as the fan opens and closes.
        if (stack > 0.9) mesh.position.z = 0.39 - 0.036 * rank;
        if (rank === 0) mesh.position.z += 1.45 * stack;
        const unit = (framing * (1 - mesh.position.z / camera.position.z)) / canvas.clientHeight;
        const scale = (paperHeight * unit) / 3.21;
        // One sheet swings counterclockwise to the left. The pile shifts as
        // a unit to make room. Running the path backwards retrieves the last sheet.
        const passing = slot === 0 ? sweep : 0;
        const tucked = side * (1 - raised) * (1 - passing);
        const size = 0.94 + 0.06 * raised - 0.06 * sweep - 0.1 * passing;
        const offset = 0.56 * sweep - 2.4 * passing;
        mesh.scale.setScalar(mix(1, scale * size, stack));
        mesh.position.x = mix(mesh.position.x, (tucked * 0.065 + offset) * scale, stack);
        mesh.position.y = mix(mesh.position.y, 26 * unit, stack);
        mesh.rotation.z = mix(mesh.rotation.z, passing * 0.16 - tucked * 0.045, stack);
        // Only lifting from the fan depends on which side a sheet started on.
        const arc = sin(PI * raised) * (1 - stack);
        mesh.position.x += Math.sign(side) * arc * scale * 0.32;
        mesh.position.y += arc * scale * 0.085;
        mesh.rotation.y = -side * arc * 0.16;
      }
      mesh.visible = p > 1.99;
      const posAttr = mesh.geometry.getAttribute("position");
      // The settled paper stays parallel to its shadow so the shadow cannot cut through it.
      const flutter = 0.052 * sin(PI * t);
      for (let v = 0; v < posAttr.count; v++) {
        const y = posAttr.getY(v);
        posAttr.setZ(v, flutter * smooth((drop - y - 1.7) * 2) * cos(4 * y + 5 * t));
      }
      posAttr.needsUpdate = true;
      shade.visible = t > 0.14;
      shade.position.set(
        mesh.position.x + 0.04,
        mesh.position.y - 0.046,
        mix(-0.08, mesh.position.z - 0.025, fan),
      );
      shade.scale.copy(mesh.scale);
      shade.rotation.copy(mesh.rotation);
      shade.material.opacity = (0.22 + 0.14 * raised) * smooth(t * 2);
    });
    renderer.render(scene, camera);
  }
  function dispose() {
    scene.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
    textures.forEach((t) => t.dispose());
    shadowMap.dispose();
    renderer.dispose();
  }
  return { draw, resize, dispose, pickSheet, grabCord };
}
