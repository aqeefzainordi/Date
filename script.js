document.addEventListener("DOMContentLoaded", () => {
  // --- DOM Elements ---
  const heartBg = document.getElementById("heartBg");
  const noBtn = document.getElementById("noBtn");
  const yesBtn = document.getElementById("yesBtn");
  const inviteCard = document.getElementById("inviteCard");
  const celebrationCard = document.getElementById("celebrationCard");
  const dateRsvpForm = document.getElementById("dateRsvpForm");
  const dateRsvpSuccess = document.getElementById("dateRsvpSuccess");
  const dateFormError = document.getElementById("dateFormError");
  const confettiCanvas = document.getElementById("confettiCanvas");

  // --- Floating Hearts Background ---
  const heartSymbols = ["💖", "💗", "💓", "💝", "💕", "❤️", "🌸"];

  function createHeart() {
    if (!heartBg) return;
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];

    // Randomized CSS properties
    const leftVal = Math.random() * 100;
    const durationVal = 5 + Math.random() * 6; // 5s to 11s
    const sizeVal = 12 + Math.random() * 24; // 12px to 36px
    const delayVal = Math.random() * 3; // 0s to 3s

    heart.style.setProperty("--left", `${leftVal}%`);
    heart.style.setProperty("--duration", `${durationVal}s`);
    heart.style.setProperty("--size", `${sizeVal}px`);
    heart.style.setProperty("--delay", `${delayVal}s`);

    heartBg.appendChild(heart);

    // Remove heart after animation finishes
    setTimeout(() => {
      heart.remove();
    }, (durationVal + delayVal) * 1000);
  }

  // Spawn initial batch of hearts
  for (let i = 0; i < 15; i++) {
    setTimeout(createHeart, Math.random() * 3000);
  }

  // Continuously spawn hearts
  setInterval(createHeart, 800);

  // --- Runaway No Button Logic (Proximity Forcefield & Soft Dodge) ---
  let mouseX = 0;
  let mouseY = 0;

  // Proximity-based check for desktop cursor (always triggers smooth slide early)
  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    const btnRect = noBtn.getBoundingClientRect();
    const btnCenterX = btnRect.left + btnRect.width / 2;
    const btnCenterY = btnRect.top + btnRect.height / 2;

    const distance = Math.hypot(btnCenterX - mouseX, btnCenterY - mouseY);
    const triggerRadius = 240;  // Wide radius starts smooth glide early

    if (distance < triggerRadius) {
      moveNoButton(e, false); // false = smooth glide
    }
  });

  // Proximity-based check for mobile touch (always triggers smooth slide early)
  document.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches.length > 0) {
      const touchX = e.touches[0].clientX;
      const touchY = e.touches[0].clientY;

      const btnRect = noBtn.getBoundingClientRect();
      const btnCenterX = btnRect.left + btnRect.width / 2;
      const btnCenterY = btnRect.top + btnRect.height / 2;

      const distance = Math.hypot(btnCenterX - touchX, btnCenterY - touchY);
      const triggerRadius = 160;  // Wide radius starts smooth glide early

      if (distance < triggerRadius) {
        moveNoButton(e, false); // false = smooth glide
      }
    }
  });

  function moveNoButton(e, isInstant) {
    const btnRect = noBtn.getBoundingClientRect();
    const btnWidth = btnRect.width || 120;
    const btnHeight = btnRect.height || 45;

    // First time hover: capture initial fixed positions on screen
    if (!noBtn.classList.contains("runaway")) {
      noBtn.style.left = `${btnRect.left}px`;
      noBtn.style.top = `${btnRect.top}px`;
      noBtn.classList.add("runaway");
    }

    // Set transition mode dynamically based on fail-safe trigger
    if (isInstant) {
      noBtn.style.transition = "none";
    } else {
      noBtn.style.transition = ""; // defaults back to smooth 0.8s CSS transition
    }

    // Capture cursor or touch coordinates dynamically
    let currentX = mouseX;
    let currentY = mouseY;

    if (e) {
      if (e.touches && e.touches.length > 0) {
        currentX = e.touches[0].clientX;
        currentY = e.touches[0].clientY;
      } else if (e.clientX !== undefined && e.clientY !== undefined) {
        currentX = e.clientX;
        currentY = e.clientY;
      }
    }

    const padding = 24; // safe padding from screen edges
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Guarantee boundaries are non-negative and keep button fully inside visible screen
    const minX = padding;
    const maxX = Math.max(minX, viewportWidth - btnWidth - padding);
    const minY = padding;
    const maxY = Math.max(minY, viewportHeight - btnHeight - padding);

    // Current position of button relative to viewport
    const curX = parseFloat(noBtn.style.left) || btnRect.left;
    const curY = parseFloat(noBtn.style.top) || btnRect.top;

    const btnCenterX = curX + btnWidth / 2;
    const btnCenterY = curY + btnHeight / 2;

    // Calculate vector from cursor to button center
    let dx = btnCenterX - currentX;
    let dy = btnCenterY - currentY;
    let dist = Math.hypot(dx, dy);

    // If cursor is directly in the center, generate random direction
    if (dist === 0) {
      const angle = Math.random() * Math.PI * 2;
      dx = Math.cos(angle);
      dy = Math.sin(angle);
      dist = 1;
    }

    // Normalize direction vector
    const dirX = dx / dist;
    const dirY = dy / dist;

    // Push the button slightly away (between 140px and 220px for smoother steps)
    const pushDistance = 140 + Math.random() * 80;

    // Proposed new position
    let newX = curX + dirX * pushDistance;
    let newY = curY + dirY * pushDistance;

    // Edge check bounce: if proposed position exceeds boundaries, push in the opposite direction
    if (newX < minX || newX > maxX) {
      newX = curX - dirX * pushDistance;
    }
    if (newY < minY || newY > maxY) {
      newY = curY - dirY * pushDistance;
    }

    // Double check clamps to keep button strictly within viewport bounds
    newX = Math.max(minX, Math.min(maxX, newX));
    newY = Math.max(minY, Math.min(maxY, newY));

    // Apply the position relative to visible viewport
    noBtn.style.left = `${newX}px`;
    noBtn.style.top = `${newY}px`;

    // Force browser reflow to register the instant position without transitions
    if (isInstant) {
      void noBtn.offsetHeight;
    }
  }

  // Fallback direct event overrides (instant snap to prevent hover/clicking)
  noBtn.addEventListener("mouseover", (e) => moveNoButton(e, true));
  noBtn.addEventListener("mouseenter", (e) => moveNoButton(e, true));
  noBtn.addEventListener("touchstart", (e) => {
    e.preventDefault(); // Prevent touch-click event trigger
    moveNoButton(e, true);
  });
  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    moveNoButton(e, true);
  });

  // --- Confetti Particle System ---
  const ctx = confettiCanvas.getContext("2d");
  let animationFrameId;
  let particles = [];
  const colors = ["#ffb6c1", "#ffcad4", "#ffe5d9", "#fcf6bd", "#d0f4de", "#a9def9", "#e8d7ff"];

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  class ConfettiParticle {
    constructor() {
      this.x = Math.random() * confettiCanvas.width;
      this.y = Math.random() * -50 - 20; // start off-screen top
      this.size = 6 + Math.random() * 8;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.speedY = 2 + Math.random() * 4;
      this.speedX = -1.5 + Math.random() * 3;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = -2 + Math.random() * 4;
      this.opacity = 1;
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.rotation += this.rotationSpeed;

      // Gradually fade out particles near the bottom
      if (this.y > confettiCanvas.height - 100) {
        this.opacity -= 0.015;
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, this.opacity);
      ctx.fillStyle = this.color;

      // Draw rectangular confetti or small heart shape
      if (Math.random() > 0.5) {
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
      } else {
        // Simple circle confetti
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function startConfetti() {
    // Generate particles
    for (let i = 0; i < 150; i++) {
      particles.push(new ConfettiParticle());
    }

    function animate() {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

      // Update & Draw
      particles.forEach((p, idx) => {
        p.update();
        p.draw();

        // Remove dead particles
        if (p.opacity <= 0 || p.y > confettiCanvas.height) {
          particles[idx] = new ConfettiParticle(); // recycle particle
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    }

    animate();
  }

  // --- Date Confirmation Screen ---
  yesBtn.addEventListener("click", () => {
    // Hide invitation card with a transition effect
    inviteCard.style.opacity = "0";
    inviteCard.style.transform = "scale(0.95)";

    setTimeout(() => {
      inviteCard.hidden = true;
      celebrationCard.hidden = false;
      celebrationCard.style.opacity = "0";

      // Trigger reflow
      void celebrationCard.offsetWidth;

      celebrationCard.style.opacity = "1";
      celebrationCard.style.transform = "translateY(0)";

      // Start confetti
      startConfetti();
    }, 400);
  });

  // --- RSVP Form Controls & Option Boxes ---
  const preferredDateOnlyInput = document.getElementById("preferredDateOnly");
  const preferredTimeOnlyInput = document.getElementById("preferredTimeOnly");
  const foodPreferenceInput = document.getElementById("foodPreference");
  const foodOptionBoxes = document.querySelectorAll("#foodOptionsGrid .option-box");
  const timeOptionBoxes = document.querySelectorAll("#timeOptionsGrid .option-box");

  // Dynamically set min date to today
  function updateMinDate() {
    if (!preferredDateOnlyInput) return;
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    preferredDateOnlyInput.min = `${year}-${month}-${day}`;
  }
  updateMinDate();

  // Handle food option selection
  foodOptionBoxes.forEach((box) => {
    box.addEventListener("click", () => {
      foodOptionBoxes.forEach((b) => b.classList.remove("active"));
      box.classList.add("active");
      foodPreferenceInput.value = box.getAttribute("data-value");
      dateFormError.hidden = true;
    });
  });

  // Handle time slot selection
  timeOptionBoxes.forEach((box) => {
    box.addEventListener("click", () => {
      timeOptionBoxes.forEach((b) => b.classList.remove("active"));
      box.classList.add("active");
      preferredTimeOnlyInput.value = box.getAttribute("data-value");
      dateFormError.hidden = true;
    });
  });

  // --- RSVP Date Submission ---
  dateRsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    dateFormError.hidden = true;

    // Check basic required fields
    if (!dateRsvpForm.checkValidity()) {
      if (!preferredDateOnlyInput.value) {
        dateFormError.textContent = "Please pick a date for our date! 📅";
      } else if (!preferredTimeOnlyInput.value) {
        dateFormError.textContent = "Please choose a time slot! ⏰";
      } else if (!foodPreferenceInput.value) {
        dateFormError.textContent = "Please select what you'd like to eat! 🍕";
      } else {
        dateFormError.textContent = "Please fill in all the details, pretty please!";
      }
      dateFormError.hidden = false;
      return;
    }

    // Combine date and time slot
    const selectedDateStr = preferredDateOnlyInput.value;
    const selectedTimeStr = preferredTimeOnlyInput.value;
    const combinedDateTime = `${selectedDateStr}T${selectedTimeStr}`;

    // Validate that the combined datetime is in the future
    const selectedDateTime = new Date(combinedDateTime);
    const now = new Date();
    if (selectedDateTime <= now) {
      dateFormError.textContent = "That time has already passed today! Please select a future time slot. 🕰️";
      dateFormError.hidden = false;
      return;
    }

    const submitBtn = dateRsvpForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending plans... 💌";

    const dateResponse = {
      preferredDate: combinedDateTime, // maintain compatibility with API and CSV log
      foodPreference: foodPreferenceInput.value,
      extraNotes: document.getElementById("extraNotes").value || "",
      submittedAt: new Date().toISOString(),
    };

    fetch("https://formspree.io/f/xpqgwrjz", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dateResponse),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Date RSVP endpoint failed");
        }
        return res.json();
      })
      .then((data) => {
        console.log("Date RSVP saved to server:", data);

        // Save to local storage so thanks.html can read it
        try {
          const existing = JSON.parse(localStorage.getItem("date-rsvps") || "[]");
          existing.push(dateResponse);
          localStorage.setItem("date-rsvps", JSON.stringify(existing));
        } catch (e) {
          console.error("Local storage save failed:", e);
        }

        window.location.href = "thanks.html";
      })
      .catch((err) => {
        console.warn("Server failed to save date rsvp, falling back to local storage:", err);

        // Save to local storage as fallback
        try {
          const existing = JSON.parse(localStorage.getItem("date-rsvps") || "[]");
          existing.push(dateResponse);
          localStorage.setItem("date-rsvps", JSON.stringify(existing));
        } catch (storageError) {
          console.error("Local storage fallback save failed:", storageError);
        }

        window.location.href = "thanks.html";
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      });
  });
});
