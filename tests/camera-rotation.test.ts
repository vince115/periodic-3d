import { PerspectiveCamera, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { describe, expect, it } from "vitest";
import { moveCamera, turn, type CameraRotation, type TurnDirection } from "@/lib/camera-rotation";

const newCamera = () => {
  const camera = new PerspectiveCamera(45, 1);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);
  return camera;
};

/** Where the point of the model that faces the viewer ends up on the screen (x: right, y: up). */
const frontPoint = (camera: PerspectiveCamera) => {
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const { x, y } = new Vector3(0, 0, 1).project(camera);
  const sign = (value: number) => (Math.abs(value) < 1e-6 ? 0 : Math.sign(value));
  return { x: sign(x), y: sign(y) };
};

function afterButton(direction: TurnDirection) {
  const camera = newCamera();
  const start: CameraRotation = [0, 0];
  moveCamera(camera.position, start, turn(start, direction));
  return frontPoint(camera);
}

/** The same gesture with the real controls that handle the mouse and fingers. */
function afterDrag(dx: number, dy: number) {
  const camera = newCamera();
  const element = document.createElement("div");
  Object.defineProperty(element, "clientHeight", { value: 400 });
  element.setPointerCapture = element.releasePointerCapture = () => {};
  document.body.append(element);
  const controls = new OrbitControls(camera, element);
  const fire = (type: string, x: number, y: number) =>
    element.dispatchEvent(
      new PointerEvent(type, { pointerId: 1, pointerType: "mouse", button: 0, clientX: x, clientY: y, bubbles: true }),
    );
  fire("pointerdown", 200, 200);
  fire("pointermove", 200 + dx, 200 + dy);
  fire("pointerup", 200 + dx, 200 + dy);
  controls.dispose();
  element.remove();
  return frontPoint(camera);
}

describe("rotate buttons", () => {
  it.each([
    ["left", -20, 0, { x: -1, y: 0 }],
    ["right", 20, 0, { x: 1, y: 0 }],
    ["up", 0, -20, { x: 0, y: 1 }],
    ["down", 0, 20, { x: 0, y: -1 }],
  ] as const)("turn the model %s, like dragging it that way", (direction, dx, dy, expected) => {
    expect(afterButton(direction)).toEqual(expected);
    expect(afterDrag(dx, dy)).toEqual(expected);
  });

  it("stop before the model turns upside down", () => {
    let rotation: CameraRotation = [0, 0];
    for (let i = 0; i < 50; i++) rotation = turn(rotation, "up");
    expect(Math.abs(rotation[1])).toBeLessThan(Math.PI / 2);
  });
});
