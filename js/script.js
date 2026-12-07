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
  const letterShell = profileQuest.querySelector(".letter-shell");
  const letterContent = profileQuest.querySelector("[data-letter-content]");
  const letterHeading = profileQuest.querySelector("#letter-heading");
  const openLetterButton = profileQuest.querySelector("[data-open-letter]");
  const skipAnimationLink = profileQuest.querySelector("[data-skip-animation]");
  const xpTotal = profileQuest.querySelector("[data-xp-total]");
  const xpFill = profileQuest.querySelector("[data-xp-fill]");
  const xpMeter = profileQuest.querySelector(".quest-meter");
  const xpLabel = profileQuest.querySelector("[data-xp-label]");
  const xpMessage = profileQuest.querySelector("[data-xp-message]");
  const questAnnouncement = profileQuest.querySelector("[data-quest-announcement]");
  const hobbyCards = profileQuest.querySelectorAll("[data-hobby]");
  const maximumXP = 125;
  const claimedRewards = new Set();
  let totalXP = 0;
  let letterOpened = false;

  const updateQuestDisplay = () => {
    xpTotal.textContent = String(totalXP);
    xpFill.style.width = `${(totalXP / maximumXP) * 100}%`;
    xpMeter.setAttribute("aria-valuenow", String(totalXP));
    xpLabel.textContent = `${totalXP} / ${maximumXP} XP`;
    xpMessage.textContent = totalXP === maximumXP
      ? "Profile quest complete — all XP collected!"
      : "Open the letter and explore all four hobby cards to earn XP.";
  };

  const createBubbleBurst = (origin) => {
    const burst = document.createElement("div");
    const originRect = origin.getBoundingClientRect();
    const shellRect = letterShell.getBoundingClientRect();
    const paths = [
      [-105, -54], [-76, -118], [-28, -146], [24, -127],
      [79, -108], [116, -57], [137, 4], [109, 65],
      [65, 109], [13, 135], [-43, 111], [-101, 74],
      [-139, 16], [-132, -35], [42, 48], [-52, 30]
    ];

    burst.className = "letter-burst";
    burst.setAttribute("aria-hidden", "true");
    burst.style.setProperty("--burst-origin-x", `${originRect.left + originRect.width / 2 - shellRect.left}px`);
    burst.style.setProperty("--burst-origin-y", `${originRect.top + originRect.height / 2 - shellRect.top}px`);

    paths.forEach((path, index) => {
      const bubble = document.createElement("span");
      const size = 12 + (index % 4) * 5;
      bubble.className = "letter-burst-bubble";
      bubble.style.setProperty("--bubble-size", `${size}px`);
      bubble.style.setProperty("--bubble-x", `${path[0]}px`);
      bubble.style.setProperty("--bubble-y", `${path[1]}px`);
      bubble.style.setProperty("--bubble-delay", `${(index % 4) * 35}ms`);
      burst.append(bubble);
    });

    letterShell.append(burst);
    window.setTimeout(() => burst.remove(), 1500);
  };

  letterContent.addEventListener("transitionend", (event) => {
    if (event.target !== letterContent || event.propertyName !== "transform") {
      return;
    }

    profileQuest.classList.remove("is-opening");
    profileQuest.classList.add("is-settled");
  });

  const openLetter = (skipAnimation) => {
    if (letterOpened) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!skipAnimation && !reducedMotion) {
      createBubbleBurst(openLetterButton);
    }

    letterOpened = true;
    if (skipAnimation || reducedMotion) {
      profileQuest.classList.add("is-skip-motion", "is-settled");
    } else {
      profileQuest.classList.add("is-opening");
    }
    profileQuest.classList.add("is-open");
    letterContent.removeAttribute("inert");
    letterContent.setAttribute("aria-hidden", "false");
    openLetterButton.hidden = true;
    skipAnimationLink.hidden = true;
    profileQuest.querySelector(".letter-label").textContent = "PROFILE LETTER · OPENED";
    profileQuest.querySelector("[data-letter-teaser]").textContent = "Your profile story is ready below.";

    totalXP += 25;
    claimedRewards.add("letter");
    updateQuestDisplay();
    questAnnouncement.textContent = "Letter opened! +25 XP.";

    window.requestAnimationFrame(() => {
      letterHeading.focus({ preventScroll: true });
      if (skipAnimation) {
        letterHeading.scrollIntoView({ behavior: "auto", block: "start" });
      }
    });
  };

  openLetterButton.addEventListener("click", () => openLetter(false));
  skipAnimationLink.addEventListener("click", (event) => {
    event.preventDefault();
    openLetter(true);
  });

  hobbyCards.forEach((card) => {
    card.addEventListener("click", () => {
      const hobby = card.dataset.hobby;
      const isFirstVisit = !claimedRewards.has(hobby);

      if (isFirstVisit) {
        claimedRewards.add(hobby);
        totalXP += 25;
        card.classList.add("is-claimed");
        card.setAttribute("aria-pressed", "true");
        card.querySelector("[data-hobby-reward]").textContent = "XP collected";
      }

      updateQuestDisplay();
      questAnnouncement.textContent = isFirstVisit
        ? `${card.querySelector(".hobby-title").textContent} explored! +25 XP.`
        : "XP already collected for this hobby.";
    });
  });
}

// Replace these starter favorites with your own; add more strings to any list.
const favoritesByCategory = {
  cinema: ["Your favorite film goes here", "Add another film you love"],
  music: ["Your favorite song or artist goes here", "Add a guitar or music favorite"],
  shows: ["Your favorite show goes here", "Add another show you love"]
};

document.querySelectorAll("[data-faves-gadget]").forEach((gadget) => {
  const screen = gadget.querySelector("[data-faves-screen]");
  const screenLabel = gadget.querySelector("[data-faves-label]");
  const favoriteText = gadget.querySelector("[data-faves-favorite]");
  const categoryButtons = [...gadget.querySelectorAll("[data-fave-category]")];

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.faveCategory;
      const favorites = favoritesByCategory[category];
      const favorite = favorites.length
        ? favorites[Math.floor(Math.random() * favorites.length)]
        : "Add a favorite to this list in js/script.js.";

      categoryButtons.forEach((categoryButton) => {
        categoryButton.setAttribute("aria-pressed", String(categoryButton === button));
      });

      screenLabel.textContent = `${button.textContent} · YOUR PICK`;
      favoriteText.textContent = favorite;
      screen.classList.remove("is-changing");
      void screen.offsetWidth;
      screen.classList.add("is-changing");
    });
  });
});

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