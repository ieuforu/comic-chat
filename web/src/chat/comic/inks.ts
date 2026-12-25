// Each costume has a signature colour, shadow, hair, reflected light, and complexion.
// The order follows HERO_POOL. Never derive artwork from the message or panel number.
export const INK = "#181426";
export const PAPER = "#fffdf1";

const swatches = [
  ["#ffda26", "#ff9320", "#29203c", "#65528a", "#ffb672", "#e86640"],
  ["#8074ff", "#5640d1", "#202342", "#484f86", "#c87750", "#8f3c42"],
  ["#ff4934", "#d21b43", "#f63527", "#ffb126", "#ae573a", "#79313a"],
  ["#54e0ff", "#4381fa", "#e9fcff", "#83caff", "#ffccb0", "#f58781"],
  ["#b8ef1f", "#56aa34", "#257769", "#41ce89", "#ffad67", "#de6343"],
  ["#ff7927", "#df3924", "#352338", "#a15653", "#9b533e", "#6a2e35"],
  ["#bd81ff", "#7d3bd8", "#432368", "#935be5", "#ffc28d", "#ec7470"],
  ["#ffc342", "#eb632b", "#5b2a38", "#c55b38", "#bd6947", "#81383a"],
  ["#17e8c0", "#0ba8b0", "#13576a", "#25a6b0", "#f49d60", "#cd5145"],
  ["#ff6598", "#df2863", "#412454", "#d84982", "#ffce98", "#f18775"],
];

export const cast = swatches.map(([coat, shade, hair, glint, skin, blush]) => ({
  coat,
  shade,
  hair,
  glint,
  skin,
  blush,
}));
