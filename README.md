# Alberto O Magno

Tower defense em Construct 3, com mago e poções. A lógica do jogo fica em
JavaScript (ES Modules). O Event Sheet não é usado.

- Editor: Construct 3 r495.2
- Viewport: 1280 x 720
- Idioma do código: português (BR)

## Como abrir o projeto

1. Abra <https://editor.construct.net>.
2. Importe a pasta do projeto.

## Estrutura de pastas

| Pasta | Conteúdo |
|---|---|
| `scripts/` | Toda a lógica do jogo (ES Modules) |
| `eventSheets/` | Event sheets vazios (não usados) |
| `layouts/` | Layouts e instâncias (mapa, HUD) |
| `objectTypes/` | Tipos de objeto (sprites, textos) |
| `families/` | Famílias (`EnemyFamily`, `PotionFamily`) |
| `images/` | Imagens dos sprites |

## Arquivos principais

| Arquivo | Papel |
|---|---|
| `scripts/main.js` | Ponto de entrada. Registra `init` e `tick`. |
| `scripts/game.js` | Orquestra o jogo: init, tick, spawn e colisão com a muralha. |
| `scripts/config.js` | Configurações e balanceamento. Edite aqui para ajustar o jogo. |
| `scripts/enemies.js` | Inimigos: spawn, movimento, lentidão e dano contínuo. |
| `scripts/wizard.js` | Mago: movimento vertical, ataque automático e mira. |
| `scripts/potions.js` | Poções: voo em arco, impacto e áreas de efeito. |
| `scripts/tower.js` | Vida da torre e HUD. |
| `scripts/economy.js` | Dinheiro. O saldo fica em `Tower.instVars.Money`. |
| `scripts/upgrades.js` | Melhorias (multiplicadores sobre a config base). |
| `scripts/markers.js` | Marcador visual de área no impacto das poções. |

## Arquivos helper

| Arquivo | Papel |
|---|---|
| `scripts/helpers.js` | Esqueleto de ajudantes. Código comentado, desativado <- use para fazer os npcs do bem. |

## Onde editar

- **Balanceamento**: `scripts/config.js`. Use `config.js` para os valores de
  dificuldade, inimigos, mago e poções.
- **Tipos de inimigo**: `EnemyTypes` em `scripts/config.js`.
- **Tipos de poção**: `PotionTypes` em `scripts/config.js`.
- **Melhorias**: `UpgradeDefinitions` em `scripts/upgrades.js`.

## Limites da edição gratuita

O projeto funciona dentro dos limites da edição gratuita do Construct 3.
Eventos máximos: 50;
Layers por layout máximos: 2;
Efeitos por projeto máximos: 2;
Web fonts por projeto máximos: 1;
Famílias não podem ser criadas pela interface, modifique diretamente os jsons.
