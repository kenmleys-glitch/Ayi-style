let estok = JSON.parse(localStorage.getItem('bp_estok')) || [];
let lavant = JSON.parse(localStorage.getItem('bp_lavant')) || [];
let depans = JSON.parse(localStorage.getItem('bp_depans')) || [];
let reglaj = JSON.parse(localStorage.getItem('bp_reglaj')) || {
    nonBoutik: "👗 Boutik Fashion Pro",
    pin: "1234",
    dark: false
};
let panye = [];
let denyeResiTeks = "";

function inisyalizeAplikasyon() {
    const tit = document.getElementById('titBoutik');
    const inpNon = document.getElementById('inputNonBoutik');
    if (tit) tit.innerText = reglaj.nonBoutik;
    if (inpNon) inpNon.value = reglaj.nonBoutik;
    if (reglaj.dark) document.body.classList.add('dark');
    rafrechiTout();
}

function verifyePin() {
    const val = document.getElementById('pinInput').value;
    if (val === reglaj.pin) {
        document.getElementById('pinScreen').style.display = 'none';
    } else {
        document.getElementById('pinError').innerText = "Kòd PIN nan pa bon!";
    }
}

function toggleDarkMode() {
    document.body.classList.toggle('dark');
    reglaj.dark = document.body.classList.contains('dark');
    localStorage.setItem('bp_reglaj', JSON.stringify(reglaj));
}

function soveReglaj() {
    const inpNon = document.getElementById('inputNonBoutik');
    const inpPin = document.getElementById('inputNouvoPin');
    if (inpNon && inpNon.value.trim()) reglaj.nonBoutik = inpNon.value.trim();
    if (inpPin && inpPin.value.trim().length >= 4) reglaj.pin = inpPin.value.trim();
    localStorage.setItem('bp_reglaj', JSON.stringify(reglaj));
    const tit = document.getElementById('titBoutik');
    if (tit) tit.innerText = reglaj.nonBoutik;
    alert("Reglaj yo anrejistre!");
}

function soveTout() {
    localStorage.setItem('bp_estok', JSON.stringify(estok));
    localStorage.setItem('bp_lavant', JSON.stringify(lavant));
    localStorage.setItem('bp_depans', JSON.stringify(depans));
    rafrechiTout();
}

function showTab(tabId, btn) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.remove('active'));
    const sek = document.getElementById(tabId);
    if (sek) sek.classList.add('active');
    if (btn) btn.classList.add('active');
    rafrechiTout();
}
function ajoutePwodwi() {
    const non = document.getElementById('nonPwodwi').value.trim();
    const kat = document.getElementById('kategoriPwodwi').value;
    const tay = document.getElementById('tayPwodwi').value.trim() || 'Inik';
    const koule = document.getElementById('koulePwodwi').value.trim() || '-';
    const pAchte = parseFloat(document.getElementById('priAchte').value) || 0;
    const pVann = parseFloat(document.getElementById('priVann').value);
    const qte = parseInt(document.getElementById('kantiteEstok').value);

    if (!non || isNaN(pVann) || isNaN(qte)) {
        alert("Ranpli non atik la, pri vann li ak kantite a.");
        return;
    }

    estok.push({ id: Date.now(), non, kat, tay, koule, pAchte, pVann, qte });
    ['nonPwodwi', 'tayPwodwi', 'koulePwodwi', 'priAchte', 'priVann', 'kantiteEstok'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    soveTout();
    alert("Atik la ajoute nan estòk la!");
}

function ajouteKantiteEstok(id) {
    const p = estok.find(x => x.id === id);
    if (!p) return;
    const q = parseInt(prompt(`Konbyen moso "${p.non}" ou vle ajoute?`, "1"));
    if (!isNaN(q) && q > 0) {
        p.qte += q;
        soveTout();
    }
}

function efasePwodwi(id) {
    if (confirm("Efase atik sa a nan estòk la?")) {
        estok = estok.filter(p => p.id !== id);
        soveTout();
    }
}

function rafrechiEstok() {
    const searchEl = document.getElementById('searchEstok');
    const filtre = searchEl ? searchEl.value.toLowerCase() : '';
    const listes = estok.filter(p => p.non.toLowerCase().includes(filtre) || p.koule.toLowerCase().includes(filtre));
    const totEl = document.getElementById('totalAtikEstok');
    if (totEl) totEl.innerText = estok.length;
    const lisEl = document.getElementById('lisEstok');
    if (!lisEl) return;

    lisEl.innerHTML = listes.map(p => `
        <tr>
            <td><strong>${p.non}</strong> (${p.tay} - ${p.koule})<br><small style="opacity:0.7;">${p.kat} | Achte: ${p.pAchte}G</small></td>
            <td><strong>${p.pVann} G</strong></td>
            <td>${p.qte <= 2 ? `<span class="badge-low">${p.qte} (Ba!)</span>` : p.qte}</td>
            <td>
                <button class="btn-sm bg-info" onclick="ajouteKantiteEstok(${p.id})">+</button>
                <button class="btn-sm bg-danger" onclick="efasePwodwi(${p.id})">X</button>
            </td>
        </tr>
    `).join('');
}

function filtreSelectVann() {
    const searchEl = document.getElementById('searchVann');
    const select = document.getElementById('selectPwodwi');
    if (!select) return;
    const filtre = searchEl ? searchEl.value.toLowerCase() : '';
    const disponib = estok.filter(p => p.qte > 0 && (p.non.toLowerCase().includes(filtre) || p.koule.toLowerCase().includes(filtre)));
    select.innerHTML = disponib.length ? disponib.map(p => 
        `<option value="${p.id}">${p.non} [${p.tay}/${p.koule}] - ${p.pVann} HTG (Rès: ${p.qte})</option>`
    ).join('') : `<option value="">Okenn atik disponib</option>`;
}

function ajouteNanPanye() {
    const select = document.getElementById('selectPwodwi');
    const qteEl = document.getElementById('kantiteVann');
    if (!select || !qteEl) return;

    const id = parseInt(select.value);
    const qte = parseInt(qteEl.value);
    const pwodwi = estok.find(p => p.id === id);

    if (!pwodwi || isNaN(qte) || qte <= 0) return;

    const dejaNanPanye = panye.find(item => item.id === id);
    const qteTotal = (dejaNanPanye ? dejaNanPanye.qte : 0) + qte;

    if (qteTotal > pwodwi.qte) {
        alert(`Ou gen sèlman ${pwodwi.qte} disponib nan estòk la!`);
        return;
    }

    if (dejaNanPanye) {
        dejaNanPanye.qte += qte;
    } else {
        panye.push({
            id: pwodwi.id,
            non: `${pwodwi.non} (${pwodwi.tay}/${pwodwi.koule})`,
            pVann: pwodwi.pVann,
            pAchte: pwodwi.pAchte,
            qte: qte
        });
    }
    qteEl.value = 1;
    rafrechiPanye();
}

function retireNanPanye(index) {
    panye.splice(index, 1);
    rafrechiPanye();
}

function rafrechiPanye() {
    const nbEl = document.getElementById('nbPanye');
    const lisEl = document.getElementById('lisPanye');
    if (nbEl) nbEl.innerText = panye.length;
    if (lisEl) {
        lisEl.innerHTML = panye.map((item, idx) => `
            <tr>
                <td>${item.non}</td>
                <td>${item.qte}</td>
                <td>${item.pVann * item.qte} G</td>
                <td><button class="btn-sm bg-danger" onclick="retireNanPanye(${idx})">X</button></td>
            </tr>
        `).join('');
    }
    kalkileTotalPanye();
}

function kalkileTotalPanye() {
    const souTotal = panye.reduce((acc, item) => acc + (item.pVann * item.qte), 0);
    const rabeEl = document.getElementById('rabeVann');
    const rabe = rabeEl ? (parseFloat(rabeEl.value) || 0) : 0;
    const total = Math.max(0, souTotal - rabe);
    const totEl = document.getElementById('totalPanye');
    if (totEl) totEl.innerText = total;
    return { souTotal, rabe, total };
}
    function valideLavant() {
    if (panye.length === 0) {
        alert("Panye a vid! Mete omwen yon atik anvan.");
        return;
    }
    const tip = document.getElementById('tipPeman').value;
    const kliyanEl = document.getElementById('nonKliyan');
    const kliyan = (kliyanEl ? kliyanEl.value.trim() : '') || (tip === 'Kredi' ? '' : 'Kliyan Kach');

    if (tip === 'Kredi' && !kliyan) {
        alert("Tanpri ekri non kliyan ki pran kredi a!");
        return;
    }

    const { souTotal, rabe, total } = kalkileTotalPanye();
    let priAchteTotal = 0;

    panye.forEach(item => {
        const p = estok.find(x => x.id === item.id);
        if (p) p.qte -= item.qte;
        priAchteTotal += (item.pAchte * item.qte);
    });

    const benefis = total - priAchteTotal;
    const datKounya = new Date().toLocaleDateString('fr-FR');

    lavant.unshift({
        id: Date.now(),
        dat: datKounya,
        kliyan,
        atik: [...panye],
        total,
        montanPeye: tip === 'Kach' ? total : 0,
        benefis,
        tip
    });

    let lisAtikResi = panye.map(i => `- ${i.non} x${i.qte} : ${i.pVann * i.qte} HTG`).join('\n');
    denyeResiTeks = `*${reglaj.nonBoutik}*\nDat: ${datKounya}\nKliyan: ${kliyan}\n------------------\n${lisAtikResi}\n------------------\nRabè: ${rabe} HTG\n*TOTAL: ${total} HTG*\nEstati: ${tip === 'Kach' ? 'PEYE KACH' : 'KREDI'}\nMèsi pou konfyans ou!`;

    const resiEl = document.getElementById('teksResi');
    const bwatEl = document.getElementById('bwatResi');
    if (resiEl) resiEl.innerText = denyeResiTeks;
    if (bwatEl) bwatEl.style.display = 'block';

    panye = [];
    if (document.getElementById('rabeVann')) document.getElementById('rabeVann').value = 0;
    if (kliyanEl) kliyanEl.value = '';
    rafrechiPanye();
    soveTout();
    alert("Lavant lan anrejistre avèk siksè!");
}

function voyeWhatsApp() {
    const url = `https://wa.me{encodeURIComponent(denyeResiTeks)}`;
    window.open(url, '_blank');
}

function peyeAvansKredi(idLavant) {
    const v = lavant.find(l => l.id === idLavant);
    if (!v) return;
    const resDet = v.total - v.montanPeye;
    const montan = parseFloat(prompt(`${v.kliyan} dwe ${resDet} HTG.\nKonbyen li peye jodia?`, resDet));

    if (!isNaN(montan) && montan > 0) {
        v.montanPeye += montan;
        if (v.montanPeye >= v.total) {
            v.montanPeye = v.total;
            v.tip = 'Kach';
            alert("Dèt la fin peye nèt!");
        } else {
            alert(`Vèsman ${montan} HTG anrejistre. Rès dèt: ${v.total - v.montanPeye} HTG.`);
        }
        soveTout();
    }
}

function ajouteDepans() {
    const deskEl = document.getElementById('deskripsyonDepans');
    const montanEl = document.getElementById('montanDepans');
    if (!deskEl || !montanEl) return;

    const desk = deskEl.value.trim();
    const montan = parseFloat(montanEl.value);
    if (!desk || isNaN(montan) || montan <= 0) {
        alert("Mete deskripsyon ak montan depans lan.");
        return;
    }
    depans.unshift({ id: Date.now(), dat: new Date().toLocaleDateString('fr-FR'), desk, montan });
    deskEl.value = '';
    montanEl.value = '';
    soveTout();
}

function efaseDepans(id) {
    if (confirm("Efase depans sa a?")) {
        depans = depans.filter(d => d.id !== id);
        soveTout();
    }
}

function rafrechiTout() {
    filtreSelectVann();
    rafrechiEstok();

    let totalKach = 0, totalKredi = 0, totalBenefisBrit = 0;
    let krediHtml = [], lavantHtml = [];

    lavant.forEach(l => {
        totalKach += l.montanPeye;
        const res = l.total - l.montanPeye;
        if (res > 0) {
            totalKredi += res;
            krediHtml.push(`
                <tr>
                    <td><strong>${l.kliyan}</strong><br><small>${l.dat} (Total: ${l.total}G)</small></td>
                    <td style="color:var(--danger); font-weight:bold;">${res} G</td>
                    <td><button class="btn-sm bg-info" onclick="peyeAvansKredi(${l.id})">Peye</button></td>
                </tr>
            `);
        }
        totalBenefisBrit += l.benefis;

        lavantHtml.push(`
            <tr>
                <td><strong>${l.kliyan}</strong><br><small>${l.dat}</small></td>
                <td>${l.total} G</td>
                <td style="color:var(--success);">+${l.benefis} G</td>
                <td>${res > 0 ? `<span style="color:var(--danger)">Dwe ${res}G</span>` : '✅ Peye'}</td>
            </tr>
        `);
    });

    let totalDepans = depans.reduce((acc, d) => acc + d.montan, 0);
    let benefisNet = totalBenefisBrit - totalDepans;

    if (document.getElementById('lisKredi')) document.getElementById('lisKredi').innerHTML = krediHtml.length ? krediHtml.join('') : '<tr><td colspan="3">Okenn kredi dehò.</td></tr>';
    if (document.getElementById('lisLavant')) document.getElementById('lisLavant').innerHTML = lavantHtml.join('');
    if (document.getElementById('lisDepans')) {
        document.getElementById('lisDepans').innerHTML = depans.map(d => `
            <tr>
                <td><small>${d.dat}</small></td>
                <td>${d.desk}</td>
                <td>${d.montan} G</td>
                <td><button class="btn-sm bg-danger" onclick="efaseDepans(${d.id})">X</button></td>
            </tr>
        `).join('');
    }

    if (document.getElementById('statKach')) document.getElementById('statKach').innerText = totalKach + ' HTG';
    if (document.getElementById('statKredi')) document.getElementById('statKredi').innerText = totalKredi + ' HTG';
    if (document.getElementById('statDepans')) document.getElementById('statDepans').innerText = totalDepans + ' HTG';
    if (document.getElementById('statBenefis')) document.getElementById('statBenefis').innerText = benefisNet + ' HTG';
}

function ekspoteDone() {
    const data = JSON.stringify({ estok, lavant, depans, reglaj });
    const bwat = document.getElementById('bwatBackup');
    if (bwat) bwat.value = data;
    alert("Kòd sovgad la pare! Kopye tout tèks ki nan ti bwat la.");
}

function enpoteDone() {
    try {
        const raw = document.getElementById('bwatBackup').value.trim();
        const parsed = JSON.parse(raw);
        if (parsed.estok && parsed.lavant) {
            estok = parsed.estok;
            lavant = parsed.lavant;
            depans = parsed.depans || [];
            if (parsed.reglaj) reglaj = parsed.reglaj;
            localStorage.setItem('bp_reglaj', JSON.stringify(reglaj));
            soveTout();
            alert("Tout done w yo restore avèk siksè!");
        }
    } catch (e) {
        alert("Kòd sovgad la pa valid!");
    }
}
document.addEventListener('DOMContentLoaded', inisyalizeAplikasyon);
            
