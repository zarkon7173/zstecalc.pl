const formularzPunktow = document.querySelector("#formularz-punktow");
const sumaPunktow = document.querySelector("#suma-punktow");
const punktyEgzaminu = document.querySelector("#punkty-egzaminu");
const punktyZaOceny = document.querySelector("#punkty-za-oceny");
const punktyZaOsiagniecia = document.querySelector("#punkty-za-osiagniecia");
const statusWyniku = document.querySelector("#status-wyniku");
const pasekPostepu = document.querySelector("#pasek-postepu-wyniku");
const komunikatEgzaminu = document.querySelector("#komunikat-egzaminu");
const polaOcenZawodowych = document.querySelector("#pola-ocen-zawodowych");
const etykietaPrzedmiotuZawodowego = document.querySelector(
  "#etykieta-przedmiotu-zawodowego",
);
const przyciskMotywu = document.querySelector("#przelacz-motyw");

const wynikPolski = document.querySelector("#wynik-polski");
const wynikMatematyki = document.querySelector("#wynik-matematyki");
const wynikJezykaObcego = document.querySelector("#wynik-jezyka-obcego");
const polaEgzaminu = [
  { pole: wynikPolski, waga: 0.35 },
  { pole: wynikMatematyki, waga: 0.35 },
  { pole: wynikJezykaObcego, waga: 0.3 },
];

const nazwyPolOcen = [
  "ocena-polski",
  "ocena-angielskiego",
  "ocena-matematyki",
  "ocena-przedmiotu-zawodowego",
];
const nazwyPolOcenZawodowych = [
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

function przelaczMotyw() {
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
}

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
  const pozaZakresem = wartosc < minimum || wartosc > maksimum;
  const nieCalkowita = tylkoCalkowite && !Number.isInteger(wartosc);

  return !Number.isFinite(wartosc) || pozaZakresem || nieCalkowita;
}

function obliczPunktyEgzaminu() {
  let suma = 0;

  for (const { pole, waga } of polaEgzaminu) {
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
  const wynikPonizejProgu = polaEgzaminu.some(
    ({ pole }) =>
      pole.value !== "" &&
      !czyNieprawidlowaLiczba(pole, 0, 100) &&
      pole.valueAsNumber < 30,
  );

  if (wynikPonizejProgu) {
    komunikatEgzaminu.textContent =
      "Wynik poniżej 30% z dowolnego przedmiotu nie jest dopuszczony dla procesu rekrutacyjnego.";
    komunikatEgzaminu.hidden = false;
    return;
  }

  komunikatEgzaminu.textContent = "";
  komunikatEgzaminu.hidden = true;
}

function obliczPunktyZaOceny() {
  let suma = 0;

  for (const nazwaPola of nazwyPolOcen) {
    const poleOceny = formularzPunktow.elements.namedItem(nazwaPola);

    if (poleOceny.value === "") {
      return null;
    }

    suma += Number(poleOceny.value);
  }

  return suma;
}

function aktualizujPolaOcenZawodowych() {
  const wybranyZawod = formularzPunktow.elements.namedItem("wybrany-zawod").value;
  const przedmiotZawodowy = przedmiotyDlaZawodow[wybranyZawod];
  const polaSaAktywne = Boolean(przedmiotZawodowy);

  polaOcenZawodowych.hidden = !polaSaAktywne;

  for (const nazwaPola of nazwyPolOcenZawodowych) {
    formularzPunktow.elements.namedItem(nazwaPola).disabled = !polaSaAktywne;
  }

  etykietaPrzedmiotuZawodowego.textContent =
    przedmiotZawodowy || "Przedmiot punktowany dla zawodu";

  const poleOcenyZawodowej = formularzPunktow.elements.namedItem(
    "ocena-przedmiotu-zawodowego",
  );
  poleOcenyZawodowej.setAttribute(
    "aria-label",
    przedmiotZawodowy
      ? `Ocena z przedmiotu ${przedmiotZawodowy}`
      : "Ocena z przedmiotu punktowanego dla wybranego zawodu",
  );
}

function obliczPunktyZaOsiagniecia() {
  const poleKonkursow = formularzPunktow.elements.namedItem("punkty-konkursowe");
  const nieprawidlowaLiczbaKonkursow = czyNieprawidlowaLiczba(
    poleKonkursow,
    0,
    18,
    true,
  );

  poleKonkursow.setAttribute(
    "aria-invalid",
    String(nieprawidlowaLiczbaKonkursow),
  );

  if (poleKonkursow.value === "" || nieprawidlowaLiczbaKonkursow) {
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
  const sumaPunktowZaOsiagniecia =
    punktyZaWyroznienie + punktyZaWolontariat + poleKonkursow.valueAsNumber;

  return Math.min(sumaPunktowZaOsiagniecia, 28);
}

function aktualizujWynik() {
  aktualizujKomunikatEgzaminu();

  const wynikEgzaminu = obliczPunktyEgzaminu();
  const wynikZaOceny = obliczPunktyZaOceny();
  const wynikZaOsiagniecia = obliczPunktyZaOsiagniecia();
  const wszystkieDaneSaUzupelnione =
    wynikEgzaminu !== null &&
    wynikZaOceny !== null &&
    wynikZaOsiagniecia !== null;

  punktyEgzaminu.textContent =
    wynikEgzaminu === null ? "—" : `${formatujPunkty(wynikEgzaminu)} pkt`;
  punktyZaOceny.textContent =
    wynikZaOceny === null ? "—" : `${formatujPunkty(wynikZaOceny)} pkt`;
  punktyZaOsiagniecia.textContent =
    wynikZaOsiagniecia === null
      ? "—"
      : `${formatujPunkty(wynikZaOsiagniecia)} pkt`;

  if (!wszystkieDaneSaUzupelnione) {
    pokazBrakWyniku();
    return;
  }

  pokazWynik(
    wynikEgzaminu + wynikZaOceny + wynikZaOsiagniecia,
  );
}

function pokazBrakWyniku() {
  sumaPunktow.textContent = "—";
  sumaPunktow.classList.add("brak-wyniku");

  const bledneWynikiEgzaminu = polaEgzaminu.some(({ pole }) =>
    czyNieprawidlowaLiczba(pole, 0, 100),
  );
  const poleKonkursow = formularzPunktow.elements.namedItem("punkty-konkursowe");
  const blednePunktyKonkursowe = czyNieprawidlowaLiczba(
    poleKonkursow,
    0,
    18,
    true,
  );
  const saNieprawidloweDane = bledneWynikiEgzaminu || blednePunktyKonkursowe;
  const wybranoZawod =
    formularzPunktow.elements.namedItem("wybrany-zawod").value !== "";

  statusWyniku.classList.toggle("blad-danych", saNieprawidloweDane);

  if (saNieprawidloweDane) {
    statusWyniku.textContent =
      "Wprowadź poprawne dane. Egzaminy: 0–100%, konkursy: 0–18 pkt (liczby całkowite).";
  } else if (wybranoZawod) {
    statusWyniku.textContent =
      "Uzupełnij wyniki egzaminu i cztery oceny, aby zobaczyć sumę.";
  } else {
    statusWyniku.textContent =
      "Wybierz zawód lub oddział, aby zobaczyć punktowane przedmioty.";
  }

  pasekPostepu.value = 0;
}

function pokazWynik(sumaWszystkichPunktow) {
  statusWyniku.classList.remove("blad-danych");
  sumaPunktow.classList.remove("brak-wyniku");
  sumaPunktow.textContent = formatujPunkty(sumaWszystkichPunktow);
  statusWyniku.textContent = "To suma punktów z podanych wyników.";
  pasekPostepu.value = sumaWszystkichPunktow;
}

function ograniczWartoscDoMaksimum(pole) {
  if (!(pole instanceof HTMLInputElement) || pole.type !== "number" || !pole.max) {
    return;
  }

  const maksimum = Number(pole.max);

  if (Number.isFinite(maksimum) && pole.valueAsNumber > maksimum) {
    pole.value = pole.max;
  }
}

function obsluzWprowadzanieDanych(zdarzenie) {
  ograniczWartoscDoMaksimum(zdarzenie.target);
  aktualizujWynik();
}

function obsluzZmianeDanych(zdarzenie) {
  if (zdarzenie.target.name === "wybrany-zawod") {
    formularzPunktow.elements.namedItem("ocena-przedmiotu-zawodowego").value = "";
    aktualizujPolaOcenZawodowych();
  }

  aktualizujWynik();
}

function obsluzResetFormularza() {
  requestAnimationFrame(() => {
    aktualizujPolaOcenZawodowych();
    aktualizujWynik();
  });
}

przyciskMotywu.addEventListener("click", przelaczMotyw);
formularzPunktow.addEventListener("input", obsluzWprowadzanieDanych);
formularzPunktow.addEventListener("change", obsluzZmianeDanych);
formularzPunktow.addEventListener("reset", obsluzResetFormularza);

aktualizujPolaOcenZawodowych();
aktualizujWynik();
