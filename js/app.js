"use strict";

const VIEWS = {
  lit: {
    src: "assets/captures/sponza-lit.webp",
    alt: "Sponza atrium rendered with full lighting",
    caption: "Sponza, rendered in the editor viewport.",
  },
  triangles: {
    src: "assets/captures/sponza-triangles.webp",
    alt: "The same scene with every triangle drawn in a different colour",
    caption: "The same frame with each triangle in its own colour.",
  },
  overdraw: {
    src: "assets/captures/sponza-overdraw.webp",
    alt: "The same scene shaded by how many times each pixel was drawn",
    caption: "The same frame shaded by how many times each pixel was drawn.",
  },
};

function setupSwitcher() {
  const group = document.getElementById("view-switcher");
  const shot = document.getElementById("hero-shot");
  const caption = document.getElementById("hero-caption");
  if (!group || !shot || !caption) {
    return;
  }

  Object.keys(VIEWS).forEach((id) => {
    const image = new Image();
    image.src = VIEWS[id].src;
  });

  const buttons = Array.from(group.querySelectorAll("button"));
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const view = VIEWS[button.dataset.view];
      if (!view) {
        return;
      }

      buttons.forEach((other) => {
        other.setAttribute("aria-pressed", String(other === button));
      });
      shot.setAttribute("src", view.src);
      shot.setAttribute("alt", view.alt);
      caption.textContent = view.caption;
    });
  });
}

function legacyCopy(text) {
  const area = document.createElement("textarea");
  area.setAttribute("aria-hidden", "true");
  area.style.position = "fixed";
  area.style.opacity = "0";
  area.value = text;
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (error) {
    ok = false;
  }

  area.remove();

  return ok;
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => legacyCopy(text),
    );
  }

  return Promise.resolve(legacyCopy(text));
}

function setupCopyButtons() {
  document.querySelectorAll("button.copy").forEach((button) => {
    let timer = 0;
    button.addEventListener("click", () => {
      copyText(button.dataset.copy || "").then((ok) => {
        if (!ok) {
          return;
        }

        button.textContent = "Copied";
        clearTimeout(timer);
        timer = setTimeout(() => {
          button.textContent = "Copy";
        }, 1500);
      });
    });
  });
}

setupSwitcher();
setupCopyButtons();
