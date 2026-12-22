# Czajkowska Treningowo

Aplikacja treningowa trenerki Wiktorii Czajkowskiej: plan treningowy z ciężarem na serię i minutnikiem przerw, wyniki i progres, ankieta, dieta, rezerwacje treningów personalnych i kontakt.

- `app/index.html` – aplikacja (jeden plik).
- `src/fb.js` – połączenie z Firebase (logowanie Google / link na e-mail, baza Firestore).
- `src/config.js` – dane projektu Firebase i e-mail trenera.
- `firestore.rules` – zasady bezpieczeństwa: klient widzi tylko swoje dane, trener wszystkich.
- `docs/` – zbudowana strona dla GitHub Pages (`npm install && python3 build.py`).
- `tests/` – testy reguł i całej aplikacji na emulatorze Firebase.
