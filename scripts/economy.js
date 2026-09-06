"use strict";

// O saldo fica em Tower.instVars.Money e aparece em TxtMoney.

/** Zera o saldo no início da partida. */
export function initMoney(runtime, startingMoney) {
	const tower = runtime.objects.Tower.getFirstInstance();
	if (tower) tower.instVars.Money = startingMoney;
	updateMoneyHUD(runtime);
}

/** Retorna o saldo atual. */
export function getMoney(runtime) {
	const tower = runtime.objects.Tower.getFirstInstance();
	return tower ? tower.instVars.Money : 0;
}

/** Adiciona (ou remove, com valor negativo) dinheiro e atualiza o HUD. */
export function addMoney(runtime, amount) {
	const tower = runtime.objects.Tower.getFirstInstance();
	if (!tower) return;

	tower.instVars.Money += amount;
	updateMoneyHUD(runtime);
}

/** Atualiza o texto "Dinheiro: X". */
export function updateMoneyHUD(runtime) {
	const txtObj = runtime.objects.TxtMoney;
	if (!txtObj) return;

	const hud = txtObj.getFirstInstance();
	if (!hud) return;
	
	hud.text = "Dinheiro: " + Math.floor(getMoney(runtime));
}
