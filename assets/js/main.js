document.addEventListener("DOMContentLoaded", () => {
  const categoriesSection = document.querySelector("#colecciones");

  if (!categoriesSection) return;

  const updateLogoVisibility = () => {
    const scrollPosition = window.scrollY;

    if (scrollPosition > 450) {
      categoriesSection.classList.add("is-visible");
    } else {
      categoriesSection.classList.remove("is-visible");
    }
  };

  window.addEventListener("scroll", updateLogoVisibility, {
    passive: true
  });

  updateLogoVisibility();
});


 
// FEATURED PRODUCTS CAROUSEL - INFINITE LOOP

document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector("#featuredProducts");
  const viewport = document.querySelector(".products-viewport");

  if (!track || !viewport || typeof products === "undefined") return;

  const featured = products.filter(product => product.featured);
  if (!featured.length) return;

  const formatPrice = price =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(price);

  const renderProduct = product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-details">
        <p class="product-reference">${product.reference}</p>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-price">${formatPrice(product.price)}</p>
        <p class="product-sizes">Tallas: ${product.sizes.join(", ")}</p>
        <a href="producto.html?id=${product.id}" class="product-view">
          Ver producto →
        </a>
      </div>
    </article>
  `;

  const originalHTML = featured.map(renderProduct).join("");
  track.innerHTML = originalHTML + originalHTML + originalHTML;

  const next = document.querySelector(".carousel-next");
  const prev = document.querySelector(".carousel-prev");

  let cards = [];
  let index = featured.length;
  let step = 0;
  let isAnimating = false;
  let startX = 0;
  let currentX = 0;

  const getStep = () => {
    cards = Array.from(track.querySelectorAll(".product-card"));
    if (!cards.length) return 0;

    const first = cards[0];
    const second = cards[1];

    if (!second) return first.getBoundingClientRect().width;

    return second.offsetLeft - first.offsetLeft;
  };

  const positionTrack = (animate = true) => {
    track.style.transition = animate
      ? "transform 450ms ease"
      : "none";

    track.style.transform = `translate3d(${-index * step}px, 0, 0)`;
  };

  const move = direction => {
    if (isAnimating || !step) return;

    isAnimating = true;
    index += direction;
    positionTrack(true);
  };

  track.addEventListener("transitionend", event => {
    if (event.propertyName !== "transform") return;

    if (index >= featured.length * 2) {
      index -= featured.length;
      positionTrack(false);
    } else if (index < featured.length) {
      index += featured.length;
      positionTrack(false);
    }

    isAnimating = false;
  });

  next?.addEventListener("click", () => move(2));
  prev?.addEventListener("click", () => move(-2));

  // Deslizamiento táctil
  viewport.addEventListener("touchstart", event => {
    startX = event.touches[0].clientX;
    currentX = startX;
  }, { passive: true });

  viewport.addEventListener("touchmove", event => {
    currentX = event.touches[0].clientX;
  }, { passive: true });

  viewport.addEventListener("touchend", () => {
    const distance = startX - currentX;

    if (Math.abs(distance) > 45) {
      move(distance > 0 ? 1 : -1);
    }
  });

  const initialize = () => {
    step = getStep();

    if (!step) return;

    index = featured.length;
    positionTrack(false);
  };

  initialize();
  window.addEventListener("resize", initialize);
});