const navEntry = performance.getEntriesByType("navigation")[0];
const isReload = navEntry?.type === "reload";
let isFirstVisit = false;

try {
  const hasVisitedSite = sessionStorage.getItem("visited") !== null;
  sessionStorage.setItem("visited", "true");
  isFirstVisit = navEntry?.type === "navigate" && !hasVisitedSite;
} catch (error) {
  console.warn("The intro splash could not access session storage.", error);
}

if (isReload || isFirstVisit) {
  const introSplash = document.createElement("section");
  introSplash.className = "intro-splash";
  introSplash.setAttribute("aria-label", "Welcome to Fatima Huseynli's website");

  const introMedia = document.createElement("div");
  introMedia.className = "intro-splash-media";

  const introVideo = document.createElement("video");
  introVideo.className = "intro-splash-video";
  introVideo.src = "images/intro.mp4";
  introVideo.preload = "auto";
  introVideo.autoplay = true;
  introVideo.muted = true;
  introVideo.playsInline = true;
  introVideo.setAttribute("aria-hidden", "true");
  introVideo.tabIndex = -1;

  const introCopy = document.createElement("div");
  introCopy.className = "intro-splash-copy";
  const introTitle = document.createElement("h1");
  introTitle.textContent = "Fatima Huseynli";
  const introMessage = document.createElement("p");
  introMessage.textContent = isReload
    ? "Continue from where you left off ⊹ ࣪ ˖ ໒꒱"
    : "Welcome ⊹ ࣪ ˖ ໒꒱";
  introCopy.append(introTitle, introMessage);

  const skipButton = document.createElement("button");
  skipButton.className = "intro-splash-skip";
  skipButton.type = "button";
  skipButton.textContent = "Skip ✕";

  introMedia.append(introVideo, introCopy);
  introSplash.append(introMedia, skipButton);
  document.body.prepend(introSplash);
  document.body.classList.add("intro-splash-open");

  let introTimeout;
  let copyTimeout;
  let isClosing = false;

  const closeIntroSplash = () => {
    if (isClosing) {
      return;
    }

    isClosing = true;
    window.clearTimeout(introTimeout);
    window.clearTimeout(copyTimeout);
    introSplash.classList.add("is-leaving");
    introSplash.setAttribute("aria-hidden", "true");

    window.setTimeout(() => {
      document.body.classList.remove("intro-splash-open");
      introSplash.remove();
    }, 450);
  };

  copyTimeout = window.setTimeout(() => {
    introCopy.classList.add("is-visible");
  }, 700);
  introTimeout = window.setTimeout(closeIntroSplash, 2500);
  introVideo.addEventListener("ended", closeIntroSplash, { once: true });
  skipButton.addEventListener("click", closeIntroSplash);
}

const menuButton = document.querySelector(".nav-toggle");
const navigation = document.querySelector(".nav-links");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    menuButton.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      navigation.classList.remove("is-open");
    }
  });
}

document.querySelectorAll("[data-year]").forEach((year) => {
  year.textContent = String(new Date().getFullYear());
});

document.querySelectorAll("[data-site-rating]").forEach((rating) => {
  const stars = [...rating.querySelectorAll("[data-rating-star]")];
  const starsContainer = rating.querySelector(".rating-stars");
  const note = rating.querySelector("[data-rating-note]");
  let ratingTimeout;

  starsContainer.addEventListener("click", (event) => {
    const selectedStar = event.target instanceof Element
      ? event.target.closest("[data-rating-star]")
      : null;
    const selectedIndex = stars.indexOf(selectedStar);
    if (selectedIndex === -1) {
      return;
    }

    clearTimeout(ratingTimeout);
    starsContainer.classList.remove("is-rated");
    note.hidden = true;

    stars.forEach((star, index) => {
      const isSelected = index <= selectedIndex;
      star.classList.toggle("is-previewed", isSelected);
      star.setAttribute("aria-pressed", String(isSelected));
    });

    ratingTimeout = setTimeout(() => {
      stars.forEach((star) => star.classList.remove("is-previewed"));
      starsContainer.classList.add("is-rated");
      note.hidden = false;
    }, 450);
  });
});

const showImagePlaceholder = (image) => {
  if (image.dataset.placeholderShown) {
    return;
  }

  image.dataset.placeholderShown = "true";
  image.hidden = true;

  const placeholder = document.createElement("span");
  placeholder.className = "photo-fallback-placeholder";
  placeholder.setAttribute("aria-hidden", "true");
  placeholder.textContent = "PHOTO COMING SOON";
  image.after(placeholder);
};

document.querySelectorAll("[data-profile-image]").forEach((image) => {
  if (image.complete && image.naturalWidth === 0) {
    showImagePlaceholder(image);
  } else {
    image.addEventListener("error", () => showImagePlaceholder(image), { once: true });
  }
});

const profileQuest = document.querySelector("[data-profile-quest]");

if (profileQuest) {
  const landing = profileQuest.querySelector("[data-dive-landing]");
  const startButton = profileQuest.querySelector("[data-start-dive]");
  const diveExperience = profileQuest.querySelector("[data-dive-experience]");
  const oceanScene = profileQuest.querySelector("[data-ocean-scene]");
  const diveSwimmer = profileQuest.querySelector("[data-dive-swimmer]");
  const currentDepth = profileQuest.querySelector("[data-current-depth]");
  const currentZone = profileQuest.querySelector("[data-current-zone]");
  const depthHelper = profileQuest.querySelector("[data-depth-helper]");
  const checkpoints = [...profileQuest.querySelectorAll("[data-dive-checkpoint]")];
  const nextZoneButtons = [...profileQuest.querySelectorAll("[data-next-zone]")];
  const exploreSeabedButton = profileQuest.querySelector("[data-explore-seabed]");
  const zoneCards = [...profileQuest.querySelectorAll("[data-zone-card]")];
  const musicChoices = profileQuest.querySelector("[data-music-bubbles]");
  const musicChoiceButtons = [...profileQuest.querySelectorAll("[data-music-choice]")];
  const musicResult = profileQuest.querySelector("[data-music-result]");
  const musicCards = [...profileQuest.querySelectorAll("[data-music-card]")];
  const musicBackButton = profileQuest.querySelector("[data-music-back]");
  const seabedShowcase = profileQuest.querySelector("[data-seabed-showcase]");
  const xpTotal = profileQuest.querySelector("[data-xp-total]");
  const xpFill = profileQuest.querySelector("[data-xp-fill]");
  const xpMeter = profileQuest.querySelector(".quest-meter");
  const xpLabel = profileQuest.querySelector("[data-xp-label]");
  const xpMessage = profileQuest.querySelector("[data-xp-message]");
  const questAnnouncement = profileQuest.querySelector("[data-quest-announcement]");
  const depthLabels = ["0m", "200m", "500m", "1000m", "4000m"];
  const zoneNames = ["Sunlight Zone", "Twilight Zone", "Dark Twilight Zone", "Midnight Zone", "Abyssal Zone"];
  const diveZones = depthLabels.map((depth, index) => `${depth} · ${zoneNames[index]}`);
  const maximumXP = 125;
  let activeZone = -1;
  let totalXP = 0;
  let pathRevealTimeout;
  const visitedZones = new Set();

  const updateQuestDisplay = () => {
    xpTotal.textContent = String(totalXP);
    xpFill.style.width = `${(totalXP / maximumXP) * 100}%`;
    xpMeter.setAttribute("aria-valuenow", String(totalXP));
    xpLabel.textContent = `${totalXP} / ${maximumXP} XP`;
    xpMessage.textContent = totalXP === maximumXP
      ? "Profile quest complete — all XP collected!"
      : "Explore each ocean depth to earn XP.";
  };

  const setPanelVisibility = (panel, isVisible) => {
    panel.hidden = !isVisible;
    panel.setAttribute("aria-hidden", String(!isVisible));
    if (isVisible) {
      panel.removeAttribute("inert");
    } else {
      panel.setAttribute("inert", "");
    }
  };

  const resetMusicPath = () => {
    window.clearTimeout(pathRevealTimeout);
    oceanScene.classList.remove("music-card-open");
    musicChoices.hidden = true;
    musicChoices.classList.remove("is-visible");
    musicResult.hidden = true;
    musicResult.classList.remove("is-visible");
    musicResult.setAttribute("aria-hidden", "true");
    musicCards.forEach((card) => setPanelVisibility(card, false));
    musicChoiceButtons.forEach((button) => {
      button.disabled = false;
      button.setAttribute("aria-pressed", "false");
    });
    diveSwimmer.style.setProperty("--jellyfish-target-x", "0px");
    diveSwimmer.style.setProperty("--jellyfish-target-y", "0px");
    oceanScene.removeAttribute("data-music-path");
  };

  const diveToZone = (zone) => {
    if (!Number.isInteger(zone) || zone < 0 || zone >= diveZones.length) {
      return;
    }

    resetMusicPath();
    activeZone = zone;
    oceanScene.dataset.depth = String(zone);
    diveExperience.dataset.depth = String(zone);
    diveSwimmer.style.setProperty("--jellyfish-descent", `${zone * 5}vh`);
    currentDepth.textContent = depthLabels[zone];
    currentZone.textContent = zoneNames[zone];
    depthHelper.hidden = zone !== 0;

    const isNewZone = !visitedZones.has(zone);
    if (isNewZone) {
      visitedZones.add(zone);
      totalXP += 25;
    }

    checkpoints.forEach((checkpoint) => {
      const checkpointZone = Number(checkpoint.dataset.diveCheckpoint);
      checkpoint.classList.toggle("is-current", checkpointZone === activeZone);
      checkpoint.classList.toggle("is-visited", visitedZones.has(checkpointZone));
      checkpoint.setAttribute("aria-pressed", String(checkpointZone === activeZone));
    });
    zoneCards.forEach((card) => {
      const isVisible = Number(card.dataset.zoneCard) === zone;
      setPanelVisibility(card, isVisible);
      card.classList.toggle("is-unlocked", isVisible);
    });
    if (zone === 4) {
      setPanelVisibility(seabedShowcase, true);
      window.requestAnimationFrame(() => {
        if (activeZone === 4) {
          seabedShowcase.classList.add("is-visible");
        }
      });
    } else {
      seabedShowcase.classList.remove("is-visible");
      setPanelVisibility(seabedShowcase, false);
    }
    musicChoices.hidden = zone !== 2;
    if (zone === 2) {
      window.requestAnimationFrame(() => musicChoices.classList.add("is-visible"));
    }
    updateQuestDisplay();
    questAnnouncement.textContent = isNewZone
      ? `Reached ${diveZones[zone]}! +25 XP.`
      : `Returned to ${diveZones[zone]}.`;
  };

  startButton.addEventListener("click", () => {
    landing.hidden = true;
    diveExperience.hidden = false;
    diveToZone(0);
    checkpoints[0].focus({ preventScroll: true });
  });

  checkpoints.forEach((checkpoint) => {
    checkpoint.addEventListener("click", () => {
      diveToZone(Number(checkpoint.dataset.diveCheckpoint));
    });
  });

  nextZoneButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextZone = Number(button.dataset.nextZone);
      diveToZone(nextZone);
      const nextCheckpoint = checkpoints.find((checkpoint) => Number(checkpoint.dataset.diveCheckpoint) === nextZone);
      if (nextCheckpoint) {
        nextCheckpoint.focus({ preventScroll: true });
      }
    });
  });

  exploreSeabedButton.addEventListener("click", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    seabedShowcase.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
    const firstJewel = seabedShowcase.querySelector("[data-jewel-open]");
    if (firstJewel) {
      firstJewel.focus({ preventScroll: true });
    }
  });

  musicChoiceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (activeZone !== 2) {
        return;
      }

      const choice = button.dataset.musicChoice;
      const bubbleRect = button.getBoundingClientRect();
      const jellyfishRect = diveSwimmer.getBoundingClientRect();
      const bubbleCenterX = bubbleRect.left + bubbleRect.width / 2;
      const bubbleCenterY = bubbleRect.top + bubbleRect.height / 2;
      const jellyfishCenterX = jellyfishRect.left + jellyfishRect.width / 2;
      const jellyfishCenterY = jellyfishRect.top + jellyfishRect.height / 2;

      diveSwimmer.style.setProperty("--jellyfish-target-x", `${bubbleCenterX - jellyfishCenterX}px`);
      diveSwimmer.style.setProperty("--jellyfish-target-y", `${bubbleCenterY - jellyfishCenterY}px`);
      oceanScene.dataset.musicPath = choice;
      musicChoiceButtons.forEach((choiceButton) => {
        choiceButton.disabled = true;
        choiceButton.setAttribute("aria-pressed", String(choiceButton === button));
      });

      pathRevealTimeout = window.setTimeout(() => {
        if (activeZone !== 2 || oceanScene.dataset.musicPath !== choice) {
          return;
        }

        if (window.matchMedia("(max-width: 767.98px)").matches) {
          diveSwimmer.style.setProperty("--jellyfish-target-x", "0px");
          diveSwimmer.style.setProperty("--jellyfish-target-y", "0px");
        }
        musicChoices.hidden = true;
        musicResult.hidden = false;
        musicResult.setAttribute("aria-hidden", "false");
        musicCards.forEach((card) => setPanelVisibility(card, card.dataset.musicCard === choice));
        oceanScene.classList.add("music-card-open");
        window.requestAnimationFrame(() => {
          musicResult.classList.add("is-visible");
          musicBackButton.focus();
        });
      }, 850);
    });
  });

  musicBackButton.addEventListener("click", () => {
    resetMusicPath();
    musicChoices.hidden = activeZone !== 2;
    if (activeZone === 2) {
      window.requestAnimationFrame(() => musicChoices.classList.add("is-visible"));
    }
  });
}

const jewelModal = document.querySelector("[data-jewel-modal]");

if (jewelModal) {
  const jewelDialog = jewelModal.querySelector(".jewel-dialog");
  const jewelModalTitle = jewelModal.querySelector("[data-jewel-modal-title]");
  const jewelCloseButton = jewelModal.querySelector("[data-jewel-close]");
  const jewelPanels = [...jewelModal.querySelectorAll("[data-jewel-content]")];
  const jewelTriggers = document.querySelectorAll("[data-jewel-open]");
  let activeJewelTrigger;
  let closeTimer;

  const closeJewelModal = () => {
    if (jewelModal.hidden) {
      return;
    }

    jewelModal.classList.remove("is-visible");
    window.clearTimeout(closeTimer);
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    closeTimer = window.setTimeout(() => {
      jewelModal.hidden = true;
      document.body.classList.remove("jewel-modal-open");
      activeJewelTrigger.focus();
    }, delay);
  };

  jewelTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      window.clearTimeout(closeTimer);
      activeJewelTrigger = trigger;
      jewelPanels.forEach((panel) => {
        const isSelected = panel.dataset.jewelContent === trigger.dataset.jewelOpen;
        panel.hidden = !isSelected;
        panel.setAttribute("aria-hidden", String(!isSelected));
      });
      jewelModalTitle.textContent = trigger.dataset.jewelTopic;
      jewelModal.hidden = false;
      document.body.classList.add("jewel-modal-open");
      window.requestAnimationFrame(() => {
        jewelModal.classList.add("is-visible");
        jewelCloseButton.focus();
      });
    });
  });

  jewelCloseButton.addEventListener("click", closeJewelModal);
  jewelModal.addEventListener("click", (event) => {
    if (event.target === jewelModal) {
      closeJewelModal();
    }
  });
  jewelDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeJewelModal();
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      jewelCloseButton.focus();
    }
  });
}

const moviesByGenre = {
  drama: [
    { title: "Lady Bird", year: 2017 },
    { title: "Parachute", year: 2023 },
    { title: "Lost and Found", year: 1996 },
    { title: "Swing Girls", year: 2004 },
    { title: "Nobody Knows", year: 2004 }
  ],
  fantasy: [
    { title: "Coraline", year: 2009 },
    { title: "Kiki's Delivery Service", year: 1989 },
    { title: "Miss Peregrine's Home for Peculiar Children", year: 2016 },
    { title: "My Neighbor Totoro", year: 1988 },
    { title: "Edward Scissorhands", year: 1990 }
  ],
  crime: [
    { title: "Blue Velvet", year: 1986 },
    { title: "Forgotten", year: 2017 },
    { title: "Se7en", year: 1995 },
    { title: "Lilya 4-ever", year: 2002 },
    { title: "All About Lily Chou-Chou", year: 2001 }
  ],
  thriller: [
    { title: "Liverleaf", year: 2018 },
    { title: "Ballerina", year: 2023 },
    { title: "Nightcrawler", year: 2014 },
    { title: "Paprika", year: 2006 },
    { title: "Noriko's Dinner Table", year: 2005 }
  ],
  mystery: [
    { title: "Donnie Darko", year: 2001 },
    { title: "Mulholland Drive", year: 2001 },
    { title: "Twin Peaks: Fire Walk with Me", year: 1992 },
    { title: "Identity", year: 2003 },
    { title: "Perfect Blue", year: 1997 }
  ],
  horror: [
    { title: "Midsommar", year: 2019 },
    { title: "Bones and All", year: 2022 },
    { title: "Raw", year: 2016 },
    { title: "Hereditary", year: 2018 },
    { title: "Carrie", year: 1976 }
  ]
};

const potionOracle = document.querySelector("[data-movie-oracle]");

if (potionOracle) {
  const genreButtons = [...potionOracle.querySelectorAll("[data-genre]")];
  const mixButton = potionOracle.querySelector("[data-mix-brew]");
  const witchButton = potionOracle.querySelector("[data-witch-decide]");
  const cauldronStage = potionOracle.querySelector("[data-cauldron-stage]");
  const movieResult = potionOracle.querySelector("[data-movie-result]");
  const resultTitle = potionOracle.querySelector("[data-result-title]");
  const resultYear = potionOracle.querySelector("[data-result-year]");
  const resultGenre = potionOracle.querySelector("[data-result-genre]");
  const potionStatus = potionOracle.querySelector("[data-potion-status]");
  let selectedGenre = "";
  let previousRecommendation = null;
  let brewTimeout;

  const chooseRandom = (items) => items[Math.floor(Math.random() * items.length)];

  const updateGenreButtons = () => {
    genreButtons.forEach((button) => {
      const isSelected = button.dataset.genre === selectedGenre;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  };

  const mixPotion = (letWitchChoose = false) => {
    if (letWitchChoose) {
      selectedGenre = "";
      updateGenreButtons();
    }

    const candidates = letWitchChoose || !selectedGenre
      ? Object.entries(moviesByGenre).flatMap(([genre, movies]) => movies.map((movie) => ({ genre, movie })))
      : moviesByGenre[selectedGenre].map((movie) => ({ genre: selectedGenre, movie }));
    const alternatives = previousRecommendation && candidates.length > 1
      ? candidates.filter(({ genre, movie }) => genre !== previousRecommendation.genre || movie !== previousRecommendation.movie)
      : candidates;
    const recommendation = chooseRandom(alternatives);
    previousRecommendation = recommendation;
    const genreName = genreButtons.find((button) => button.dataset.genre === recommendation.genre).textContent.trim();

    resultTitle.textContent = recommendation.movie.title;
    resultYear.textContent = String(recommendation.movie.year);
    resultGenre.textContent = genreName;
    movieResult.hidden = false;
    movieResult.classList.remove("is-visible");
    void movieResult.offsetWidth;
    movieResult.classList.add("is-visible");

    window.clearTimeout(brewTimeout);
    cauldronStage.classList.remove("is-brewing");
    void cauldronStage.offsetWidth;
    cauldronStage.classList.add("is-brewing");
    potionStatus.textContent = "Your movie potion is ready.";

    brewTimeout = window.setTimeout(() => {
      cauldronStage.classList.remove("is-brewing");
    }, 600);
  };

  genreButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedGenre = button.dataset.genre;
      updateGenreButtons();
      movieResult.hidden = true;
      movieResult.classList.remove("is-visible");
      potionStatus.textContent = "Ingredient selected. Mix the brew when you’re ready.";
    });
  });

  mixButton.addEventListener("click", () => mixPotion());
  witchButton.addEventListener("click", () => mixPotion(true));
}