const scriptBase = new URL(".", document.currentScript.src);

const tracks = [
  {
    title: "Late Night Radio",
    artist: "Kevin MacLeod",
    src: "music/01-late-night-radio.mp3",
    duration: 264,
    artwork: "art-one",
    thumb: "thumb-one",
  },
  {
    title: "Pleasant Porridge",
    artist: "Kevin MacLeod",
    src: "music/02-pleasant-porridge.mp3",
    duration: 171,
    artwork: "art-two",
    thumb: "thumb-two",
  },
  {
    title: "Morning",
    artist: "Kevin MacLeod",
    src: "music/03-morning.mp3",
    duration: 153,
    artwork: "art-three",
    thumb: "thumb-three",
  },
  {
    title: "Evening",
    artist: "Kevin MacLeod",
    src: "music/04-evening.mp3",
    duration: 186,
    artwork: "art-one",
    thumb: "thumb-one",
  },
  {
    title: "Valse Gymnopedie",
    artist: "Kevin MacLeod",
    src: "music/05-valse-gymnopedie.mp3",
    duration: 192,
    artwork: "art-two",
    thumb: "thumb-two",
  },
  {
    title: "Starting Out Waltz Allegretto",
    artist: "Kevin MacLeod",
    src: "music/06-starting-out-waltz-allegretto.mp3",
    duration: 249,
    artwork: "art-three",
    thumb: "thumb-three",
  },
  {
    title: "A Very Brady Special",
    artist: "Kevin MacLeod",
    src: "music/07-a-very-brady-special.mp3",
    duration: 388,
    artwork: "art-one",
    thumb: "thumb-one",
  },
  {
    title: "That Zen Moment",
    artist: "Kevin MacLeod",
    src: "music/08-that-zen-moment.mp3",
    duration: 602,
    artwork: "art-two",
    thumb: "thumb-two",
  },
  {
    title: "Screen Saver",
    artist: "Kevin MacLeod",
    src: "music/09-screen-saver.mp3",
    duration: 182,
    artwork: "art-three",
    thumb: "thumb-three",
  },
  {
    title: "Study And Relax",
    artist: "Kevin MacLeod",
    src: "music/10-study-and-relax.mp3",
    duration: 223,
    artwork: "art-three",
    thumb: "thumb-three",
  },
];

const audio = document.querySelector("#audio");
const title = document.querySelector("#song-title");
const artist = document.querySelector("#song-artist");
const albumArt = document.querySelector("#album-art");
const playButton = document.querySelector("#play-button");
const playIcon = playButton.querySelector(".play-icon");
const pauseIcon = playButton.querySelector(".pause-icon");
const progress = document.querySelector("#progress");
const currentTime = document.querySelector("#current-time");
const duration = document.querySelector("#duration");
const volume = document.querySelector("#volume");
const playlist = document.querySelector("#playlist-list");
const trackCount = document.querySelector("#track-count");
const playerMessage = document.querySelector("#player-message");
const autoplayButton = document.querySelector("#autoplay-button");
const shuffleButton = document.querySelector("#shuffle-button");
const likeButton = document.querySelector("#like-button");

let currentTrackIndex = 0;
let autoplayEnabled = false;
let shuffleEnabled = false;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function renderPlaylist() {
  trackCount.textContent = `${String(tracks.length).padStart(2, "0")} TRACKS`;
  playlist.innerHTML = tracks
    .map(
      (track, index) => `
        <button class="playlist-track${index === currentTrackIndex ? " current" : ""}" type="button" role="listitem" data-index="${index}" aria-current="${index === currentTrackIndex ? "true" : "false"}">
          <span class="track-thumb ${track.thumb}" aria-hidden="true"><span class="track-index">${String(index + 1).padStart(2, "0")}</span></span>
          <span class="playlist-track-copy">
            <strong>${track.title}</strong>
            <span>${track.artist}</span>
          </span>
          <span class="playlist-duration" data-duration="${index}">${formatTime(track.duration)}</span>
        </button>
      `,
    )
    .join("");

  playlist.querySelectorAll(".playlist-track").forEach((button) => {
    button.addEventListener("click", () => {
      loadTrack(Number(button.dataset.index));
      playTrack();
    });
  });
}

function loadTrack(index) {
  currentTrackIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentTrackIndex];
  title.textContent = track.title;
  artist.textContent = track.artist;
  albumArt.className = `album-art ${track.artwork}`;
  albumArt.setAttribute("aria-label", `Abstract album artwork for ${track.title}`);
  audio.src = new URL(track.src, scriptBase).href;
  audio.load();
  progress.value = "0";
  updateSlider(progress);
  currentTime.textContent = "0:00";
  duration.textContent = "0:00";
  playerMessage.textContent = "";
  likeButton.classList.remove("liked");
  likeButton.setAttribute("aria-pressed", "false");
  renderPlaylist();
}

function setPlaying(isPlaying) {
  playIcon.classList.toggle("hidden", isPlaying);
  pauseIcon.classList.toggle("hidden", !isPlaying);
  playButton.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
}

async function playTrack() {
  playerMessage.textContent = "";
  try {
    await audio.play();
  } catch (error) {
    setPlaying(false);
    playerMessage.textContent = "Couldn't play this track. Check your connection and try again.";
  }
}

function playNext() {
  let nextIndex;
  if (shuffleEnabled && tracks.length > 1) {
    do {
      nextIndex = Math.floor(Math.random() * tracks.length);
    } while (nextIndex === currentTrackIndex);
  } else {
    nextIndex = (currentTrackIndex + 1) % tracks.length;
  }
  loadTrack(nextIndex);
  playTrack();
}

function updateSlider(slider) {
  const min = Number(slider.min) || 0;
  const max = Number(slider.max) || 100;
  const percentage = ((Number(slider.value) - min) / (max - min)) * 100;
  const filledColor = slider === volume ? "var(--olive)" : "var(--olive)";
  const emptyColor = "#e9e6db";
  slider.style.background = `linear-gradient(to right, ${filledColor} 0%, ${filledColor} ${percentage}%, ${emptyColor} ${percentage}%, ${emptyColor} 100%)`;
}

document.querySelector("#play-button").addEventListener("click", () => {
  if (audio.paused) {
    playTrack();
  } else {
    audio.pause();
  }
});

document.querySelector("#next-button").addEventListener("click", playNext);
document.querySelector("#previous-button").addEventListener("click", () => {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  loadTrack(currentTrackIndex - 1);
  playTrack();
});

progress.addEventListener("input", () => {
  updateSlider(progress);
  if (Number.isFinite(audio.duration)) {
    currentTime.textContent = formatTime((Number(progress.value) / 100) * audio.duration);
  }
});

progress.addEventListener("change", () => {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = (Number(progress.value) / 100) * audio.duration;
  }
});

volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
  updateSlider(volume);
});

autoplayButton.addEventListener("click", () => {
  autoplayEnabled = !autoplayEnabled;
  autoplayButton.setAttribute("aria-pressed", String(autoplayEnabled));
  autoplayButton.setAttribute("aria-label", `Autoplay ${autoplayEnabled ? "on" : "off"}`);
});

shuffleButton.addEventListener("click", () => {
  shuffleEnabled = !shuffleEnabled;
  shuffleButton.setAttribute("aria-pressed", String(shuffleEnabled));
});

likeButton.addEventListener("click", () => {
  const liked = likeButton.getAttribute("aria-pressed") !== "true";
  likeButton.classList.toggle("liked", liked);
  likeButton.setAttribute("aria-pressed", String(liked));
  likeButton.setAttribute("aria-label", liked ? "Unlike this song" : "Like this song");
});

audio.addEventListener("play", () => setPlaying(true));
audio.addEventListener("pause", () => setPlaying(false));
audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
  const trackDuration = playlist.querySelector(`[data-duration="${currentTrackIndex}"]`);
  if (trackDuration) trackDuration.textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  if (!Number.isFinite(audio.duration)) return;
  progress.value = String((audio.currentTime / audio.duration) * 100);
  updateSlider(progress);
  currentTime.textContent = formatTime(audio.currentTime);
});
audio.addEventListener("ended", () => {
  if (autoplayEnabled) {
    playNext();
  } else {
    setPlaying(false);
    progress.value = "0";
    updateSlider(progress);
    currentTime.textContent = "0:00";
  }
});
audio.addEventListener("error", () => {
  if (audio.error) {
    setPlaying(false);
    playerMessage.textContent = "This track is unavailable right now. Try another song.";
  }
});

audio.volume = Number(volume.value);
updateSlider(progress);
updateSlider(volume);
renderPlaylist();
loadTrack(currentTrackIndex);
