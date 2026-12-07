import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.4:0',
  releaseNotes: {
    en_US: `This update contains security fixes, an improvement and dependency updates:
  - Dates and numbers now follow your browser's region, so English speakers outside the US see day-first dates
  - Patched the zlib and zstd libraries in the backend image
  - Updated frontend and backend dependencies`,
    es_ES: `Esta actualización incluye correcciones de seguridad, una mejora y actualizaciones de dependencias:
  - Las fechas y los números ahora siguen la región de tu navegador, de modo que quienes usan inglés fuera de EE. UU. ven las fechas con el día primero
  - Parcheadas las bibliotecas zlib y zstd en la imagen del backend
  - Actualizadas las dependencias del frontend y del backend`,
    de_DE: `Dieses Update enthält Sicherheitskorrekturen, eine Verbesserung und aktualisierte Abhängigkeiten:
  - Datums- und Zahlenformate richten sich jetzt nach der Region deines Browsers, sodass englischsprachige Nutzer außerhalb der USA das Datum mit dem Tag zuerst sehen
  - Gepatchte zlib- und zstd-Bibliotheken im Backend-Image
  - Frontend- und Backend-Abhängigkeiten aktualisiert`,
    pl_PL: `Ta aktualizacja zawiera poprawki bezpieczeństwa, jedno usprawnienie i aktualizacje zależności:
  - Daty i liczby są teraz formatowane zgodnie z regionem przeglądarki, więc anglojęzyczni użytkownicy spoza USA widzą daty z dniem na początku
  - Załatano biblioteki zlib i zstd w obrazie backendu
  - Zaktualizowano zależności frontendu i backendu`,
    fr_FR: `Cette mise à jour contient des correctifs de sécurité, une amélioration et des mises à jour de dépendances :
  - Les dates et les nombres suivent désormais la région de votre navigateur, de sorte que les anglophones hors des États-Unis voient les dates avec le jour en premier
  - Correctifs des bibliothèques zlib et zstd dans l'image du backend
  - Mise à jour des dépendances du frontend et du backend`,
  },
  migrations: {},
})
