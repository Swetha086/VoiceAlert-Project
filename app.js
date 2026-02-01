// ================= SCREEN NAVIGATION =================
let current = 0;
const screens = document.querySelectorAll(".screen");

function nextPage(index) {
  screens[current].classList.remove("active");
  screens[current].classList.add("prev");
  current = index;
  screens[current].classList.add("active");
}

function toggleDrawer() {
  document.getElementById("drawer").classList.toggle("open");
  document.querySelector(".overlay").classList.toggle("show");
}

// ================= SLIDER =================
let slides = document.querySelectorAll(".slide");
let slideIndex = 0;
let slideInterval = setInterval(nextSlide, 3000);

function showSlide(index) {
  slides.forEach(s => s.classList.remove("active"));
  slides[index].classList.add("active");
}

function nextSlide() {
  slideIndex = (slideIndex + 1) % slides.length;
  showSlide(slideIndex);
}

function prevSlide() {
  slideIndex = (slideIndex - 1 + slides.length) % slides.length;
  showSlide(slideIndex);
}

document.querySelectorAll(".arrow").forEach(arrow => {
  arrow.addEventListener("click", () => {
    clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, 3000);
  });
});

// ================= OTP SYSTEM =================
const CORRECT_OTP = "123456";

function checkPhoneLength() {
  const phone = document.getElementById("phone").value;
  document.getElementById("sendOtpBtn").disabled = phone.length !== 10;
}

function sendOTP() {
  document.getElementById("otpBox").classList.remove("hidden");
  document.getElementById("otpStatus").innerText = "📩 OTP sent successfully";
}

function verifyOTP() {
  const enteredOtp = document.getElementById("otp").value;

  if (enteredOtp === CORRECT_OTP) {
    document.getElementById("otpStatus").innerText = "✅ Phone number verified";
    document.getElementById("otpStatus").style.color = "#2e7d32";
  } else {
    document.getElementById("otpStatus").innerText = "❌ Invalid OTP";
    document.getElementById("otpStatus").style.color = "#c62828";
  }
}

// ================= SAVE USER DATA =================
function saveUserData() {
  const userData = {
    name: document.getElementById("fullName").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    contact1: document.getElementById("contact1").value,
    contact2: document.getElementById("contact2").value
  };

  localStorage.setItem("voiceAlertUser", JSON.stringify(userData));
  alert("✅ Registration saved successfully");
}

// ================= PERMISSIONS =================
document.querySelectorAll(".card input").forEach((checkbox, index) => {
  checkbox.addEventListener("change", async (e) => {
    if (!e.target.checked) return;

    if (index === 0) {
      navigator.geolocation.getCurrentPosition(
        () => alert("✅ Location permission granted"),
        () => alert("❌ Location permission denied")
      );
    }

    if (index === 1) {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        alert("🎤 Microphone access granted");
      } catch {
        alert("Microphone permission denied");
      }
    }
  });
});

// ================= AI VOICE DETECTION =================
const transcriptDisplay = document.getElementById('live-transcript');
const sentimentVal = document.getElementById('sentiment-val');
const alertLevel = document.getElementById('alert-level');
const sosModal = document.getElementById('sos-modal');
const countdownEl = document.getElementById('countdown');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.continuous = true;
recognition.interimResults = true;

recognition.onresult = (event) => {
  for (let i = event.resultIndex; i < event.results.length; ++i) {
    if (event.results[i].isFinal) {
      const text = event.results[i][0].transcript.toLowerCase();
      processText(text); // send to backend AI
    }
  }
};

async function processText(text) {
  transcriptDisplay.innerText = text;
  console.log("Sending to backend:", text);

  try {
    const res = await fetch("http://127.0.0.1:8000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    const data = await res.json();
    console.log("Backend result:", data.status);

    sentimentVal.innerText = data.status === "DANGER" ? "-0.85" : "0.10";

    if (data.status === "DANGER") {
      triggerAlert();
    }

  } catch (err) {
    console.log("Backend error:", err);
  }
}

// ================= SOS SYSTEM =================
let countdownTimer;
let batteryLevel = 1;

navigator.getBattery().then(battery => {
  batteryLevel = battery.level;
});

function triggerAlert() {
  sosModal.classList.remove('hidden');
  alertLevel.innerText = "DANGER";
  alertLevel.style.color = "red";

  let timeLeft = 5;
  countdownTimer = setInterval(() => {
    timeLeft--;
    countdownEl.innerText = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(countdownTimer);
      sendSOS();
    }
  }, 1000);
}

function sendSOS() {
  const user = JSON.parse(localStorage.getItem("voiceAlertUser"));
  if (!user) return alert("No user data found");

  navigator.geolocation.getCurrentPosition(async pos => {
    let locationLink = `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
    let action = batteryLevel < 0.15 ? "SMS_ONLY" : "CALL_AND_SMS";

    await fetch("http://127.0.0.1:8000/sos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: user.name,
        phone: user.phone,
        contact1: user.contact1,
        contact2: user.contact2,
        location: locationLink,
        action: action
      })
    });

    alert("🚨 Emergency protocol activated!");
  });
}

function cancelSOS() {
  clearInterval(countdownTimer);
  sosModal.classList.add('hidden');
  alertLevel.innerText = "Safe";
  alertLevel.style.color = "white";
}

// ================= AUTO MIC START =================
setTimeout(() => recognition.start(), 3000);
recognition.onstart = () => console.log("🎤 Voice recognition started");
recognition.onerror = (e) => console.log("Speech error:", e.error);
recognition.onend = () => recognition.start();
