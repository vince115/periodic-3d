import { Spherical, type Vector3 } from "three";

/** [azimuth, elevation] of the camera around the model, in radians. */
export type CameraRotation = [number, number];
export type TurnDirection = "left" | "right" | "up" | "down";

/**
 * One press of a rotate button. The model turns the way the arrow points, exactly as if it were dragged that way,
 * so the camera moves the opposite way.
 */
const TURNS: Record<TurnDirection, CameraRotation> = {
  left: [0.25, 0],
  right: [-0.25, 0],
  up: [0, -0.2],
  down: [0, 0.2],
};
const ELEVATION_LIMIT = 1.2;

export function turn([azimuth, elevation]: CameraRotation, direction: TurnDirection): CameraRotation {
  const [horizontal, vertical] = TURNS[direction];
  return [azimuth + horizontal, Math.max(-ELEVATION_LIMIT, Math.min(ELEVATION_LIMIT, elevation + vertical))];
}

/** Moves the camera around the origin by the difference between two rotations. */
export function moveCamera(position: Vector3, from: CameraRotation, to: CameraRotation): void {
  const spherical = new Spherical().setFromVector3(position);
  spherical.theta += to[0] - from[0];
  spherical.phi -= to[1] - from[1];
  position.setFromSpherical(spherical.makeSafe());
}
