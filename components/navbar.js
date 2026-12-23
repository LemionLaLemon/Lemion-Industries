document.currentScript.insertAdjacentHTML("beforebegin", `
    <nav>
        <a class="button" href="/">PROCESS OVERVIEW</a>
        <a class="button" href="/lemonade-factory/">LEMONADE FACTORY</a>
        <a class="button" href="/shenanigans/">SHENANIGANS</a>
    </nav>
`);

for (const a of document.querySelectorAll("nav a"))
    if (a.pathname === location.pathname) a.classList.add("button-selected");