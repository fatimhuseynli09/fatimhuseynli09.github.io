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
  const oceanScene = profileQuest.querySelector("[data-ocean-scene]");
  const diveSwimmer = profileQuest.querySelector("[data-dive-swimmer]");
  const currentDepth = profileQuest.querySelector("[data-current-depth]");
  const diveButton = profileQuest.querySelector("[data-dive-deeper]");
  const checkpoints = [...profileQuest.querySelectorAll("[data-dive-checkpoint]")];
  const resumePanels = [...profileQuest.querySelectorAll("[data-resume-panel]")];
  const xpTotal = profileQuest.querySelector("[data-xp-total]");
  const xpFill = profileQuest.querySelector("[data-xp-fill]");
  const xpMeter = profileQuest.querySelector(".quest-meter");
  const xpLabel = profileQuest.querySelector("[data-xp-label]");
  const xpMessage = profileQuest.querySelector("[data-xp-message]");
  const questAnnouncement = profileQuest.querySelector("[data-quest-announcement]");
  const diveZones = [
    "0m Sunlight Zone",
    "200m Twilight Zone",
    "500m Deep Transition Zone",
    "1000m Midnight Zone",
    "4000m Abyssal Zone"
  ];
  const maximumXP = 125;
  let deepestZone = -1;
  let activeZone = -1;
  let totalXP = 0;

  const updateQuestDisplay = () => {
    xpTotal.textContent = String(totalXP);
    xpFill.style.width = `${(totalXP / maximumXP) * 100}%`;
    xpMeter.setAttribute("aria-valuemax", String(maximumXP));
    xpMeter.setAttribute("aria-valuenow", String(totalXP));
    xpLabel.textContent = `${totalXP} / ${maximumXP} XP`;
    xpMessage.textContent = totalXP === maximumXP
      ? "Profile quest complete — all XP collected!"
      : "Dive through all five ocean zones to earn XP.";
  };

  const updateDiveControls = () => {
    checkpoints.forEach((checkpoint) => {
      const zone = Number(checkpoint.dataset.diveCheckpoint);
      checkpoint.disabled = zone > deepestZone + 1;
      checkpoint.classList.toggle("is-current", zone === activeZone);
      checkpoint.classList.toggle("is-visited", zone <= deepestZone);
      checkpoint.setAttribute("aria-pressed", String(zone === activeZone));
    });
    diveButton.disabled = deepestZone >= diveZones.length - 1;
    diveButton.textContent = diveButton.disabled ? "Abyss explored ✨" : "Dive Deeper 🪼";
  };

  const diveToZone = (zone) => {
    if (zone < 0 || zone > deepestZone + 1 || zone >= diveZones.length) {
      return;
    }

    activeZone = zone;
    oceanScene.dataset.depth = String(zone);
    diveSwimmer.style.setProperty("--jellyfish-descent", `${zone * 30}px`);
    currentDepth.textContent = diveZones[zone];

    const isNewZone = zone > deepestZone;
    if (isNewZone) {
      deepestZone = zone;
      totalXP += 25;

      resumePanels.forEach((panel) => {
        if (Number(panel.dataset.resumePanel) <= deepestZone) {
          panel.hidden = false;
          panel.removeAttribute("inert");
          panel.setAttribute("aria-hidden", "false");
          panel.classList.add("is-unlocked");
        }
      });
    }

    updateDiveControls();
    updateQuestDisplay();
    questAnnouncement.textContent = isNewZone
      ? `Reached ${diveZones[zone]}! +25 XP. A new resume section is unlocked.`
      : `Back at ${diveZones[zone]}. XP for this checkpoint was already collected.`;
  };

  diveButton.addEventListener("click", () => {
    if (!diveButton.disabled) {
      diveToZone(deepestZone + 1);
    }
  });

  checkpoints.forEach((checkpoint) => {
    checkpoint.addEventListener("click", () => {
      diveToZone(Number(checkpoint.dataset.diveCheckpoint));
    });
  });

}

const musicTabs = [...document.querySelectorAll("[data-music-tab]")];
const musicPanels = [...document.querySelectorAll("[data-music-panel]")];

const selectMusicPath = (selectedTab, moveFocus = false) => {
  musicTabs.forEach((tab) => {
    const isSelected = tab === selectedTab;
    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    tab.classList.toggle("is-selected", isSelected);
  });
  musicPanels.forEach((panel) => {
    const isSelected = panel.dataset.musicPanel === selectedTab.dataset.musicTab;
    panel.hidden = !isSelected;
    panel.classList.toggle("is-selected", isSelected);
  });
  if (moveFocus) {
    selectedTab.focus();
  }
};

musicTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectMusicPath(tab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % musicTabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + musicTabs.length) % musicTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = musicTabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    selectMusicPath(musicTabs[nextIndex], true);
  });
});

const jewelModal = document.querySelector("[data-jewel-modal]");

if (jewelModal) {
  const jewelDialog = jewelModal.querySelector(".jewel-dialog");
  const jewelModalTitle = jewelModal.querySelector("[data-jewel-modal-title]");
  const jewelModalKicker = jewelModal.querySelector("[data-jewel-modal-kicker]");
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
      jewelModalKicker.textContent = `${trigger.dataset.jewelTitle} · FAVORITE COLLECTION`;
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

// Edit these genre lists to add or replace your own movie recommendations.
const movieRecommendationsByGenre = {
  drama: [
    { title: "Little Women", year: 2019, note: "I recommend this for its warm characters, beautiful settings, and thoughtful story about family." },
    { title: "Hidden Figures", year: 2016, note: "An uplifting pick about determination, teamwork, and brilliance that deserves to be seen." },
    { title: "Good Will Hunting", year: 1997, note: "I like this one for its heartfelt performances and story about finding your direction." }
  ],
  fantasy: [
    { title: "Spirited Away", year: 2001, note: "A visually wondrous adventure with little details that make every rewatch rewarding." },
    { title: "Spider-Man: Into the Spider-Verse", year: 2018, note: "I recommend it for its inventive animation and energetic, heartfelt storytelling." },
    { title: "Coco", year: 2017, note: "A colorful, moving story about family, music, and remembering the people we love." }
  ],
  crime: [
    { title: "Catch Me If You Can", year: 2002, note: "A lively cat-and-mouse story with a fun pace and two magnetic leads." },
    { title: "Ocean's Eleven", year: 2001, note: "A stylish, easy-to-watch heist with a clever plan and a great ensemble." },
    { title: "The Godfather", year: 1972, note: "A richly atmospheric classic with iconic performances and careful storytelling." }
  ],
  thriller: [
    { title: "Searching", year: 2018, note: "Its screen-based storytelling makes every clue feel close at hand and keeps the tension high." },
    { title: "Run", year: 2020, note: "A compact, tense watch that builds its suspense scene by scene." },
    { title: "Prisoners", year: 2013, note: "A gripping mystery-thriller with a moody atmosphere and difficult choices at its center." }
  ],
  mystery: [
    { title: "Knives Out", year: 2019, note: "A playful whodunit full of personality, sharp clues, and delightful twists." },
    { title: "Enola Holmes", year: 2020, note: "A lively mystery with a curious lead and lots to notice along the way." },
    { title: "The Prestige", year: 2006, note: "I recommend this for its layered clues and the fun of piecing the puzzle together." }
  ],
  horror: [
    { title: "Get Out", year: 2017, note: "Clever ideas meet a tense, tightly paced story that stays with you afterward." },
    { title: "A Quiet Place", year: 2018, note: "A suspenseful pick that turns every quiet moment into part of the story." },
    { title: "Coraline", year: 2009, note: "A wonderfully strange animated world with just the right eerie edge." }
  ]
};

const moviePlayer = document.querySelector(".media-player");

if (moviePlayer) {
  const genreButtons = moviePlayer.querySelectorAll("[data-genre]");
  const shuffleButton = moviePlayer.querySelector("[data-shuffle]");
  const anotherButton = moviePlayer.querySelector("[data-recommend-another]");
  const recommendationCard = moviePlayer.querySelector("[data-recommendation]");
  const recommendationKicker = moviePlayer.querySelector("[data-recommendation-kicker]");
  const recommendationTitle = moviePlayer.querySelector("[data-recommendation-title]");
  const recommendationYear = moviePlayer.querySelector("[data-recommendation-year]");
  const recommendationNote = moviePlayer.querySelector("[data-recommendation-note]");
  const playerStatus = moviePlayer.querySelector("[data-player-status]");
  const genres = Object.keys(movieRecommendationsByGenre);
  let selectedGenre = "";
  let previousRecommendation = null;

  const chooseRandom = (items) => items[Math.floor(Math.random() * items.length)];

  const updateGenreButtons = () => {
    genreButtons.forEach((button) => {
      const isSelected = button.dataset.genre === selectedGenre;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  };

  const showRecommendation = (genre) => {
    const options = movieRecommendationsByGenre[genre];
    const alternatives = options.length > 1
      ? options.filter((movie) => movie !== previousRecommendation)
      : options;
    const recommendation = chooseRandom(alternatives);
    previousRecommendation = recommendation;

    recommendationKicker.textContent = `MOVIE PICK · ${genre.toUpperCase()}`;
    recommendationTitle.textContent = recommendation.title;
    recommendationYear.textContent = String(recommendation.year);
    recommendationNote.textContent = recommendation.note || "Write your personal note here...";
    recommendationCard.classList.remove("is-visible");
    recommendationCard.hidden = false;
    void recommendationCard.offsetWidth;
    recommendationCard.classList.add("is-visible");
    anotherButton.hidden = false;
    playerStatus.textContent = `Your ${genre} pick: ${recommendation.title}.`;
  };

  const selectGenre = (genre) => {
    selectedGenre = genre;
    updateGenreButtons();
    showRecommendation(genre);
  };

  genreButtons.forEach((button) => {
    button.addEventListener("click", () => selectGenre(button.dataset.genre));
  });

  shuffleButton.addEventListener("click", () => {
    selectGenre(chooseRandom(genres));
  });

  anotherButton.addEventListener("click", () => {
    if (selectedGenre) {
      showRecommendation(selectedGenre);
    }
  });
}