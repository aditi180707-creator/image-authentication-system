from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from transformers import pipeline
import io

app = FastAPI(title="AI Image Detection API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Loading AI detection model... (first run downloads ~500MB)")
detector = pipeline("image-classification", model="umm-maybe/AI-image-detector")
print("Model loaded and ready.")


@app.get("/")
def root():
    return {"status": "operational", "service": "AI Image Detection System v2"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    if file.content_type not in ["image/jpeg", "image/png", "image/webp", "image/jpg"]:
        raise HTTPException(status_code=400, detail="Unsupported file type. Please upload JPEG, PNG, or WebP.")

    raw_bytes = await file.read()

    if len(raw_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 20MB.")

    try:
        image = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Could not process image. File may be corrupted.")

    try:
        results = detector(image)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Model inference failed: {str(e)}")

    # Parse results — model returns labels "artificial" and "human"
    scores = {r["label"].lower(): round(r["score"] * 100, 1) for r in results}

    ai_prob = scores.get("artificial", scores.get("ai", 0))
    real_prob = scores.get("human", scores.get("real", 0))

    total = ai_prob + real_prob
    if total > 0:
        ai_prob = round(ai_prob / total * 100, 1)
        real_prob = round(real_prob / total * 100, 1)

    if ai_prob >= 80:
        verdict = "AI GENERATED"
        confidence = "HIGH"
        color = "red"
    elif ai_prob >= 55:
        verdict = "LIKELY AI GENERATED"
        confidence = "MODERATE"
        color = "orange"
    elif real_prob >= 80:
        verdict = "AUTHENTIC"
        confidence = "HIGH"
        color = "green"
    else:
        verdict = "LIKELY AUTHENTIC"
        confidence = "MODERATE"
        color = "yellow"

    signals = [
        {
            "signal": "ML Model Analysis",
            "detail": f"Neural network confidence — AI: {ai_prob}% / Real: {real_prob}%",
            "weight": "high"
        },
        {
            "signal": "Primary Classification",
            "detail": f"Model classified this image as: {'ARTIFICIAL' if ai_prob > real_prob else 'HUMAN/REAL'}",
            "weight": "high"
        },
        {
            "signal": "Confidence Level",
            "detail": f"{'High' if max(ai_prob, real_prob) >= 80 else 'Moderate'} confidence — score gap is {abs(ai_prob - real_prob):.1f}%",
            "weight": "medium"
        }
    ]

    return {
        "verdict": verdict,
        "confidence": confidence,
        "ai_probability": ai_prob,
        "real_probability": real_prob,
        "color": color,
        "signals": signals,
        "image_info": {
            "width": image.width,
            "height": image.height,
            "format": file.content_type.split("/")[1].upper(),
            "mode": image.mode,
            "file_size_kb": round(len(raw_bytes) / 1024, 1)
        },
        "filename": file.filename
    }
