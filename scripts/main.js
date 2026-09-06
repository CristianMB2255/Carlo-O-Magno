"use strict";

// Ponto de entrada: registra init e tick.

import { init, tick } from "./game.js";

runOnStartup(async runtime => {
	runtime.addEventListener("beforeprojectstart", () => {
		// Tick roda a cada frame.
		runtime.addEventListener("tick", () => tick(runtime));

		// Reinicializa a cada início de layout (recria estado/hud).
		runtime.layout.addEventListener("beforelayoutstart", () => {
			init(runtime);
		});
	});
});
