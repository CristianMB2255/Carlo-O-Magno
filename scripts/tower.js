"use strict";

import { GameConfig } from "./config.js";

// Torre: vida e HUD.

/** Atualiza o texto "Torre: X / Y". */
export function updateHUD(runtime, tower) {
	const txtObj = runtime.objects.TxtTowerHealth;
	if (!txtObj) return;
	const hud = txtObj.getFirstInstance();
	if (!hud) return;

	hud.text = "Torre: " +
		Math.ceil(tower.instVars.Health) + " / " +
		tower.instVars.MaxHealth;
}

/** Aplica dano à torre. Retorna true se a vida chegar a 0. */
export function takeDamage(runtime, amount) {
	const tower = runtime.objects.Tower.getFirstInstance();
	if (!tower) return false;

	let hp = tower.instVars.Health - amount;
	if (hp < 0) hp = 0;
	tower.instVars.Health = hp;

	updateHUD(runtime, tower);
	return hp <= 0;
}

/** Retorna a vida atual da torre. */
export function getHealth(runtime) {
	const tower = runtime.objects.Tower.getFirstInstance();
	return tower ? tower.instVars.Health : 0;
}