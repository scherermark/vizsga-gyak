
const API = "http://localhost:3000/api";


if (document.getElementById("bolygok")) {
    fetch(API + "/bolygok")
        .then(valasz => valasz.json())
        .then(adatok => {
            let lista = document.getElementById("bolygok");

            adatok.forEach(bolygo => {
                lista.innerHTML += `
                    <div class="kartya">
                        <h2>${bolygo.neve}</h2>
                        <p>Típus: ${bolygo.tipus_neve}</p>
                        <p>Tömeg: ${bolygo.tomeg}</p>
                        <p>Sugár: ${bolygo.egyenlitori_sugar}</p>
                        <p>Holdak: ${bolygo.holdak_szama}</p>
                        <p>Távolság a Naptól: ${bolygo.nap_tavolsag}</p>
                        <p>Távolság a Földtől: ${bolygo.fold_tavolsag}</p>
                        <p>${bolygo.leiras}</p>
                    </div>
                `;
            });
        })
        .catch(() => {
            document.getElementById("uzenet").textContent =
                "Nem sikerült betölteni a bolygókat!";
        });
}


if (document.getElementById("tipus_id")) {
    fetch(API + "/tipus")
        .then(valasz => valasz.json())
        .then(adatok => {
            let lista = document.getElementById("tipus_id");

            adatok.forEach(tipus => {
                lista.innerHTML += `
                    <option value="${tipus.tipus_id}">
                        ${tipus.tipus_neve}
                    </option>
                `;
            });
        });
}


if (document.getElementById("hozzaadasForm")) {
    document.getElementById("hozzaadasForm").addEventListener("submit", function(e) {
        e.preventDefault();

        let bolygo = {
            neve: document.getElementById("neve").value,
            tipus_id: document.getElementById("tipus_id").value,
            tomeg: document.getElementById("tomeg").value,
            egyenlitori_sugar: document.getElementById("egyenlitori_sugar").value,
            holdak_szama: document.getElementById("holdak_szama").value,
            nap_tavolsag: document.getElementById("nap_tavolsag").value,
            fold_tavolsag: document.getElementById("fold_tavolsag").value,
            leiras: document.getElementById("leiras").value
        };

        fetch(API + "/ujbolygo", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(bolygo)
        })
        .then(() => {
            alert("Sikeres hozzáadás!");
            location.href = "bolygok.html";
        })
        .catch(() => {
            document.getElementById("uzenet").textContent =
                "Hiba történt a hozzáadáskor!";
        });
    });
}

if (document.getElementById("torlesForm")) {
    document.getElementById("torlesForm").addEventListener("submit", function(e) {
        e.preventDefault();

        let id = document.getElementById("id").value;

        fetch(API + "/torles", {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id: id })
        })
        .then(() => {
            alert("Sikeres törlés!");
            location.href = "bolygok.html";
        })
        .catch(() => {
            document.getElementById("uzenet").textContent =
                "Nem sikerült törölni!";
        });
    });
}
