# IELTS PREP – Beginner Level

A full-featured IELTS practice exam app built with React + Firebase.

## 🚀 Deploy to Vercel (3 steps)

### 1. Push to GitHub
Upload the entire `ielts-app` folder to a new GitHub repository.

### 2. Connect to Vercel
1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repository
3. Framework: **Create React App** (auto-detected)
4. Click **Deploy** — done!

### 3. Done
Your app is live at `https://your-project.vercel.app`

---

## 📁 Project Structure

```
ielts-app/
├── public/
│   └── index.html
├── src/
│   ├── index.js        ← React entry point
│   ├── index.css       ← Global styles & animations
│   ├── App.jsx         ← All screens & components
│   ├── data.js         ← 14 exam models (questions, passages, essays)
│   └── firebase.js     ← Firebase REST API helpers
├── package.json
├── vercel.json
└── .gitignore
```

---

## ✨ Features

- **14 practice models** covering Daily Life → Globalisation
- **3 sections per model**: MCQ (20 Q) · Reading · Essay Writing
- **Automatic MCQ grading** + manual reading/writing grading
- **Firebase Firestore** saves full student results (name, scores, essay, reading answers)
- **Teacher panel** (password: `Dr.asmaa555`) with inline grading
- **Records screen** showing all saved results
- **Luxury purple & gold** design with smooth animations
- Fully **responsive** for mobile and desktop

---

## 🔥 Firebase Project

- **Project ID**: `ielts-exam-e702d`
- **Collection**: `exam_results`
- No authentication required (open read/write — suitable for classroom use)

---

## 📝 Copyright
جميع الحقوق محفوظة © أسماء طه | 2026
