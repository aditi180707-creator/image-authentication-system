# Image Authentication System
### National Digital Authenticity Bureau — AIDET v1.0

A government-styled web application that analyzes images and determines whether they are **real (authentic)** or **AI-generated**.

---

## How It Works

The backend uses **heuristic signal analysis** (no ML model required) across 6 detection signals:

| Signal | Description |
|---|---|
| Texture Uniformity | AI images are often unnaturally smooth — low Laplacian variance |
| Color Channel Correlation | AI images have abnormally correlated RGB channels |
| Color Histogram Entropy | AI images have compressed/narrow color distributions |
| EXIF Metadata | Real photos almost always have camera EXIF data; AI images don't |
| File Density | Low bytes-per-pixel ratio can indicate AI compression artifacts |
| Edge Sharpness Consistency | AI images have unnaturally uniform sharpness throughout |

---

## Tech Stack

- **Backend**: Python · FastAPI · Pillow · NumPy
- **Frontend**: React · Axios · CSS3

---

## Setup & Run

### Prerequisites
- Python 3.9+
- Node.js 16+
- npm

---

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend will be available at: `http://localhost:8000`  
API docs (Swagger): `http://localhost:8000/docs`

---

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend will be available at: `http://localhost:3000`

---

## Usage

1. Open `http://localhost:3000` in your browser
2. Upload a JPEG, PNG, or WebP image (max 20MB)
3. Click **"SUBMIT FOR ANALYSIS"**
4. Review the verdict, probability scores, and individual detection signals

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Service status |
| GET | `/health` | Health check |
| POST | `/analyze` | Analyze an image (multipart/form-data, field: `file`) |

### Example curl request:
```bash
curl -X POST "http://localhost:8000/analyze" \
  -H "accept: application/json" \
  -F "file=@your_image.jpg"
```

---

## Project Structure

```
ai-detector/
├── backend/
│   ├── main.py              # FastAPI app + detection logic
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js           # Main React component
│   │   ├── App.css          # Government-style CSS
│   │   └── index.js         # React entry point
│   └── package.json
├── .gitignore
└── README.md
```

---

## Limitations

- Uses statistical heuristics, not a trained ML model — accuracy is approximate
- EXIF metadata can be stripped from real photos (e.g., after social media upload)
- Very large or low-resolution images may yield less accurate results
- Best results on uncompressed/original images

---

## License

For educational and informational use only.
