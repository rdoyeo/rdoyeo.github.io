import { ExtrudeGeometry, Shape } from 'three';

/** A dog's paw print about one unit across: a palm pad and four toe beans, beveled like cut glass. */
export function makePawGeometry() {
  const palm = new Shape();
  palm.moveTo(0, 0.02);
  palm.bezierCurveTo(0.25, 0.02, 0.42, -0.2, 0.4, -0.38);
  palm.bezierCurveTo(0.38, -0.55, 0.15, -0.55, 0, -0.48);
  palm.bezierCurveTo(-0.15, -0.55, -0.38, -0.55, -0.4, -0.38);
  palm.bezierCurveTo(-0.42, -0.2, -0.25, 0.02, 0, 0.02);
  const toe = (x: number, y: number, angle: number) => {
    const shape = new Shape();
    shape.absellipse(x, y, 0.12, 0.165, 0, Math.PI * 2, false, angle);
    return shape;
  };
  const geometry = new ExtrudeGeometry(
    [palm, toe(-0.43, 0.1, 0.45), toe(-0.16, 0.33, 0.12), toe(0.16, 0.33, -0.12), toe(0.43, 0.1, -0.45)],
    { depth: 0.12, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 6, curveSegments: 24 },
  );
  geometry.center();
  return geometry;
}
