
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const shapeSelect = document.getElementById("shape");
const colorPicker = document.getElementById("color");
const lineWidth = document.getElementById("lineWidth");
const widthValue = document.getElementById("widthValue");
const clearBtn = document.getElementById("clearBtn");
const eraseBtn = document.getElementById("eraseBtn");

let isDrawing = false;
let startX = 0;
let startY = 0;
let snapshot = null;
let isErasing = false;

// Set canvas resolution
function resizeCanvas() {
    const image = document.createElement("canvas");
    image.width = canvas.width;
    image.height = canvas.height;

    if (canvas.width && canvas.height) {
        image.getContext("2d").drawImage(canvas, 0, 0);
    }

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (image.width && image.height) {
        ctx.drawImage(
            image, 0, 0, image.width, image.height,
            0, 0, rect.width, rect.height
        );
    }
}

resizeCanvas();

// Get mouse or touch position
function getPosition(e) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

// Drawing settings
function setDrawingStyle() {
    ctx.strokeStyle = isErasing ? "#ffffff" : colorPicker.value;
    ctx.lineWidth = lineWidth.value;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}

// Start drawing
canvas.addEventListener("pointerdown", (e) => {
    isDrawing = true;

    canvas.setPointerCapture(e.pointerId);

    const pos = getPosition(e);

    startX = pos.x;
    startY = pos.y;

    setDrawingStyle();

    snapshot = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    );

    if (shapeSelect.value === "freehand" || isErasing) {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
    }
});

// Draw while moving
canvas.addEventListener("pointermove", (e) => {
    if (!isDrawing) return;

    const pos = getPosition(e);

    setDrawingStyle();

    if (shapeSelect.value === "freehand" || isErasing) {
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    } else {
        ctx.putImageData(snapshot, 0, 0);
        ctx.beginPath();

        if (shapeSelect.value === "line") {
            ctx.moveTo(startX, startY);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        }

        if (shapeSelect.value === "rectangle") {
            ctx.strokeRect(
                startX,
                startY,
                pos.x - startX,
                pos.y - startY
            );
        }

        if (shapeSelect.value === "circle") {
            const radius = Math.sqrt(
                Math.pow(pos.x - startX, 2) +
                Math.pow(pos.y - startY, 2)
            );

            ctx.arc(startX, startY, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
});

// Stop drawing
function stopDrawing() {
    if (!isDrawing) return;

    isDrawing = false;
    snapshot = null;
    ctx.closePath();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);

// Change line width
lineWidth.addEventListener("input", () => {
    widthValue.textContent = lineWidth.value + " px";
});

// Eraser button
eraseBtn.addEventListener("click", () => {
    isErasing = !isErasing;

    eraseBtn.textContent = isErasing
        ? "✏️ Stop Erasing"
        : "🧽 Eraser";

    eraseBtn.style.background = isErasing
        ? "#16a34a"
        : "#2563eb";
});

// Selecting a shape turns off eraser
shapeSelect.addEventListener("change", () => {
    isErasing = false;
    eraseBtn.textContent = "🧽 Eraser";
    eraseBtn.style.background = "#2563eb";
});

// Clear canvas
clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// Adjust canvas when window resizes
window.addEventListener("resize", resizeCanvas);
