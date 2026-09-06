"use strict";

import { EnemyTypes, GameConfig, randChoice, getScaledEnemyStats } from "./config.js";
import { addMoney } from "./economy.js";

// Inimigos: spawn, movimento para a esquerda, lentidão e dano contínuo.

/** Cria um inimigo aleatório à direita da tela, com stats escalados pelo tempo de jogo. */
export function spawnEnemy(runtime, elapsedSeconds) {
	const layout = runtime.layout;
	const typeName = randChoice(Object.keys(EnemyTypes));
	const stats = getScaledEnemyStats(EnemyTypes[typeName], elapsedSeconds);
	const cls = runtime.objects[typeName];
	if (!cls) return;

	const x = layout.width - 16;
	const y = GameConfig.spawnMarginTop +
		Math.random() * (layout.height - GameConfig.spawnMarginTop - GameConfig.spawnMarginBottom);

	const inst = cls.createInstance("Game", x, y);
	if (!inst) return;

	inst.instVars.MaxHealth = stats.maxHealth;
	inst.instVars.Health = stats.maxHealth;
	inst.instVars.Speed = stats.speed;
	inst.instVars.BaseSpeed = stats.speed;
	inst.instVars.Damage = stats.damage;
	inst.instVars.Reward = stats.reward;
	inst.instVars.EnemyType = stats.label;
	inst.instVars.SlowTimer = 0;
	inst.instVars.SlowFactor = 1;
	inst.instVars.DotTimer = 0;
	inst.instVars.DotDamage = 0;
	inst.instVars.DotTickTimer = 0;
	inst.instVars.DotTickInterval = 0.5;

	// Visual: voltado para a esquerda.
	inst.angle = Math.PI;
	inst.angleDegrees = 180;
}

/** Atualiza movimento (esquerda), lentidão e DoT de todos os inimigos. */
export function updateEnemies(runtime, dt) {
	for (const e of [...runtime.objects.EnemyFamily.instances()]) {
		// Movimento manual para a esquerda, respeitando lentidão.
		e.x -= e.instVars.Speed * e.instVars.SlowFactor * dt;

		// --- Lentidão ---
		if (e.instVars.SlowTimer > 0) {
			e.instVars.SlowTimer -= dt;
			if (e.instVars.SlowTimer <= 0) {
				e.instVars.SlowTimer = 0;
				e.instVars.SlowFactor = 1;
			}
		}

		// --- Dano contínuo (DoT) ---
		if (e.instVars.DotTimer > 0) {
			e.instVars.DotTimer -= dt;
			e.instVars.DotTickTimer -= dt;

			if (e.instVars.DotTickTimer <= 0) {
				const interval = e.instVars.DotTickInterval > 0 ? e.instVars.DotTickInterval : 0.5;
				e.instVars.DotTickTimer += interval;
				applyDamage(e, e.instVars.DotDamage, runtime);
			}

			if (e.instVars.DotTimer <= 0) {
				e.instVars.DotTimer = 0;
				e.instVars.DotDamage = 0;
			}
		}
	}
}

/** Aplica dano; destrói e paga a recompensa se a vida chegar a 0. */
export function applyDamage(enemy, amount, runtime) {
	if (!enemy) return;
	enemy.instVars.Health -= amount;
	if (enemy.instVars.Health <= 0) {
		if (runtime) addMoney(runtime, enemy.instVars.Reward || 0);
		enemy.destroy();
	}
}

/** Aplica lentidão (fator 0..1). */
export function applySlow(enemy, factor, duration) {
	enemy.instVars.SlowFactor = factor;
	enemy.instVars.SlowTimer = duration;
}

/** Aplica dano contínuo (DoT). */
export function applyDot(enemy, damagePerTick, duration, tickInterval) {
	enemy.instVars.DotDamage = damagePerTick;
	enemy.instVars.DotTimer = duration;
	enemy.instVars.DotTickInterval = tickInterval;
	enemy.instVars.DotTickTimer = tickInterval;
}

/** Retorna o inimigo mais próximo de (x, y), ou null. */
export function getNearestEnemy(runtime, x, y) {
	let nearest = null;
	let best = Infinity;
	for (const e of runtime.objects.EnemyFamily.instances()) {
		const dx = e.x - x, dy = e.y - y;
		const d2 = dx * dx + dy * dy;
		if (d2 < best) { best = d2; nearest = e; }
	}
	return nearest;
}
