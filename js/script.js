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