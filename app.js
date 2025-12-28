let trenutniFilter = "sve"; // default prikaz sve porudžbine

const filterBtns = document.querySelectorAll(".filterBtn");
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    trenutniFilter = btn.getAttribute("data-status");
    render();
  });
});


const dodajBtn = document.getElementById("dodajBtn");
const modal = document.getElementById("modal");
const zatvoriBtn = document.getElementById("zatvori");
const form = document.getElementById("orderForm");
const lista = document.getElementById("lista");
const slikaInput = document.getElementById("slika");

let porudzbine = JSON.parse(localStorage.getItem("porudzbine")) || [];

// Otvori modal
dodajBtn.addEventListener("click", () => {
  modal.style.display = "flex";
});

// Zatvori modal
zatvoriBtn.addEventListener("click", () => {
  modal.style.display = "none";
  form.reset();
});

// Formatiranje datuma dd.mm.yyyy
function formatirajDatum(d) {
  const date = new Date(d);
  const dan = String(date.getDate()).padStart(2, '0');
  const mesec = String(date.getMonth() + 1).padStart(2, '0');
  const godina = date.getFullYear();
  return `${dan}.${mesec}.${godina}`;
}

// Dodaj porudžbinu
form.addEventListener("submit", e => {
  e.preventDefault();

  const ime = document.getElementById("ime").value;
  const prezime = document.getElementById("prezime").value;
  const telefon = document.getElementById("telefon").value;
  const proizvod = document.getElementById("proizvod").value;
  const datum = document.getElementById("datum").value;
  const lokacija = document.getElementById("lokacija") ? document.getElementById("lokacija").value : "";

  const file = slikaInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      dodajPorudzbinu(ime, prezime, telefon, proizvod, datum, lokacija, reader.result);
    };
    reader.readAsDataURL(file);
  } else {
    dodajPorudzbinu(ime, prezime, telefon, proizvod, datum, lokacija, null);
  }

  modal.style.display = "none";
  form.reset();
});

function dodajPorudzbinu(ime, prezime, telefon, proizvod, datum, lokacija, slika) {
  porudzbine.push({
    ime, prezime, telefon, proizvod, datum, lokacija, slika,
    status: "novo" // default status
  });
  localStorage.setItem("porudzbine", JSON.stringify(porudzbine));
  render();
}

function render() {
  const danas = new Date();
  
  // Sortiraj po datumu
  const sortirane = porudzbine
    .slice() // napravi kopiju
    .sort((a, b) => {
      const diffA = Math.abs(new Date(a.datum) - danas);
      const diffB = Math.abs(new Date(b.datum) - danas);
      return diffA - diffB;
    });

  // Primeni filter
  const prikazi = sortirane.filter(p => trenutniFilter === "sve" || p.status === trenutniFilter);

  lista.innerHTML = "";

  prikazi.forEach((p, i) => {
    const li = document.createElement("li");
    li.className = p.status; // dodaj klasu po statusu

    li.innerHTML = `
      <strong>${p.ime} ${p.prezime}</strong><br>
      ${p.proizvod}<br>
      📅 ${formatirajDatum(p.datum)} | 📞 ${p.telefon}<br>
      📍 ${p.lokacija || "-"}<br>
      ${p.slika ? `<img src="${p.slika}">` : ""}
      <span class="tackice">⋮</span>
      <div class="meni">
        <button class="obrisiBtn">Obriši</button>
        <button class="promeniStatusBtn">Promeni status</button>
      </div>
    `;
    lista.appendChild(li);

    const tackice = li.querySelector(".tackice");
    const meni = li.querySelector(".meni");
    const obrisiBtn = li.querySelector(".obrisiBtn");
    const promeniStatusBtn = li.querySelector(".promeniStatusBtn");

    // Toggle menija
    tackice.addEventListener("click", (e) => {
      e.stopPropagation();
      meni.style.display = meni.style.display === "block" ? "none" : "block";
    });

    // Brisanje
    obrisiBtn.addEventListener("click", () => {
      // pronađi stvarni index u originalnom nizu porudzbine
      const originalIndex = porudzbine.indexOf(p);
      porudzbine.splice(originalIndex, 1);
      localStorage.setItem("porudzbine", JSON.stringify(porudzbine));
      render();
    });

    // Promeni status
    promeniStatusBtn.addEventListener("click", () => {
      if (p.status === "novo") p.status = "izrada";
      else if (p.status === "izrada") p.status = "spremno";
      else if (p.status === "spremno") p.status = "novo";
      localStorage.setItem("porudzbine", JSON.stringify(porudzbine));
      render();
    });

    // Klik van menija zatvara meni
    document.addEventListener("click", (e) => {
      if (!li.contains(e.target)) {
        meni.style.display = "none";
      }
    });
  });
}


render();
