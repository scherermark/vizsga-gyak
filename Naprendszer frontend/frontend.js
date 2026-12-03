// A backend szerver címe. Ha más porton fut, itt kell átírni.
const API = "http://localhost:3000/api";

function uzenet(szoveg, siker = false) {
    const elem = document.getElementById("uzenet");
    if (!elem) return;
    elem.textContent = szoveg;
    elem.className = "alert " + (siker ? "alert-success" : "alert-danger");
}

function adat(obj, ...nevek) {
    for (const nev of nevek) {
        if (obj[nev] !== undefined && obj[nev] !== null) return obj[nev];
    }
    return "";
}

async function bolygokBetoltese() {
    const lista = document.getElementById("bolygok");
    if (!lista) return;
    try {
        const valasz = await fetch(API + "/bolygok");
        if (!valasz.ok) throw new Error("A bolygók lekérése sikertelen.");
        const adatok = await valasz.json();
        lista.innerHTML = "";
        adatok.forEach(b => {
            const nev = adat(b, "neve", "nev");
            const tipus = adat(b, "tipus_neve", "tipus", "tipus_id");
            const id = adat(b, "bolygo_id", "id");
            const kep = adat(b, "url", "kep_url");
            const kartya = document.createElement("div");
            kartya.className = "col-12 col-md-6 col-xl-3";
            kartya.innerHTML = `
                <div class="card planet-card h-100">
                    <div class="card-header"><strong>${nev}</strong><span class="float-end">${tipus}</span></div>
                    <div class="card-body">
                        <p>Tömege: ${adat(b, "tomeg")}</p>
                        <p>Egyenlítői sugara: ${adat(b, "egyenlitori_sugar")}</p>
                        <p>Átlagtávolsága a Naptól: ${adat(b, "nap_tavolsag")} AU</p>
                        <p>Holdak száma: ${adat(b, "holdak_szama")}</p>
                        <p>Távolsága a Földtől: ${adat(b, "fold_tavolsag")} AU</p>
                        <p>Legfontosabbak róla: ${adat(b, "leiras")}</p>
                    </div>
                    <img class="card-img-bottom p-2" src="${kep}" alt="${nev}" onerror="this.style.display='none'">
                    <div class="card-footer text-center"><button class="btn btn-outline-secondary w-100" onclick="utazasiIdo(${Number(adat(b, "fold_tavolsag"))})">Az odautazáshoz szükséges idő</button><small class="d-block mt-2">ID: ${id}</small></div>
                </div>`;
            lista.appendChild(kartya);
        });
        if (adatok.length === 0) lista.innerHTML = '<p class="text-center">Nincs megjeleníthető égitest.</p>';
    } catch (hiba) {
        lista.innerHTML = '<p class="text-center text-danger">Nem sikerült betölteni a bolygókat. Ellenőrizd, hogy fut-e a backend szerver!</p>';
    }
}

function utazasiIdo(tavolsag) {
    // A fény a Földtől 1 AU távolságot körülbelül 8,3 perc alatt tesz meg.
    const nap = tavolsag * 8.3 / 1440;
    let szoveg;
    if (nap < 1) szoveg = "Kevesebb mint 1 nap";
    else szoveg = "Körülbelül " + nap.toFixed(2).replace(".", ",") + " nap";
    alert("Fénysebességgel az utazás ideje: " + szoveg);
}

async function tipusokBetoltese() {
    const select = document.getElementById("tipus_id");
    if (!select) return;
    try {
        const valasz = await fetch(API + "/tipus");
        if (!valasz.ok) throw new Error();
        const tipusok = await valasz.json();
        select.innerHTML = '<option value="">Válasszon típust</option>';
        tipusok.forEach(t => {
            const option = document.createElement("option");
            option.value = adat(t, "tipus_id", "id");
            option.textContent = adat(t, "tipus_neve", "neve", "tipus");
            select.appendChild(option);
        });
    } catch {
        select.innerHTML = '<option value="">Nem sikerült betölteni a típusokat</option>';
        uzenet("A típusok lekérése nem sikerült. Ellenőrizd a backend szervert!");
    }
}

const hozzaadasForm = document.getElementById("hozzaadasForm");
if (hozzaadasForm) {
    tipusokBetoltese();
    hozzaadasForm.addEventListener("submit", async e => {
        e.preventDefault();
        const adatok = {
            neve: document.getElementById("neve").value.trim(),
            tipus_id: Number(document.getElementById("tipus_id").value),
            tomeg: Number(document.getElementById("tomeg").value),
            egyenlitori_sugar: Number(document.getElementById("egyenlitori_sugar").value),
            holdak_szama: Number(document.getElementById("holdak_szama").value),
            nap_tavolsag: Number(document.getElementById("nap_tavolsag").value),
            fold_tavolsag: Number(document.getElementById("fold_tavolsag").value),
            leiras: document.getElementById("leiras").value.trim(),
            url: document.getElementById("url").value.trim()
        };
        try {
            const valasz = await fetch(API + "/ujbolygo", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(adatok) });
            const eredmeny = await valasz.json().catch(() => ({}));
            if (!valasz.ok) throw new Error(eredmeny.error || eredmeny.message || "Nem sikerült a bolygó rögzítése.");
            alert("Sikeres bolygó rögzítés!");
            window.location.href = "bolygok.html";
        } catch (hiba) {
            uzenet(hiba.message || "Hiba történt a küldés közben.");
        }
    });
}

const torlesForm = document.getElementById("torlesForm");
if (torlesForm) {
    torlesForm.addEventListener("submit", async e => {
        e.preventDefault();
        const id = Number(document.getElementById("id").value);
        if (!confirm("Biztosan törlöd a megadott ID-jű égitestet?")) return;
        try {
            const valasz = await fetch(API + "/torles", { method: "DELETE", headers: {"Content-Type":"application/json"}, body: JSON.stringify({id: id, bolygo_id: id}) });
            const eredmeny = await valasz.json().catch(() => ({}));
            if (!valasz.ok) throw new Error(eredmeny.message || eredmeny.error || "A törlés nem sikerült. Lehet, hogy nincs ilyen ID.");
            alert("Sikeres törlés!");
            window.location.href = "bolygok.html";
        } catch (hiba) {
            uzenet(hiba.message || "Hiba történt a törlés közben.");
        }
    });
}

if (document.getElementById("bolygok")) bolygokBetoltese();
