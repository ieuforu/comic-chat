// Only the current, visible ink drawings are exported. Never serialize the
// chat DOM, profile identifiers, uploaded media or surrounding history.
async function illustration(svg: SVGSVGElement) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", "1040");
  clone.setAttribute("height", "720");
  const blob = new Blob([new XMLSerializer().serializeToString(clone)], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function savePage(page: HTMLElement, note: string) {
  const panels = Array.from(page.querySelectorAll<SVGSVGElement>(".ink-frame > svg:first-child"));
  if (!panels.length || panels.length > 4) throw Error("Invalid sheet");
  const images = await Promise.all(panels.map(illustration));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw Error("Canvas not available");
  const columns = images.length === 1 ? 1 : 2;
  const rows = Math.ceil(images.length / columns);
  canvas.width = 1080 * columns + 48;
  canvas.height = 760 * rows + 232;
  const ink = "#191525";
  context.fillStyle = "#fff8e5";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = ink;
  context.font = "93px Bangers, sans-serif";
  context.fillText("COMIC CHAT", 42, 115);
  context.textAlign = "right";
  context.font = "bold 36px sans-serif";
  context.fillText(note, canvas.width - 49, 107);
  context.strokeStyle = ink;
  context.lineWidth = 10;
  images.forEach((img, idx) => {
    const x = 44 + 1080 * (idx % columns) + (idx === 2 && images.length === 3 ? 540 : 0);
    const y = 162 + 760 * Math.floor(idx / columns);
    context.drawImage(img, x, y, 1040, 720);
    context.strokeRect(x, y, 1040, 720);
  });
  context.fillRect(44, canvas.height - 51, canvas.width - 88, 8);
  const file = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (image) => (image ? resolve(image) : reject(new Error("Empty image"))),
      "image/png",
    ),
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "comic-chat-" + Date.now() + ".png";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
