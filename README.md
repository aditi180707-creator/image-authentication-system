# Image Authentication System

A full-stack AI-powered system designed to detect whether an image is **authentic (real)** or **AI-generated**, built using modern deep learning techniques and a scalable web architecture.

---

## Overview

With the rapid rise of generative AI models such as GANs and diffusion-based systems, distinguishing real images from synthetic ones has become increasingly difficult.

This project presents a practical implementation of an **AI/ML-based Image Authenticity Detection System**, capable of analyzing visual patterns, texture inconsistencies, and deep-learning features to classify images with high confidence.

> Inspired by our research work: *AIDET-V1 – AI Detection System* :contentReference[oaicite:0]{index=0}

---

## System Architecture

The system follows a **three-tier architecture**:

### Frontend (Presentation Layer)
- Built using **React.js**
- Drag-and-drop image upload
- Real-time preview and analysis display

### Backend (Application Layer)
- Built using **FastAPI + Uvicorn**
- Handles API requests, preprocessing, and response formatting

### AI Model (Inference Layer)
- Pre-trained model from **Hugging Face**
- Classifies images into:
  - `AI GENERATED`
  - `AUTHENTIC (REAL)`

---

## How It Works

1. User uploads an image  
2. Image is validated and preprocessed  
3. Model analyzes:
   - Pixel-level patterns  
   - Texture consistency  
   - Frequency artifacts  
4. System returns:
   - AI Probability  
   - Real Probability  
   - Final Classification  
   - Confidence Score  

---

## Key Features

- AI vs Real Image Classification  
- Confidence Score Calculation  
- Forensic-style Analysis Output  
- FastAPI REST API Integration  
- Clean and Interactive UI  
- Modular & Scalable Design  

---

## Sample Results

| Image Type | AI Probability | Real Probability | Result |
|-----------|--------------|----------------|--------|
| Real Image | 19.9% | 80.1% | AUTHENTIC |
| AI Generated | 99.8% | 0.2% | AI GENERATED |

> Achieves high confidence classification based on probability gap analysis :contentReference[oaicite:1]{index=1}

---

## Tech Stack

### Frontend
- React.js  
- Axios  
- CSS  

### Backend
- FastAPI  
- Uvicorn  

### AI/ML
- Hugging Face Transformers  
- PyTorch  

### Image Processing
- Pillow (PIL)  

---

## API Endpoints

| Method | Endpoint | Description |
|-------|--------|------------|
| POST | `/predict` | Image classification |
| GET | `/health` | Server status |
| GET | `/docs` | API documentation |

---

## Run Locally

### 1. Clone the Repository
```bash
git clone https://github.com/aditi180707-creator/image-authentication-system.git
cd image-authentication-system
