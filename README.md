# 🎯 Darts Count

**Mobilná aplikácia na počítanie skóre pri hraní šípok.**

Darts Count je mobilná aplikácia vytvorená na jednoduché zaznamenávanie skóre, správu hráčov a sledovanie priebehu šípkarských zápasov.

Aplikácia ponúka viacero spôsobov zadávania skóre, automatické striedanie hráčov, nastavenia hry a históriu odohraných zápasov.

Projekt bol vytvorený ako záverečný projekt predmetu **AP5PM**.

🔗 **GitHub:** [Suruchy1/darts-count](https://github.com/Suruchy1/darts-count)

---

## 🛠️ Použité technológie

| Technológia | Využitie |
|---|---|
| Ionic | Vývoj mobilného rozhrania |
| Angular | Základ aplikácie |
| TypeScript | Programovacia logika |
| HTML | Štruktúra obrazoviek |
| SCSS | Dizajn a štýlovanie |
| Capacitor | Prepojenie s Android platformou |
| Android Studio | Zostavenie a spustenie Android aplikácie |
| Gradle | Správa Android buildu |

---

## ✨ Funkcionalita aplikácie

### 🏠 1. Hlavné menu

Hlavné menu slúži ako vstupný bod do aplikácie a umožňuje prístup k jej hlavným funkciám.

- Spustenie novej hry.
- Zobrazenie histórie zápasov.
- Otvorenie nastavení aplikácie.

### 👥 2. Nastavenie novej hry

Pred začiatkom zápasu si používateľ môže prispôsobiť základné parametre hry.

- Výber počtu hráčov.
- Zadanie mien hráčov.
- Výber herného režimu.
- Nastavenie spôsobu zadávania skóre.

Aplikácia umožňuje hrať s jedným alebo viacerými hráčmi.

### 🎮 3. Herná obrazovka

Herná obrazovka slúži na zaznamenávanie skóre a sledovanie aktuálneho priebehu zápasu.

Zobrazuje:
- Mená a aktuálne skóre hráčov.
- Hráča, ktorý je práve na rade.
- Informácie o aktuálnom legu.
- Priebežný stav zápasu.
- Ovládacie prvky na zadávanie skóre.

Aktuálne hrajúci hráč je vizuálne zvýraznený. Poradie hráčov zostáva zachované a aplikácia automaticky zabezpečuje ich striedanie.

Po dokončení legu sa určí ďalší hráč, ktorý začne nasledujúci leg.

### 🎯 4. Zadávanie skóre

Aplikácia podporuje dva základné spôsoby zadávania dosiahnutých bodov.

#### ⌨️ Manuálne zadávanie

Manuálny režim umožňuje zadať celkový počet dosiahnutých bodov pomocou číselnej klávesnice.

Dostupné funkcie:
- Číslice od 0 do 9.
- Mazanie poslednej zadanej číslice.
- Potvrdenie zadaného skóre.

#### 🎯 Automatické zadávanie

Automatický režim umožňuje zaznamenávať jednotlivé zásahy pomocou pripravených tlačidiel.

Dostupné možnosti:
- Čísla od 1 do 20.
- Double.
- Triple.
- Hodnota 0.

Používateľ môže vybrať násobič a následne číslo. Aplikácia automaticky vypočíta výslednú hodnotu zásahu.

### ⚙️ 5. Nastavenia aplikácie

Aplikácia umožňuje prispôsobiť spôsob zadávania a aktualizácie skóre.

Dostupné nastavenia:
- Výber manuálneho alebo automatického zadávania.
- Aktualizácia skóre po každej šípke.
- Aktualizácia skóre až po zadaní všetkých troch šípok.

Do nastavení je možné vstúpiť z hlavného menu aj priamo počas rozohranej hry.

### 📊 6. História zápasov

História slúži na uchovávanie a prezeranie výsledkov odohraných zápasov.

Používateľ môže:
- Prezerať zoznam odohraných zápasov.
- Zobraziť podrobnosti konkrétneho zápasu.
- Rozbaliť a zatvoriť jednotlivé legy.
- Prezerať výsledky jednotlivých legov.

Jednotlivé legy sú zobrazené prehľadne, aby bolo možné jednoducho sledovať priebeh celého zápasu.

---

## 🚀 Inštalácia a spustenie projektu

### 📋 Požiadavky

Pred spustením projektu je potrebné mať nainštalované:

- [Node.js](https://nodejs.org/)
- npm
- Ionic CLI
- Java JDK 17
- [Android Studio](https://developer.android.com/studio)

### 1. Klonovanie repozitára

```bash
git clone https://github.com/Suruchy1/darts-count.git
```

Presunutie do priečinka projektu:

```bash
cd darts-count
```

### 2. Inštalácia závislostí

```bash
npm install
```

### 3. Spustenie v prehliadači

Vývojovú verziu aplikácie je možné spustiť príkazom:

```bash
ionic serve
```

Aplikácia sa následne otvorí v predvolenom webovom prehliadači.

### 4. Spustenie Android aplikácie

Synchronizácia projektu s Android platformou:

```bash
npx cap sync android
```

Otvorenie projektu v Android Studio:

```bash
npx cap open android
```

Následne je možné aplikáciu zostaviť a spustiť na pripojenom Android zariadení alebo emulátore.

---

## 📁 Štruktúra projektu

```text
darts-count/
│
├── android/                 # Android projekt
│
├── src/
│   ├── app/
│   │   ├── home/            # Hlavné menu
│   │   ├── game/            # Herná obrazovka
│   │   ├── history/         # História zápasov
│   │   ├── settings/        # Nastavenia aplikácie
│   │   └── app.routes.ts    # Navigácia aplikácie
│   │
│   ├── assets/              # Obrázky a ostatné zdroje
│   ├── theme/               # Vizuálna téma
│   └── global.scss          # Globálne štýly
│
├── capacitor.config.ts      # Konfigurácia Capacitor
├── ionic.config.json        # Konfigurácia Ionic
├── package.json             # Závislosti projektu
├── package-lock.json        # Verzie závislostí
└── README.md                # Dokumentácia projektu
```

---

## 🎯 Cieľ projektu

Hlavným cieľom projektu je vytvoriť praktickú mobilnú aplikáciu, ktorá uľahčí počítanie skóre pri hraní šípok.

Darts Count kombinuje jednoduché ovládanie, viacero spôsobov zadávania bodov, automatické striedanie hráčov a históriu odohraných zápasov.

Dôraz je kladený predovšetkým na prehľadnosť, jednoduchosť a pohodlné používanie priamo počas hrania.

---

## 👨‍💻 Informácie o projekte

| Informácia | Hodnota |
|---|---|
| Názov | Darts Count |
| Platforma | Android |
| Typ | Mobilná aplikácia |
| Framework | Ionic + Angular |
| Jazyk | TypeScript |
| Predmet | AP5PM |
| GitHub | [Suruchy1/darts-count](https://github.com/Suruchy1/darts-count) |

---

<p align="center">
  <strong>🎯 Darts Count – Keep calm and hit the target!</strong>
</p>
