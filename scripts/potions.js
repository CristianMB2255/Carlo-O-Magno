"use strict";

import { DIRECT_DAMAGE_TYPES, randRange } from "./config.js";
import { getPotionStats, getWizardStats } from "./upgrades.js";
import { applyDamage, applySlow, applyDot } from "./enemies.js";
import { spawnAreaMarker, updateAreaMarkers } from "./markers.js";

// Poções: voam em arco até o ponto fixo e explodem criando a área.
// As características são congeladas no momento do arremesso.

// Map: sprite voando -> dados de trajetória
const flying = new Map();

// Áreas de efeito ativas após o impacto.
const zones = [];

/** Lança uma poção em direção ao ponto fixo (no disparo). */
export function launch(runtime, typeName, x, y, targetX, targetY) {
	const cls = runtime.objects[typeName];
	const cfg = getPotionStats(typeName); // resolvidas no arremesso
	if (!cls || !cfg) return;

	const inst = cls.createInstance("Game", x, y);
	if (!inst) return;

	const wizardStats = getWizardStats();

	const dx = targetX - x, dy = targetY - y;
	const dist = Math.max(1, Math.hypot(dx, dy));

	// Raio sorteado uma vez.
	const radius = randRange(cfg.radius);

	// Altura do arco, com teto.
	const arcHeight = Math.min(wizardStats.potionArcHeight, dist * 0.4);

	flying.set(inst, {
		type: typeName,
		cfg, // já resolvidas
		speed: wizardStats.potionSpeed,
		tumbleSpeed: wizardStats.potionTumbleSpeed,
		startX: x, startY: y,
		targetX, targetY,
		dist,
		traveled: 0,
		arcHeight,
		radius
	});
}

/** Move as poções em arco e atualiza áreas e marcadores. */
export function updatePotions(runtime, dt) {
	for (const [inst, data] of [...flying]) {
		data.traveled += data.speed * dt;
		const t = data.traveled / data.dist;

		// Posição na linha reta.
		const baseX = data.startX + (data.targetX - data.startX) * t;
		const baseY = data.startY + (data.targetY - data.startY) * t;

		// Arco parabólico.
		const arcOffset = t <= 1 ? data.arcHeight * 4 * t * (1 - t) : 0;

		inst.x = baseX;
		inst.y = baseY - arcOffset;
		inst.angle += data.tumbleSpeed * dt; // giro visual

		// Fora da tela → some sem explodir.
		if (inst.x < 0 || inst.x > runtime.layout.width ||
			inst.y < 0 || inst.y > runtime.layout.height) {
			removePotion(inst);
			continue;
		}

		// Impacto no solo: a poção chega ao ponto fixo de destino e explode ali.
		if (t >= 1) {
			explode(runtime, data.type, data.cfg, data.targetX, data.targetY, data.radius);
			removePotion(inst);
			continue;
		}
	}

	updateAreaMarkers(dt);
	updateZones(runtime, dt);
}

function removePotion(inst) {
	flying.delete(inst);
	try { inst.destroy(); } catch (e) { /* já destruída */ }
}

/** Aplica o efeito no ponto (x, y) e registra a área se areaDuration > 0. */
function explode(runtime, typeName, cfg, x, y, radius) {
	const areaDuration = cfg.areaDuration || 0;
	spawnAreaMarker(runtime, x, y, radius, cfg.markerColor, areaDuration);

	const hitOnce = DIRECT_DAMAGE_TYPES.has(typeName);
	const hitSet = hitOnce ? new Set() : null;

	applyEffectInRadius(runtime, typeName, cfg, x, y, radius, hitSet);

	if (areaDuration > 0) {
		zones.push({
			x, y, radius, typeName, cfg,
			timer: areaDuration,
			tickTimer: cfg.areaTickInterval || 0.5,
			hitOnce,
			hitSet: hitSet || new Set()
		});
	}
}

/** Reaplica o efeito das áreas ativas a quem está dentro do raio. */
function updateZones(runtime, dt) {
	for (let i = zones.length - 1; i >= 0; i--) {
		const zone = zones[i];
		zone.timer -= dt;
		if (zone.timer <= 0) {
			zones.splice(i, 1);
			continue;
		}

		zone.tickTimer -= dt;
		if (zone.tickTimer <= 0) {
			zone.tickTimer += zone.cfg.areaTickInterval || 0.5;
			applyEffectInRadius(runtime, zone.typeName, zone.cfg, zone.x, zone.y, zone.radius,
				zone.hitOnce ? zone.hitSet : null);
		}
	}
}

/** Aplica o efeito a todo inimigo dentro do raio. hitSet limita o dano direto. */
function applyEffectInRadius(runtime, typeName, cfg, x, y, radius, hitSet) {
	for (const enemy of [...runtime.objects.EnemyFamily.instances()]) {
		const dx = enemy.x - x, dy = enemy.y - y;
		if (dx * dx + dy * dy > radius * radius) continue;
		if (hitSet) {
			if (hitSet.has(enemy)) continue;
			hitSet.add(enemy);
		}

		switch (typeName) {
			case "PotionDamage":
			case "PotionArea":
				applyDamage(enemy, randRange(cfg.damage), runtime);
				break;
			case "PotionSlow":
				applySlow(enemy, randRange(cfg.slowFactor), randRange(cfg.slowDuration));
				break;
			case "PotionDot":
				applyDot(enemy, randRange(cfg.dotDamage), randRange(cfg.dotDuration), cfg.dotTickInterval);
				break;
			default:
				break;
		}
	}
}
