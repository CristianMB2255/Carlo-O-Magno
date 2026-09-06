"use strict";

import { PotionTypes, randChoice } from "./config.js";
import { getWizardStats } from "./upgrades.js";
import { getNearestEnemy } from "./enemies.js";
import { launch } from "./potions.js";

// Mago: movimento vertical (W/S ou setas) e ataque automático.

/** Move o mago na vertical, com limite no layout. */
export function updateMovement(runtime, wizardInst) {
	const kb = runtime.keyboard;
	if (!kb) return;

	const dt = runtime.dt;
	let dir = 0;
	if (kb.isKeyDown("ArrowUp") || kb.isKeyDown("KeyW")) dir -= 1;
	if (kb.isKeyDown("ArrowDown") || kb.isKeyDown("KeyS")) dir += 1;
	if (dir === 0) return;

	const half = wizardInst.height / 2;
	const maxY = runtime.layout.height - half;
	const y = wizardInst.y + dir * getWizardStats().moveSpeed * dt;
	wizardInst.y = Math.max(half, Math.min(maxY, y));
}

/** Ataque automático: mira à frente do inimigo mais próximo. */
export function updateAutoAttack(runtime, wizardInst, dt) {
	wizardInst.instVars.AttackTimer -= dt;
	if (wizardInst.instVars.AttackTimer > 0) return;
	wizardInst.instVars.AttackTimer = getWizardStats().attackInterval;

	const target = getNearestEnemy(runtime, wizardInst.x, wizardInst.y);
	if (!target) return;

	const aim = predictEnemyPosition(wizardInst, target);

	const typeName = randChoice(Object.keys(PotionTypes));
	launch(runtime, typeName, wizardInst.x, wizardInst.y, aim.x, aim.y);
}

/** Prevê a posição futura do inimigo para compensar a velocidade. */
function predictEnemyPosition(wizardInst, enemy) {
	const potionSpeed = getWizardStats().potionSpeed;
	const vx = -(enemy.instVars.Speed * enemy.instVars.SlowFactor);

	let x = enemy.x;
	let y = enemy.y;
	for (let i = 0; i < 3; i++) {
		const dist = Math.max(1, Math.hypot(x - wizardInst.x, y - wizardInst.y));
		const t = dist / potionSpeed;
		x = enemy.x + vx * t;
	}
	return { x, y };
}