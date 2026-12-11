// ===== Grab page elements =====
const fileInput = document.getElementById("file");
const widthInput = document.getElementById("width");
const widthValue = document.getElementById("widthValue");
const styleSelect = document.getElementById("style");
const invertBox = document.getElementById("invert");
const zoomInput = document.getElementById("zoom");
const art = document.getElementById("art");
const copyBtn = document.getElementById("copy");
const downloadBtn = document.getElementById("download");

let image = null;   // the loaded picture
let asciiText = ""; // the finished text art

// ===== Stage 2: load the image =====
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    image = img;
    convert();
  };
  img.src = URL.createObjectURL(file);
});

// ===== Stage 3 + 4: convert pixels to characters =====
function convert() {
  if (!image) return;

  const width = parseInt(widthInput.value);
  // Characters are about twice as tall as wide, so halve the height
  const height = Math.max(1, Math.round(width * (image.height / image.width) * 0.5));

  // Draw the image small on a hidden canvas
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);

  const pixels = ctx.getImageData(0, 0, width, height).data;
  const chars = Array.from(styleSelect.value);
  const rows = [];

  for (let y = 0; y < height; y++) {
    let row = "";
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4; // each pixel = 4 values: R, G, B, A
      let brightness = (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;
      if (invertBox.checked) brightness = 1 - brightness;
      const index = Math.min(chars.length - 1, Math.floor(brightness * chars.length));
      row += chars[index];
    }
    rows.push(row);
  }

  asciiText = rows.join("\n");
  art.textContent = asciiText;
  copyBtn.disabled = false;
  downloadBtn.disabled = false;
}

// ===== Stage 5: controls =====
widthInput.addEventListener("input", () => {
  widthValue.textContent = widthInput.value;
  convert();
});
styleSelect.addEventListener("change", convert);
invertBox.addEventListener("change", convert);
zoomInput.addEventListener("input", () => {
  art.style.fontSize = zoomInput.value + "px";
});

copyBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(asciiText);
  copyBtn.textContent = "Copied!";
  setTimeout(() => (copyBtn.textContent = "Copy text"), 1500);
});

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([asciiText], { type: "text/plain" }));
  link.download = "ascii-art.txt";
  link.click();
});
