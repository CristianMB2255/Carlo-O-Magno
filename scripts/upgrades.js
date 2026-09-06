"use strict";

import { PotionTypes, WizardConfig } from "./config.js";

// Melhorias: multiplicadores por cima da configuração base.
// getPotionStats/getWizardStats devolvem os valores com melhorias.

// { PotionDamage: { damage: 1.25 }, PotionSlow: { radius: 1.15 }, ... }
const potionMultipliers = {};

// { attackInterval: 0.85, moveSpeed: 1.1, ... }
const wizardMultipliers = {};

/** Define o multiplicador de uma característica de poção. */
export function setPotionMultiplier(typeName, field, multiplier) {
	if (!potionMultipliers[typeName]) potionMultipliers[typeName] = {};
	potionMultipliers[typeName][field] = multiplier;
}

/** Define o multiplicador de uma característica do mago. */
export function setWizardMultiplier(field, multiplier) {
	wizardMultipliers[field] = multiplier;
}

/** Remove todas as melhorias. */
export function resetUpgrades() {
	for (const key of Object.keys(potionMultipliers)) delete potionMultipliers[key];
	for (const key of Object.keys(wizardMultipliers)) delete wizardMultipliers[key];
}

/** Stats efetivas de uma poção, com melhorias aplicadas. */
export function getPotionStats(typeName) {
	const base = PotionTypes[typeName];
	const mult = potionMultipliers[typeName];
	if (!base) return base;
	if (!mult) return base;

	const result = {};
	for (const [key, value] of Object.entries(base)) {
		const factor = mult[key];
		if (factor === undefined) {
			result[key] = value;
		} else if (typeof value === "number") {
			result[key] = value * factor;
		} else if (value && typeof value === "object" && "min" in value && "max" in value) {
			result[key] = { min: value.min * factor, max: value.max * factor };
		} else {
			result[key] = value;
		}
	}
	return result;
}

/** Stats efetivas do mago, com melhorias aplicadas. */
export function getWizardStats() {
	const result = { ...WizardConfig };
	for (const [key, factor] of Object.entries(wizardMultipliers)) {
		if (typeof result[key] === "number") result[key] *= factor;
	}
	return result;
}

// Melhorias disponíveis (dados). `apply` roda quando o jogador compra.
export const UpgradeDefinitions = {
	// Exemplo:
	// PotionDamage_Damage_1: {
	// 	label: "Poção de Dano +25%",
	// 	cost: 40,
	// 	apply: () => setPotionMultiplier("PotionDamage", "damage", 1.25)
	// },
};

/** Lista de melhorias disponíveis. */
export function getUpgrades() {
	return Object.entries(UpgradeDefinitions).map(([id, def]) => ({
		id, label: def.label, cost: def.cost
	}));
}
