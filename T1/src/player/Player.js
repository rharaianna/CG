import * as THREE from 'three';
import { PlayerController } from "./PlayerController.js";
import { PlayerPhysics } from "./PlayerPhysics.js";

const INITIAL_LIFE = 10
const INITIAL_POSITION = new THREE.Vector3(0, 5, 110)

export class Player {

  constructor(worldOctree, camera, initialPosition, audioManager) {

    this.audioManager = audioManager
    this.playerHeight = 2
    this.camera = camera
    this.controller = new PlayerController();
    this.physics = new PlayerPhysics(worldOctree, INITIAL_POSITION, this.playerHeight);
    this.isMoving = false
    this.speed = 1.8
    this.life = INITIAL_LIFE
    this.maxLife = INITIAL_LIFE

    this.movingAudioTimer = 0;
  }

  moveControls(deltaTime) {

    let speedDelta = deltaTime

    if (this.physics.playerOnFloor) {
      if (this.controller.moveFaster) {
        speedDelta *= 200
      } else {
        speedDelta *= 100
      }
    } else {
      speedDelta *= 50
    }

    if (this.controller.moveForward) {
      this.physics.playerVelocity.add(this.physics.getForwardVector(this.camera).multiplyScalar(speedDelta))
    }
    if (this.controller.moveBackward) {
      this.physics.playerVelocity.add(this.physics.getForwardVector(this.camera).multiplyScalar(-speedDelta))
    }

    if (this.controller.moveLeft) {
      this.physics.playerVelocity.add(this.physics.getSideVector(this.camera).multiplyScalar(-speedDelta))
    }
    if (this.controller.moveRight) {
      this.physics.playerVelocity.add(this.physics.getSideVector(this.camera).multiplyScalar(speedDelta))
    }

    if (this.physics.playerOnFloor) {
      if (this.controller.jump)
        this.physics.playerVelocity.y = 25;
    }

    this.controller.jump = false
  }

  update(deltaTime) {

    this.moveControls(deltaTime)
    this.physics.updatePlayer(deltaTime)
    this.isMoving = this.getIsPlayerMoving()

    const NEEDED_TIME_TO_AUDIO = 0.4;
    if (this.isMoving && this.physics.playerOnFloor) {

        this.movingAudioTimer += deltaTime;

        if (this.movingAudioTimer >= NEEDED_TIME_TO_AUDIO) {

            this.audioManager.play("walking", {
                pitch: 1.2,
                fadeIn: 0.02,
                fadeOut: 0.05
            });

            this.movingAudioTimer = 0;
        }

    } else {
        this.movingAudioTimer = 0;
        this.audioManager.stop("walking");
    }

    this.camera.position.copy(this.physics.playerCollider.end);
    this.physics.teleportPlayerIfOob(this.camera);

  }

  getPosition() {
    return this.camera.position.clone()
  }

  getIsPlayerMoving() {
    const velocity = this.physics.playerVelocity;
    return Math.abs(velocity.x) > 0.1 || Math.abs(velocity.z) > 0.1
  }

  restart() {
      this.life = INITIAL_LIFE;

      // Reinicia a posição da câmera
      this.camera.position.copy(INITIAL_POSITION);

      // Reinicia o collider
      this.physics.playerCollider.start.copy(INITIAL_POSITION);
      this.physics.playerCollider.end.copy(INITIAL_POSITION);
      this.physics.playerCollider.end.y += this.playerHeight;

      // Zera a velocidade
      this.physics.playerVelocity.set(0, 0, 0);

      // Reinicia estados de movimento
      this.physics.playerOnFloor = false;
      this.isMoving = false;
      this.movingAudioTimer = 0;
  }
}

