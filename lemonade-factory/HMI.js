import * as plant from "./Factory.js";
import * as odesolve from "./s-130.js";
odesolve.init(plant);

const img = await fetch("/static/lemonadefactory.svg");
let hmi = document.getElementById("factoryhmi");
hmi.innerHTML = await img.text();

const tooltip = document.querySelector("#tooltip");
const tooltiptext = document.querySelector("#tooltiptext");
const command = document.querySelector("#command");
const commandstop = document.querySelector("#commandstop");
const commandstart = document.querySelector("#commandstart");
const mimics = hmi.querySelectorAll("[id$='MIMIC']");

const clickable = "[id^='AA'][id$='MIMIC'], [id^='AP'][id$='MIMIC'], [id^='AN'][id$='MIMIC'], [id^='AM'][id$='MIMIC']";
const padding = 5;
let selectedEquipment = null;
const auto = ["AA008", "AA012", "AA010", "AA015", "AA017", "AA018", "AN019", "AM018", "AM033"];

for (const group of document.querySelectorAll("#factoryhmi g[id$='MIMIC'], #factoryhmi g[id$='LOCK']")) {
    const box = group.getBBox();
    const hitbox = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    hitbox.setAttribute("x", box.x - padding);
    hitbox.setAttribute("y", box.y - padding);
    hitbox.setAttribute("width", (2 * padding) + box.width);
    hitbox.setAttribute("height", (2 * padding) + box.height);
    hitbox.setAttribute("fill", "transparent");
    group.prepend(hitbox);
}

function updateCommand() {
    if (!selectedEquipment) {
        return;
    }
    const on = (selectedEquipment.startsWith("AP") || selectedEquipment.startsWith("AM")) ? plant[selectedEquipment + "Breaker"].closed : plant[selectedEquipment].commandOpen;
    commandstart.classList.toggle("active", on);
    commandstop.classList.toggle("active", !on);
}

function setCommand(on) {
    if (selectedEquipment.startsWith("AP") || selectedEquipment.startsWith("AM")) {
        plant[selectedEquipment + "Breaker"].closed = on;
    }
    if (selectedEquipment.startsWith("AA")) {
        plant[selectedEquipment].commandOpen = on;
    }
    updateCommand();
}

window.addEventListener("click", (e) => {
    if (command.contains(e.target)){
        return;
    }

    const target = e.target.closest(clickable);
    const tag = target?.id.replace("MIMIC", "");

    if (!plant[tag]) {
        selectedEquipment = null;
        command.hidden = true;
        return;
    }

    if (auto.includes(tag)) {
        selectedEquipment = null;
        command.hidden = true;
        return;
    }

    if (selectedEquipment == tag) {
        command.hidden = true;
        selectedEquipment = null;
    } else {
        command.hidden = false;
        selectedEquipment = tag;

        const scale = hmi.querySelector("svg").getScreenCTM().a;
        const rect = target.getBoundingClientRect();
        const x = rect.left + rect.width/ 2 - command.offsetWidth / 2;
        const y = rect.top - 35 * scale - command.offsetHeight;
        command.style.transform = `translate3d(${x}px, ${y}px, 0)`;

        if (tag.startsWith("AA")) {
            commandstop.textContent = "CLOSE";
            commandstart.textContent = "OPEN"; 
        }
        if (tag.startsWith("AP") || tag.startsWith("AM")) {
            commandstop.textContent = "STOP";
            commandstart.textContent = "START"; 
        }
        updateCommand();
    }
});

for (const tag of auto) {
    const mimic = hmi.querySelector(`#${tag}MIMIC`);
    if (mimic) {
        mimic.style.cursor = "not-allowed";
    }
}

commandstop.addEventListener("click", () => setCommand(false));
commandstart.addEventListener("click", () => setCommand(true));

window.addEventListener("pointermove", (e) => {
    const tooltipOffset = 15;
    const tooltipPadding = 10;

    const rect = tooltip.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - padding;
    const maxY = window.innerHeight - rect.height - padding;
    
    let x = e.clientX + tooltipOffset;
    let y = e.clientY + tooltipOffset;

    if (x > maxX) {
        x = e.clientX - rect.width - tooltipOffset;
    }
    if (y > maxY) {
        y = e.clientY - rect.height - tooltipOffset;
    }

    x = Math.max(padding, Math.min(x, maxX));
    y = Math.max(padding, Math.min(y, maxY));

    tooltip.style.transform = `translate3d(${x}px, ${y}px, 0)`

    const lock = e.target.closest("[id$='LOCK']");
    tooltip.hidden = !lock;
    if (!lock) {
        return;
    }
    if (lock.id == "AA009LOCK") {
        tooltiptext.textContent = "10LAA10AA007 is currently open";
    } else if (lock.id == "AA007LOCK") {
        tooltiptext.textContent = "10LAA10AA009 is currently open";
    } else {
        tooltiptext.textContent = "This equipment is managed by your organization.";
    }
});

export function step(_dt) {
    for (const mimic of mimics) {
        const tag = mimic.id.replace("MIMIC", "");
        if (!plant[tag]){
            continue;
        }
        if (plant[tag]?.fill_fraction) {
            const level = Math.min(1, Math.max(0, plant[tag].fill_fraction()));
            mimic.style.transform = `scaleY(${level})`;

            const text = hmi.querySelector(`#${tag}LEVEL tspan`);
            if (text) {
                text.textContent = plant[tag].getLevel().toFixed(2);
            }
            continue;
        }
        if (plant[tag]?.rpm !== undefined) {
            const text = hmi.querySelector(`#${tag}RPM tspan`);
            if (text) {
                text.textContent = plant[tag].rpm.toFixed(0);
            }
        }
        if (!plant[tag]?.active) {
            continue;
        }
        if (tag.startsWith("AA") || tag.startsWith("AP")) {
            mimic.classList.toggle("off", plant[tag].active());
        }
        if (plant[tag].position !== undefined) {
            let demand = plant[tag].commandOpen ? 1 : 0;
            const DEMtext = hmi.querySelector(`#${tag}DEM tspan`);
            const ACTtext = hmi.querySelector(`#${tag}ACT tspan`);
            if (DEMtext) {
                DEMtext.textContent = (demand * 100).toFixed(1);
            }
            if (ACTtext) {
                ACTtext.textContent = (plant[tag].position * 100).toFixed(1);
            }
        }
    }
    const filterBar = hmi.querySelector("#AT003BAR tspan");
    if (filterBar) {
        filterBar.textContent = plant.AT003.bar.toFixed(2);
    }
    filterBar.classList.toggle("alarm", plant.AT003.fouling > 0.46);
    document.querySelector("#AA009LOCK").toggleAttribute("hidden", !plant.AA007.isOpen());
    document.querySelector("#AA007LOCK").toggleAttribute("hidden", !plant.AA009.isOpen());
    updateCommand();
}

console.log("%cSTOP", "font-family: monospace; font-size: 32px; font-weight: bold; color: #f00; background: #000; padding: 5px; border: 1px solid #000;");
console.log("%cThis console is monitored by your organization.", "font-family: monospace; font-weight: normal; font-size: 24px; color: #fff; background: #000; padding: 5px; border: 1px solid #000;");