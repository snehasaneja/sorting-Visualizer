let ModuleInstance = null;

let array = [];
let states = [];
let labels = [];
let valueToLabel = new Map();
let dataType = "int";
let currentFrame = 0;
let animationId = null;

const container = document.getElementById("array-container");
document.getElementById("data-type").onchange = (e) => {
    dataType = e.target.value;
};
const speedSlider = document.getElementById("speed");

// ===============================
// Load WASM Module
// ===============================

SortingModule().then((Module) => {
    ModuleInstance = Module;
    console.log("WASM Loaded");
});

// ===============================
// Generate Random Array
// ===============================

function generateArray(size = 30) {

    array = [];
    labels = [];

    if (dataType === "int") {

        for (let i = 0; i < size; i++) {
            const val = Math.floor(Math.random() * 400) + 20;
            array.push(val);
            labels.push(val);
        }

    }

    else if (dataType === "char") {

        for (let i = 0; i < size; i++) {
            const c = String.fromCharCode(97 + Math.floor(Math.random() * 26));
            labels.push(c);
            array.push(c.charCodeAt(0));
        }

    }

    else {

        const words = ["cat","dog","apple","car","zebra","sun","moon","code","java","data"];

        for (let i = 0; i < size; i++) {
            const w = words[Math.floor(Math.random()*words.length)];

            labels.push(w);

            const val = w.split("").reduce((a,c)=>a+c.charCodeAt(0),0);
            array.push(val);
        }

    }
        valueToLabel.clear();

        array.forEach((v, i) => {
            valueToLabel.set(v, labels[i]);
        });

    renderArray(array);
}


document.getElementById("generate").onclick = () => {
    const sizeInput = document.getElementById("array-size").value;
    const size = parseInt(sizeInput);

    if (!size || size < 5 || size > 200) {
        alert("Enter size between 5 and 200");
        return;
    }

    generateArray(size);
};


document.getElementById("apply-custom").onclick = () => {

    const input = document.getElementById("custom-array").value.trim();

    if (!input) {
        alert("Enter values");
        return;
    }

    let elements;

    if (dataType === "int") {

        elements = input.split(",").map(x => parseInt(x.trim()));

        if (elements.some(isNaN)) {
            alert("Invalid integers");
            return;
        }

        labels = elements.map(x => x.toString());
        array = elements;
    }

    else if (dataType === "char") {

        if (!input.includes(",")) {
            elements = input.split("");
        } else {
            elements = input.split(",").map(x => x.trim());
        }

        labels = elements;
        array = elements.map(c => c.charCodeAt(0));
    }

    else if (dataType === "string") {

        if (!input.includes(",")) {
            elements = input.split("");
        } else {
            elements = input.split(",").map(x => x.trim());
        }

        labels = elements;

        array = elements.map(str =>
            str.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
        );
    }
    valueToLabel.clear();

    array.forEach((v, i) => {
        valueToLabel.set(v, labels[i]);
    });

    renderArray(array);
};


// ===============================
// Render Bars
// ===============================

function renderArray(arr, highlights = {}) {

    container.innerHTML = "";

    arr.forEach((value, i) => {

        const bar = document.createElement("div");
        bar.classList.add("bar");

        if (highlights.compare?.includes(i))
            bar.classList.add("compare");

        if (highlights.swap?.includes(i))
            bar.classList.add("swap");

        if (highlights.pivot === i)
            bar.classList.add("pivot");

        if (highlights.sorted?.includes(i))
            bar.classList.add("sorted");

        bar.style.height = value + "px";

        const label = document.createElement("div");
        label.className = "bar-label";
        label.innerText = valueToLabel.get(value) ?? value;

        bar.appendChild(label);
        container.appendChild(bar);
    });
}

// ===============================
// Start Sorting
// ===============================

document.getElementById("start").onclick = () => {
    if (!ModuleInstance) return;

    const algo = parseInt(document.getElementById("algorithm").value);

    const n = array.length;
    const bytes = n * 4;
    const ptr = ModuleInstance._malloc(bytes);

    ModuleInstance.HEAP32.set(array, ptr / 4);

    ModuleInstance._runSort(ptr, n, algo);

    const totalFrames = ModuleInstance._getTotalFrames();
    const arraySize = ModuleInstance._getArraySize();
    const dataPtr = ModuleInstance._getFlattenedStates();

    const totalElements = totalFrames * arraySize;

    const flatData = new Int32Array(
        ModuleInstance.HEAP32.buffer,
        dataPtr,
        totalElements
    );

    states = [];

    for (let i = 0; i < totalFrames; i++) {
        states.push(
            flatData.slice(i * arraySize, (i + 1) * arraySize)
        );
    }

    ModuleInstance._free(ptr);

    currentFrame = 0;
    animate();
};

// ===============================
// Animation Engine
// ===============================

function animate() {
    if (currentFrame >= states.length) {
        cancelAnimationFrame(animationId);
        return;
    }

    renderArray(states[currentFrame], {
    compare: [currentFrame % states[currentFrame].length]
});
    currentFrame++;

  const speedValue = parseInt(speedSlider.value);

  let delay;

  if (speedValue < 10) delay = 2500;       // VERY VERY slow
  else if (speedValue < 25) delay = 900;   // slow
  else if (speedValue < 50) delay = 500;   // medium
  else if (speedValue < 75) delay = 200;   // fast
  else delay = 50;                         // very fast                      

setTimeout(() => {
    animationId = requestAnimationFrame(animate);
}, delay);
}

// Generate initial array
generateArray();
