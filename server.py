from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# 🔥 CORS FIX (allows frontend to talk to backend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= AI TEXT ANALYSIS =================
class Data(BaseModel):
    text: str

@app.get("/")
def home():
    return {"message": "VoiceAlert AI Backend Running"}

@app.post("/analyze")
def analyze(data: Data):
    text = data.text.lower()

    danger_keywords = [
        "help", "save me", "stop", "leave me", "don't touch",
        "scared", "follow me", "hurt me", "danger", "emergency"
    ]

    negative_words = [
        "crying", "fear", "afraid", "pain", "attack", "threat"
    ]

    if any(word in text for word in danger_keywords):
        return {"status": "DANGER"}

    if any(word in text for word in negative_words):
        return {"status": "DANGER"}

    return {"status": "SAFE"}


# ================= SOS SYSTEM =================
class SOSData(BaseModel):
    name: str
    phone: str
    contact1: str
    contact2: str
    location: str
    action: str

@app.post("/sos")
def send_sos(data: SOSData):
    print("\n🚨 EMERGENCY ALERT 🚨")
    print(f"User: {data.name}")
    print(f"Phone: {data.phone}")
    print(f"Location: {data.location}")
    print(f"Battery Action: {data.action}")

    if data.action == "SMS_ONLY":
        print("➡ Sending SMS to contacts...")
    else:
        print("➡ Making CALL + sending SMS...")

    return {"status": "Emergency protocol executed"}
