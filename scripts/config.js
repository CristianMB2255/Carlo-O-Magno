"use strict";

// Configurações do jogo (balanceamento).

/** Vida máxima da torre e dinheiro inicial. */
export const GameConfig = {
	towerMaxHealth: 100,
	startingMoney: 0,

	/** Margem pra não nascer inimigo colado na borda. */
	spawnMarginTop: 40,
	spawnMarginBottom: 40
};

/** Dificuldade sobe de 0 a 1. */
export const DifficultyConfig = {
	rampDurationSeconds: 300,       // 5 minutos até a dificuldade máxima (linear)
	spawnIntervalStart: 3.5,        // Segundos entre spawns no início
	spawnIntervalEnd: 1.2,          // Segundos entre spawns no final
	enemyHealthMultiplierEnd: 1.8,  // 80% mais resistentes
	enemyDamageMultiplierEnd: 1.5,  // 50% mais fortes
	enemySpeedMultiplierEnd: 1.25,  // 25% mais rápidos
	rewardMultiplierEnd: 1.6        // Mult de dinheiro
};

/** Interpolação linear simples entre `a` e `b`, com t em 0..1. */
export function lerp(a, b, t) {
	return a + (b - a) * t;
}

/** 0 no início da partida, 1 ao atingir `rampDurationSeconds`. */
export function getDifficultyFactor(elapsedSeconds) {
	return Math.min(1, Math.max(0, elapsedSeconds / DifficultyConfig.rampDurationSeconds));
}

/** Intervalo de spawn pelo tempo. */
export function getSpawnInterval(elapsedSeconds) {
	const t = getDifficultyFactor(elapsedSeconds);
	return lerp(DifficultyConfig.spawnIntervalStart, DifficultyConfig.spawnIntervalEnd, t);
}

/** Tipos de inimigo. Valores base, sem dificuldade. */
export const EnemyTypes = {
	EnemyBasic: { maxHealth: 18, speed: 80,  damage: 5,  label: "basic", reward: 6  },
	EnemyFast:  { maxHealth: 12, speed: 170, damage: 4,  label: "fast",  reward: 5  },
	EnemyHeavy: { maxHealth: 55, speed: 40,  damage: 14, label: "heavy", reward: 14 }
};

/** Aplica o multiplicador de dificuldade às stats base. */
export function getScaledEnemyStats(baseCfg, elapsedSeconds) {
	const t = getDifficultyFactor(elapsedSeconds);
	return {
		maxHealth: baseCfg.maxHealth * lerp(1, DifficultyConfig.enemyHealthMultiplierEnd, t),
		speed: baseCfg.speed * lerp(1, DifficultyConfig.enemySpeedMultiplierEnd, t),
		damage: baseCfg.damage * lerp(1, DifficultyConfig.enemyDamageMultiplierEnd, t),
		reward: Math.round(baseCfg.reward * lerp(1, DifficultyConfig.rewardMultiplierEnd, t)),
		label: baseCfg.label
	};
}

export const WizardConfig = {
	moveSpeed: 250,      // px/s vertical
	attackInterval: 1.3, // s entre ataques automáticos
	potionSpeed: 500,    // px/s de voo do projétil (velocidade ao longo da trajetória)
	potionArcHeight: 70, // altura máxima (px) do arco de arremesso
	potionTumbleSpeed: 6 // rad/s: giro visual da poção durante o voo
};

/** Poções: efeito em área. `radius` é o raio (px). A área dura `areaDuration` s. */
export const PotionTypes = {
	PotionDamage: {
		damage: { min: 16, max: 22 },
		radius: { min: 46, max: 60 },
		areaDuration: 0.4,      // duração de explosão
		areaTickInterval: 0.4,
		markerColor: [0.95, 0.25, 0.2]   // vermelho
	},
	PotionSlow: {
		slowFactor: { min: 0.35, max: 0.55 },
		slowDuration: { min: 2.5, max: 4 },
		radius: { min: 55, max: 75 },
		areaDuration: 2.0,      // lentidão
		areaTickInterval: 0.4,
		markerColor: [0.25, 0.55, 0.95]  // azul
	},
	PotionDot: {
		dotDamage: { min: 4, max: 7 },
		dotDuration: { min: 3, max: 5 },
		dotTickInterval: 0.5,
		radius: { min: 55, max: 75 },
		areaDuration: 2.0,      // veneno
		areaTickInterval: 0.5,
		markerColor: [0.35, 0.85, 0.35]  // verde
	},
	PotionArea: {
		damage: { min: 16, max: 22 },
		radius: { min: 90, max: 120 }, 
		areaDuration: 1.0,      // fogo
		areaTickInterval: 0.5,
		markerColor: [1, 0.7, 0.2]       // laranja
	}
};

/** Dano direto: cada inimigo é atingido uma vez por área. */
export const DIRECT_DAMAGE_TYPES = new Set(["PotionDamage", "PotionArea"]);

/** Fade-out do indicador de área. */
export const EffectVisuals = {
	markerFadeDuration: 0.35,
	markerStartOpacity: 0.45
};



/** Sorteia número em {min,max}. */
export function randRange(range) {
	return range.min + Math.random() * (range.max - range.min);
}

/** Escolhe item aleatório de um array. */
export function randChoice(arr) {
	return arr[Math.floor(Math.random() * arr.length)];
}
