# 🪟 Fönsterputskalkyl

Professionell priskalkylator för fönsterputsning – med moms, RUT-avdrag och spröjstillägg.  
Byggd som en enkel statisk webbsida, klar att köra direkt på **GitHub Pages**.

---

## 🚀 Kom igång på GitHub Pages

### Steg 1 – Skapa ett GitHub-repo

1. Logga in på [github.com](https://github.com)
2. Klicka **New repository**
3. Namnge det t.ex. `fonsterputs-kalkyl`
4. Välj **Public**
5. Klicka **Create repository**

### Steg 2 – Ladda upp filerna

Ladda upp dessa tre filer till repot:
- `index.html`
- `style.css`
- `script.js`

Du kan göra det direkt i GitHub-gränssnittet via **"Add file → Upload files"**, eller via Git:

```bash
git clone https://github.com/DITT-ANVÄNDARNAMN/fonsterputs-kalkyl.git
cd fonsterputs-kalkyl
# Kopiera in dina filer här
git add .
git commit -m "Första version av fönsterputskalkylatorn"
git push origin main
```

### Steg 3 – Aktivera GitHub Pages

1. Gå till **Settings** i ditt repo
2. Klicka på **Pages** i vänstermenyn
3. Under **Source**, välj **Deploy from a branch**
4. Välj grenen `main` och mappen `/ (root)`
5. Klicka **Save**

Efter några sekunder är din kalkylator live på:
```
https://DITT-ANVÄNDARNAMN.github.io/fonsterputs-kalkyl/
```

---

## 🧮 Funktioner

| Funktion | Beskrivning |
|---|---|
| **Antal fönster** | Slider (1–100) + direkt inmatning (upp till 200) |
| **Putstyp** | Växla mellan *Utsida* och *Ut- och insida* |
| **Pris per ruta** | Slider med rekommenderat spann per putstyp |
| **Startavgift / resa** | Ingår ej i RUT-underlaget |
| **Material** | Ingår ej i RUT-underlaget |
| **Storstadstillägg** | Inget / +10% (Göteborg) / +20% (City) |
| **Spröjstillägg** | Antal spröjsade fönster + kr per ruta extra |
| **Momsredovisning** | Visar ex. moms, moms (25%) och inkl. moms |
| **RUT-avdrag** | 50% av arbetskostnad inkl. moms |

---

## 💡 Prislogik

```
Arbetskostnad (inkl. moms)
  = antal_rutor × pris_per_ruta × storstadsmultiplikator
  + antal_spröjsade × spröjstillägg

Total inkl. moms
  = Arbete + Startavgift + Material

Moms (25%)
  = Total inkl. moms - (Total inkl. moms / 1.25)

RUT-avdrag
  = Arbete × 50%
  (Startavgift och material ingår EJ)

Kunden betalar
  = Total inkl. moms - RUT-avdrag
```

### Rekommenderade priser (Göteborgsområdet, 2025)

| Typ | Pris per ruta (inkl. moms) | Före RUT | Efter RUT |
|---|---|---|---|
| Utsida | 50–80 kr | 50–80 kr | 25–40 kr |
| Ut- och insida | 80–130 kr | 80–130 kr | 40–65 kr |
| Spröjstillägg | 10–30 kr extra | — | — |

---

## 📋 Viktigt om RUT

- **Vem kan nyttja RUT?** Privatpersoner som betalar skatt i Sverige, 18 år eller äldre.
- **Maxbelopp:** 75 000 kr per person och år (2025).
- **Ingår i RUT-underlaget:** Arbetskostnad inkl. moms.
- **Ingår EJ:** Startavgift, resa, material.
- **Ansökan:** Företaget ansöker om avdraget direkt hos Skatteverket – kunden betalar bara resterande belopp.
- Kunden kan kontrollera sitt kvarvarande utrymme på [Skatteverkets hemsida](https://www.skatteverket.se).

---

## 🗂️ Filstruktur

```
fonsterputs-kalkyl/
├── index.html   # Huvud-HTML med struktur och innehåll
├── style.css    # All styling (Scandinavisk, responsiv design)
├── script.js    # Prislogik, beräkningar och event handlers
└── README.md    # Den här filen
```

---

## 📱 Responsiv design

Kalkylatorn fungerar på både desktop och mobil.  
På mobil staplas kolumnerna vertikalt.

---

*Priser och regler baserade på Skatteverkets riktlinjer 2025. Kontrollera alltid aktuella regler på [skatteverket.se](https://www.skatteverket.se).*
