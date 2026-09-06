"use strict";

import { EffectVisuals } from "./config.js";

// Marcador de área (círculo) no impacto das poções.

// Map: instância do marcador -> { holdTimer, fadeTimer }
const markers = new Map();

/** Cria um marcador em (x, y) com o raio e a cor dados. */
export function spawnAreaMarker(runtime, x, y, radius, colorRgb, holdDuration) {
	const cls = runtime.objects.AreaMarker;
	if (!cls) return;

	const inst = cls.createInstance("Game", x, y);
	if (!inst) return;

	const diameter = radius * 2;
	inst.width = diameter;
	inst.height = diameter;
	inst.colorRgb = colorRgb;
	inst.opacity = EffectVisuals.markerStartOpacity;

	markers.set(inst, { holdTimer: Math.max(0, holdDuration || 0), fadeTimer: EffectVisuals.markerFadeDuration });
}

/** Atualiza a fase sólida e o esmaecimento dos marcadores. */
export function updateAreaMarkers(dt) {
	for (const [inst, data] of [...markers]) {
		// Fase 1: totalmente visível enquanto a área ainda está ativa.
		if (data.holdTimer > 0) {
			data.holdTimer -= dt;
			continue;
		}

		// Fase 2: esmaece até sumir.
		data.fadeTimer -= dt;
		if (data.fadeTimer <= 0) {
			markers.delete(inst);
			try { inst.destroy(); } catch (e) { /* já destruída */ }
			continue;
		}
		inst.opacity = EffectVisuals.markerStartOpacity * (data.fadeTimer / EffectVisuals.markerFadeDuration);
	}
}
