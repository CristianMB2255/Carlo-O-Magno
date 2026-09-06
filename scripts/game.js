"use strict";

import { getSpawnInterval, GameConfig } from "./config.js";
import { spawnEnemy, updateEnemies } from "./enemies.js";
import { updatePotions } from "./potions.js";
import { updateMovement, updateAutoAttack } from "./wizard.js";
import { takeDamage, updateHUD } from "./tower.js";
import { initMoney } from "./economy.js";

// Orquestra o jogo: init, tick e colisão com a muralha.

const state = {
	spawnTimer: 0,
	elapsedTime: 0,
	gameOver: false
};

/** Executa uma vez no início do layout. */
export function init(runtime) {
	state.spawnTimer = 0;
	state.elapsedTime = 0;
	state.gameOver = false;

	const tower = runtime.objects.Tower.getFirstInstance();
	if (tower) {
		tower.instVars.MaxHealth = GameConfig.towerMaxHealth;
		tower.instVars.Health = GameConfig.towerMaxHealth;
		updateHUD(runtime, tower);
	}
	initMoney(runtime, GameConfig.startingMoney);

	const wizard = runtime.objects.Wizard.getFirstInstance();
	if (wizard) {
		wizard.instVars.AttackTimer = 0;
	}
}

/** Executa a cada frame. */
export function tick(runtime) {
	if (state.gameOver) return;
	const dt = runtime.dt;
	state.elapsedTime += dt;

	// Mago: movimento + ataque automático.
	const wizard = runtime.objects.Wizard.getFirstInstance();
	if (wizard) {
		updateMovement(runtime, wizard);
		updateAutoAttack(runtime, wizard, dt);
	}

	// Inimigos e poções (a lógica de área/dano/lentidão/DoT vive nesses módulos).
	updateEnemies(runtime, dt);
	updatePotions(runtime, dt);

	// Spawn periódico de inimigos — intervalo encolhe com o tempo decorrido.
	state.spawnTimer -= dt;
	if (state.spawnTimer <= 0) {
		state.spawnTimer += getSpawnInterval(state.elapsedTime);
		spawnEnemy(runtime, state.elapsedTime);
	}

	// Inimigo alcançou a muralha (x=384) → dano na torre.
	const wall = runtime.objects.Wall.getFirstInstance();
	const wallRight = wall ? wall.x + 36 : 420;
	for (const e of [...runtime.objects.EnemyFamily.instances()]) {
		if (e.x <= wallRight) {
			const dmg = e.instVars.Damage;
			e.destroy();
			if (takeDamage(runtime, dmg)) {
				state.gameOver = true;
				console.log("GAME OVER - torre destruída. Sobreviveu " + Math.round(state.elapsedTime) + "s.");
				return;
			}
		}
	}
}

/** Para inspeção no preview. */
export function isGameOver() {
	return state.gameOver;
}

/** Tempo decorrido da partida, em segundos. */
export function getElapsedTime() {
	return state.elapsedTime;
}
