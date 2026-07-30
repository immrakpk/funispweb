import { initContactPage } from "./contact.js";
import { initGameDetailsPage } from "./game-details.js";
import { initGamesPage } from "./games-page.js";
import { initHomePage } from "./home.js";
import { initNavigation } from "./navigation.js";
import { initParticles } from "./particles.js";
import { initThemeEffects } from "./theme-effects.js";
import {
  getCurrentPage,
  installImageFallbacks,
  onDocumentReady,
} from "./utils.js";
import { initValidatorPage } from "./validator.js";

const pageInitializers = {
  home: initHomePage,
  games: initGamesPage,
  game: initGameDetailsPage,
  contact: initContactPage,
  validate: initValidatorPage,
};

function inferPage() {
  const explicit = document.body.dataset.page;
  if (explicit) return explicit;
  return getCurrentPage().replace(/\.html$/, "").replace(/^index$/, "home");
}

onDocumentReady(() => {
  installImageFallbacks();
  initThemeEffects();
  initNavigation();
  initParticles();

  const initializer = pageInitializers[inferPage()];
  if (initializer) {
    Promise.resolve(initializer()).catch((error) => {
      console.error("FunISP page initialization failed.", error);
    });
  }
});
