document.addEventListener("DOMContentLoaded", () => {
    let footer = document.querySelector(".footer-container, footer");
    if (!footer) {
        footer = document.createElement("footer");
        document.body.appendChild(footer);
    }
    footer.classList.add("footer-container");

    const note = document.createElement("p");
    note.className = "credit-note";
    note.textContent = "NOT AN OFFICIAL MINECRAFT WEBSITE. NOT APPROVED BY OR ASSOCIATED WITH " +
        "MOJANG OR MICROSOFT. Minecraft textures belong to their respective owners.";
    footer.appendChild(note);
});