const formularzPunktow = document.querySelector("#formularz-punktow");
const sumaPunktow = document.querySelector("#suma-punktow");
const punktyEgzaminu = document.querySelector("#punkty-egzaminu");
const punktyZaOceny = document.querySelector("#punkty-za-oceny");
const punktyZaOsiagniecia = document.querySelector("#punkty-za-osiagniecia");
const statusWyniku = document.querySelector("#status-wyniku");
const pasekPostepu = document.querySelector("#pasek-postepu-wyniku");
const wynikPolski = document.getElementById("wynik-polski");
const wynikMatematyki = document.getElementById("wynik-matematyki");
const wynikJezykaObcego = document.getElementById("wynik-jezyka-obcego");
const komunikatEgzaminu = document.querySelector("#komunikat-egzaminu");
const polaOcenZawodowych = document.querySelector("#pola-ocen-zawodowych");
const przyciskMotywu = document.querySelector("#przelacz-motyw");
const etykietaPrzedmiotuZawodowego = document.querySelector(
  "#etykieta-przedmiotu-zawodowego",
);

przyciskMotywu.addEventListener("click", () => {
  const trybCiemny = document.documentElement.dataset.motyw !== "ciemny";
  const metadaneKoloru = document.querySelector('meta[name="theme-color"]');

  if (trybCiemny) {
    document.documentElement.dataset.motyw = "ciemny";
  } else {
    delete document.documentElement.dataset.motyw;
  }

  przyciskMotywu.setAttribute("aria-pressed", String(trybCiemny));
  przyciskMotywu.setAttribute(
    "aria-label",
    trybCiemny ? "Włącz tryb jasny" : "Włącz tryb ciemny",
  );
  metadaneKoloru.content = trybCiemny ? "#171b24" : "#253773";
});

const wagiEgzaminu = [
  ["wynik-polski", 0.35],
  ["wynik-matematyki", 0.35],
  ["wynik-jezyka-obcego", 0.3],
];
const nazwyPolOcen = [
  "ocena-polski",
  "ocena-angielskiego",
  "ocena-matematyki",
  "ocena-przedmiotu-zawodowego",
];
const przedmiotyDlaZawodow = {
  "technik-elektryk": "Fizyka",
  "technik-elektronik": "Fizyka",
  "technik-mechatronik": "Fizyka",
  "technik-informatyk": "Informatyka",
  "technik-cyberbezpieczenstwa": "Informatyka",
  "technik-ekonomista": "Geografia",
  "technik-hotelarstwa": "Geografia",
  "technik-logistyk": "Geografia",
  elektryk: "Technika",
  kucharz: "Technika",
  "magazynier-logistyk": "Technika",
  sprzedawca: "Technika",
  wielozawodowa: "Technika",
};
const nazwyPolAktywnychPoWyborze = [
  "ocena-angielskiego",
  "ocena-matematyki",
  "ocena-przedmiotu-zawodowego",
];

function formatujPunkty(wartosc) {
  return new Intl.NumberFormat("pl-PL", {
    maximumFractionDigits: 1,
  }).format(wartosc);
}

function czyNieprawidlowaLiczba(pole, minimum, maksimum, tylkoCalkowite = false) {
  if (pole.validity.badInput) {
    return true;
  }

  if (pole.value === "") {
    return false;
  }

  const wartosc = pole.valueAsNumber;
  return (
    !Number.isFinite(wartosc) ||
    wartosc < minimum ||
    wartosc > maksimum ||
    (tylkoCalkowite && !Number.isInteger(wartosc))
  );
}

function obliczPunktyEgzaminu() {
  let suma = 0;

  for (const [nazwaPola, waga] of wagiEgzaminu) {
    const pole = formularzPunktow.elements.namedItem(nazwaPola);
    const wartosc = pole.valueAsNumber;
    const nieprawidlowa = czyNieprawidlowaLiczba(pole, 0, 100);

    pole.setAttribute("aria-invalid", String(nieprawidlowa));

    if (pole.value === "" || nieprawidlowa) {
      return null;
    }

    suma += wartosc * waga;
  }

  return suma;
}

function aktualizujKomunikatEgzaminu() {
  const wynikPonizejProgu = [
    wynikPolski,
    wynikMatematyki,
    wynikJezykaObcego,
  ].some(
    (pole) =>
      pole.value !== "" &&
      !czyNieprawidlowaLiczba(pole, 0, 100) &&
      pole.valueAsNumber < 30,
  );

  if (wynikPonizejProgu) {
    komunikatEgzaminu.textContent =
      "Wynik poniżej 30% z dowolnego przedmiotu nie jest dopuszczony dla procesu rekrutacyjnego.";
    komunikatEgzaminu.hidden = false;
  } else {
    komunikatEgzaminu.textContent = "";
    komunikatEgzaminu.hidden = true;
  }
}

function obliczPunktyZaOceny() {
  let suma = 0;

  for (const nazwaPola of nazwyPolOcen) {
    const wartosc = formularzPunktow.elements.namedItem(nazwaPola).value;

    if (wartosc === "") {
      return null;
    }

    suma += Number(wartosc);
  }

  return suma;
}

function aktualizujPolaOcenZawodowych() {
  const wybranyZawod = formularzPunktow.elements.namedItem("wybrany-zawod").value;
  const przedmiotZawodowy = przedmiotyDlaZawodow[wybranyZawod];

  polaOcenZawodowych.hidden = !przedmiotZawodowy;

  for (const nazwaPola of nazwyPolAktywnychPoWyborze) {
    formularzPunktow.elements.namedItem(nazwaPola).disabled = !przedmiotZawodowy;
  }

  etykietaPrzedmiotuZawodowego.textContent =
    przedmiotZawodowy || "Przedmiot punktowany dla zawodu";

  formularzPunktow
    .elements.namedItem("ocena-przedmiotu-zawodowego")
    .setAttribute(
      "aria-label",
      przedmiotZawodowy
        ? `Ocena z przedmiotu ${przedmiotZawodowy}`
        : "Ocena z przedmiotu punktowanego dla wybranego zawodu",
    );
}

function obliczPunktyZaOsiagniecia() {
  const poleKonkursow = formularzPunktow.elements.namedItem("punkty-konkursowe");
  const punktyKonkursowe = poleKonkursow.valueAsNumber;
  const nieprawidlowa = czyNieprawidlowaLiczba(poleKonkursow, 0, 18, true);

  poleKonkursow.setAttribute("aria-invalid", String(nieprawidlowa));

  if (poleKonkursow.value === "" || nieprawidlowa) {
    return null;
  }

  const punktyZaWyroznienie = formularzPunktow.elements.namedItem(
    "swiadectwo-z-wyroznieniem",
  ).checked
    ? 7
    : 0;
  const punktyZaWolontariat = formularzPunktow.elements.namedItem("wolontariat")
    .checked
    ? 3
    : 0;

  return Math.min(punktyZaWyroznienie + punktyZaWolontariat + punktyKonkursowe, 28);
}

function aktualizujWynik() {
  aktualizujKomunikatEgzaminu();

  const wynikEgzaminu = obliczPunktyEgzaminu();
  const wynikZaOceny = obliczPunktyZaOceny();
  const wynikZaOsiagniecia = obliczPunktyZaOsiagniecia();
  const formularzUzupelniony =
    wynikEgzaminu !== null && wynikZaOceny !== null && wynikZaOsiagniecia !== null;

  punktyEgzaminu.textContent =
    wynikEgzaminu === null ? "—" : `${formatujPunkty(wynikEgzaminu)} pkt`;
  punktyZaOceny.textContent =
    wynikZaOceny === null ? "—" : `${formatujPunkty(wynikZaOceny)} pkt`;
  punktyZaOsiagniecia.textContent =
    wynikZaOsiagniecia === null
      ? "—"
      : `${formatujPunkty(wynikZaOsiagniecia)} pkt`;

  if (!formularzUzupelniony) {
    sumaPunktow.textContent = "—";
    sumaPunktow.classList.add("brak-wyniku");

    const nieprawidloweDane = [
      ...wagiEgzaminu.map(([nazwaPola]) =>
        formularzPunktow.elements.namedItem(nazwaPola),
      ),
    ].some((pole) => czyNieprawidlowaLiczba(pole, 0, 100)) ||
      czyNieprawidlowaLiczba(
        formularzPunktow.elements.namedItem("punkty-konkursowe"),
        0,
        18,
        true,
      );

    const wybranoZawod =
      formularzPunktow.elements.namedItem("wybrany-zawod").value !== "";

    statusWyniku.classList.toggle("blad-danych", nieprawidloweDane);
    statusWyniku.textContent = nieprawidloweDane
      ? "Wprowadź poprawne dane. Egzaminy: 0–100%, konkursy: 0–18 pkt (liczby całkowite)."
      : wybranoZawod
        ? "Uzupełnij wyniki egzaminu i cztery oceny, aby zobaczyć sumę."
        : "Wybierz zawód lub oddział, aby zobaczyć punktowane przedmioty.";

    pasekPostepu.value = 0;
    return;
  }

  const sumaWszystkichPunktow = wynikEgzaminu + wynikZaOceny + wynikZaOsiagniecia;

  statusWyniku.classList.remove("blad-danych");
  sumaPunktow.classList.remove("brak-wyniku");
  sumaPunktow.textContent = formatujPunkty(sumaWszystkichPunktow);
  statusWyniku.textContent = "To suma punktów z podanych wyników.";
  pasekPostepu.value = sumaWszystkichPunktow;
}

function ograniczWartoscDoMaksimum(pole) {
  if (!(pole instanceof HTMLInputElement) || pole.type !== "number" || pole.max === "") {
    return;
  }

  const maksimum = Number(pole.max);

  if (Number.isFinite(maksimum) && pole.valueAsNumber > maksimum) {
    pole.value = pole.max;
  }
}

formularzPunktow.addEventListener("input", (zdarzenie) => {
  ograniczWartoscDoMaksimum(zdarzenie.target);
  aktualizujWynik();
});

formularzPunktow.addEventListener("change", (zdarzenie) => {
  if (zdarzenie.target.name === "wybrany-zawod") {
    formularzPunktow.elements.namedItem("ocena-przedmiotu-zawodowego").value = "";
    aktualizujPolaOcenZawodowych();
  }

  aktualizujWynik();
});

formularzPunktow.addEventListener("reset", () =>
  requestAnimationFrame(() => {
    aktualizujPolaOcenZawodowych();
    aktualizujWynik();
  }),
);

aktualizujPolaOcenZawodowych();
aktualizujWynik();
