(function () {
  const mobileToggle = document.querySelector("[data-mobile-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener("click", function () {
      const expanded = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.classList.toggle("is-open", !expanded);
    });
  }

  const customizer = document.querySelector("[data-customizer]");

  if (!customizer) {
    return;
  }

  const modelButtons = Array.from(document.querySelectorAll("[data-model]"));
  const materialButtons = Array.from(document.querySelectorAll("[data-material]"));
  const sizeButtons = Array.from(document.querySelectorAll("[data-size]"));
  const stage = document.querySelector("[data-stage]");
  const baseImage = document.querySelector("[data-base-image]");
  const revealImage = document.querySelector("[data-reveal-image]");
  const revealLayer = document.querySelector("[data-reveal-layer]");
  const lightAura = document.querySelector("[data-light-aura]");
  const lightHandle = document.querySelector("[data-light-handle]");
  const hint = document.querySelector("[data-hint]");
  const toggleLight = document.querySelector("[data-toggle-light]");
  const beamSize = document.querySelector("[data-beam-size]");
  const beamPower = document.querySelector("[data-beam-power]");
  const beamSizeValue = document.querySelector("[data-beam-size-value]");
  const beamPowerValue = document.querySelector("[data-beam-power-value]");
  const modelName = document.querySelector("[data-model-name]");
  const modelDescription = document.querySelector("[data-model-description]");
  const selectedMaterialName = document.querySelector("[data-selected-material-name]");
  const controlsToggle = document.querySelector("[data-controls-toggle]");
  const controlsPanel = document.querySelector("[data-controls-panel]");

  const models = {
    "outrenoir-texture": {
      name: "Sweat Texture",
      baseImage: "images/vide.png",
      revealImage: "images/dos.png",
      price: 180,
      description: "Motif texture inspire des reliefs de Soulages. Les stries revelent un jeu d'ombre et de lumiere unique."
    },
    signature: {
      name: "Sweat Signature",
      baseImage: "images/vide.png",
      revealImage: "images/hoodie-signature-back.png",
      price: 220,
      description: "La signature apparait sous la lumiere pour une piece collector plus expressive."
    }
  };

  const materials = {
    coton: { name: "Coton bio", price: 0 },
    soie: { name: "Soie", price: 80 },
    cachemire: { name: "Cachemire", price: 150 },
    laine: { name: "Laine merinos", price: 60 },
    lin: { name: "Lin", price: 40 }
  };

  let currentModel = "outrenoir-texture";
  let currentMaterial = "coton";
  let currentSize = "M";
  let lightEnabled = true;
  let radius = Number(beamSize ? beamSize.value : 150);
  let intensity = Number(beamPower ? beamPower.value : 1);
  let lightX = 50;
  let lightY = 50;
  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;
  let activePointerId = null;

  function setActive(buttons, key, attr) {
    buttons.forEach(function (button) {
      button.classList.toggle("is-active", button.getAttribute(attr) === key);
    });
  }

  function updatePrice() {
    if (selectedMaterialName) {
      selectedMaterialName.textContent = materials[currentMaterial].name + " - Taille " + currentSize;
    }
  }

  function applyLight() {
    if (!revealLayer || !lightAura || !lightHandle || !baseImage || !revealImage) {
      return;
    }

    lightHandle.style.display = lightEnabled ? "block" : "none";
    if (hint) {
      hint.textContent = dragging ? "Deplacez la lumiere" : "Glissez la lumiere";
      hint.style.opacity = lightEnabled ? "1" : "0";
    }

    baseImage.setAttribute("src", lightEnabled ? models[currentModel].baseImage : models[currentModel].revealImage);
    revealImage.setAttribute("src", models[currentModel].revealImage);

    if (!lightEnabled) {
      revealLayer.style.opacity = "0";
      lightAura.style.opacity = "0";
      return;
    }

    revealLayer.style.opacity = String(intensity);
    const mask = "radial-gradient(ellipse " + radius + "px " + Math.round(radius * 1.2) + "px at " + lightX + "% " + lightY + "%, black 0%, rgba(0,0,0," + Math.max(0.25, intensity * 0.82) + ") 42%, rgba(0,0,0," + Math.max(0.1, intensity * 0.3) + ") 72%, transparent 100%)";
    revealLayer.style.webkitMaskImage = mask;
    revealLayer.style.maskImage = mask;
    lightAura.style.opacity = "1";
    lightAura.style.background = "radial-gradient(ellipse " + Math.round(radius * 1.5) + "px " + Math.round(radius * 1.85) + "px at " + lightX + "% " + lightY + "%, rgba(255,255,255," + (0.07 * intensity) + ") 0%, transparent 100%)";
    lightHandle.style.left = lightX + "%";
    lightHandle.style.top = lightY + "%";

    const glow = lightHandle.querySelector(".light-glow");
    const ring = lightHandle.querySelector(".light-ring");

    if (glow) {
      glow.style.width = Math.round(radius * 2.8) + "px";
      glow.style.height = Math.round(radius * 2.8) + "px";
      glow.style.background = "radial-gradient(circle, rgba(255,255,255," + (0.05 * intensity) + "), transparent 70%)";
    }

    if (ring) {
      ring.style.width = Math.round(radius * 2) + "px";
      ring.style.height = Math.round(radius * 2) + "px";
      ring.style.boxShadow = "0 0 " + Math.round(80 * intensity) + "px " + Math.round(30 * intensity) + "px rgba(255,255,255," + (0.12 * intensity) + ")";
    }

    if (beamSizeValue) {
      beamSizeValue.textContent = radius + " px";
    }
    if (beamPowerValue) {
      beamPowerValue.textContent = Math.round(intensity * 100) + " %";
    }
  }

  function updateModel() {
    if (modelName) {
      modelName.textContent = models[currentModel].name;
    }
    if (modelDescription) {
      modelDescription.textContent = models[currentModel].description;
    }
    updatePrice();
    applyLight();
  }

  function calculatePosition(clientX, clientY) {
    if (!stage) {
      return;
    }
    const rect = stage.getBoundingClientRect();
    lightX = Math.max(0, Math.min(100, ((clientX - rect.left - offsetX) / rect.width) * 100));
    lightY = Math.max(0, Math.min(100, ((clientY - rect.top - offsetY) / rect.height) * 100));
    applyLight();
  }

  if (lightHandle && stage) {
    function startDrag(clientX, clientY, pointerId) {
      const handleRect = lightHandle.getBoundingClientRect();
      offsetX = clientX - handleRect.left - handleRect.width / 2;
      offsetY = clientY - handleRect.top - handleRect.height / 2;
      dragging = true;
      activePointerId = pointerId;
      applyLight();
    }

    function moveDrag(clientX, clientY) {
      if (!dragging || !lightEnabled) {
        return;
      }
      calculatePosition(clientX, clientY);
    }

    function stopDrag() {
      if (!dragging) {
        return;
      }
      dragging = false;
      activePointerId = null;
      applyLight();
    }

    lightHandle.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      lightHandle.setPointerCapture(event.pointerId);
      startDrag(event.clientX, event.clientY, event.pointerId);
    });

    lightHandle.addEventListener("pointermove", function (event) {
      if (activePointerId !== event.pointerId) {
        return;
      }
      moveDrag(event.clientX, event.clientY);
    });

    lightHandle.addEventListener("pointerup", function (event) {
      if (activePointerId === event.pointerId) {
        stopDrag();
      }
    });

    lightHandle.addEventListener("pointercancel", function (event) {
      if (activePointerId === event.pointerId) {
        stopDrag();
      }
    });

    stage.addEventListener("pointerdown", function (event) {
      if (!lightEnabled) {
        return;
      }
      const rect = stage.getBoundingClientRect();
      lightX = ((event.clientX - rect.left) / rect.width) * 100;
      lightY = ((event.clientY - rect.top) / rect.height) * 100;
      offsetX = 0;
      offsetY = 0;
      dragging = true;
      activePointerId = event.pointerId;
      applyLight();
      stage.setPointerCapture(event.pointerId);
    });

    stage.addEventListener("pointermove", function (event) {
      if (activePointerId !== event.pointerId) {
        return;
      }
      moveDrag(event.clientX, event.clientY);
    });

    stage.addEventListener("pointerup", function (event) {
      if (activePointerId === event.pointerId) {
        stopDrag();
      }
    });

    stage.addEventListener("pointercancel", function (event) {
      if (activePointerId === event.pointerId) {
        stopDrag();
      }
    });
  }

  modelButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentModel = button.getAttribute("data-model");
      setActive(modelButtons, currentModel, "data-model");
      updateModel();
    });
  });

  materialButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentMaterial = button.getAttribute("data-material");
      setActive(materialButtons, currentMaterial, "data-material");
      updatePrice();
    });
  });

  sizeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentSize = button.getAttribute("data-size");
      setActive(sizeButtons, currentSize, "data-size");
      updatePrice();
    });
  });

  if (toggleLight) {
    toggleLight.addEventListener("click", function () {
      lightEnabled = !lightEnabled;
      toggleLight.textContent = lightEnabled ? "Eclairage actif" : "Activer l'eclairage";
      toggleLight.classList.toggle("is-active", lightEnabled);
      applyLight();
    });
  }

  if (beamSize) {
    beamSize.addEventListener("input", function () {
      radius = Number(beamSize.value);
      applyLight();
    });
  }

  if (beamPower) {
    beamPower.addEventListener("input", function () {
      intensity = Number(beamPower.value);
      applyLight();
    });
  }

  if (controlsToggle && controlsPanel) {
    controlsToggle.addEventListener("click", function () {
      const isOpen = controlsPanel.classList.toggle("is-open");
      controlsToggle.setAttribute("aria-expanded", String(isOpen));
      controlsToggle.textContent = isOpen ? "Masquer reglages" : "Reglages lumiere";
    });
  }

  setActive(modelButtons, currentModel, "data-model");
  setActive(materialButtons, currentMaterial, "data-material");
  setActive(sizeButtons, currentSize, "data-size");
  updateModel();
})();
