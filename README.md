# ☁️ CloudVault — Cloud Based File Upload & Sharing System

A modern, responsive web application for securely uploading, managing, and sharing files in the cloud.

**Tech Stack:**
- **Frontend:** HTML, CSS, JavaScript (Vanilla)
- **Authentication:** Firebase Authentication
- **Database:** Firebase Firestore
- **Cloud Storage:** Amazon S3 (AWS)
- **Backend:** Firebase Cloud Functions (Node.js)
- **Hosting:** Firebase Hosting

---

## 📦 Project Structure

```
cloudvault/
├── public/                    # Frontend (SPA)
│   ├── index.html             # Main entry point
│   ├── css/                   # Stylesheets
│   │   ├── variables.css      # Design tokens
│   │   ├── base.css           # Reset & typography
│   │   ├── components.css     # Reusable components
│   │   ├── auth.css           # Auth page styles
│   │   ├── dashboard.css      # Dashboard styles
│   │   └── responsive.css     # Mobile breakpoints
│   └── js/                    # JavaScript modules
│       ├── app.js             # Router & lifecycle
│       ├── config/            # Firebase configuration
│       ├── services/          # Auth, Storage, DB, Share
│       ├── components/        # Toast, Modal, Loader, etc.
│       └── pages/             # Auth, Dashboard, Profile, Shared
├── functions/                 # Cloud Functions (Node.js)
│   ├── index.js               # Function exports
│   ├── s3/                    # AWS S3 handlers
│   └── .env                   # AWS credentials
├── firebase.json              # Firebase config
├── firestore.rules            # Security rules
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [Firebase CLI](https://firebase.google.com/docs/cli): `npm install -g firebase-tools`
- An [AWS Account](https://aws.amazon.com/) with S3 access
- A [Firebase Project](https://console.firebase.google.com/)

### Step 1: Firebase Setup

1. **Create a Firebase project** at [console.firebase.google.com](https://console.firebase.google.com)
2. **Enable Authentication** → Sign-in method → Enable **Email/Password**
3. **Create a Firestore Database** → Start in **production mode**
4. **Register a Web App** → Project Settings → Add app → Web → Copy config
5. **Update** `public/js/config/firebase-config.js` with your Firebase config values

### Step 2: AWS S3 Setup

1. **Create an S3 Bucket:**
   - Go to [AWS S3 Console](https://s3.console.aws.amazon.com/)
   - Create a new bucket (e.g., `cloudvault-files`)
   - Disable "Block all public access" is NOT needed (we use presigned URLs)
   - Keep all defaults

2. **Configure CORS on the bucket:**
   Go to Bucket → Permissions → CORS → Add:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["PUT", "GET", "DELETE"],
       "AllowedOrigins": ["*"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

3. **Create an IAM User:**
   - Go to [IAM Console](https://console.aws.amazon.com/iam/)
   - Create User → Attach policy: `AmazonS3FullAccess` (or a custom scoped policy)
   - Create Access Key → Copy **Access Key ID** and **Secret Access Key**

4. **Update** `functions/.env` with your AWS credentials:
   ```env
   AWS_ACCESS_KEY_ID=your_access_key
   AWS_SECRET_ACCESS_KEY=your_secret_key
   AWS_REGION=ap-south-1
   S3_BUCKET_NAME=cloudvault-files
   ```

### Step 3: Install Dependencies

```bash
cd functions
npm install
```

### Step 4: Login to Firebase

```bash
firebase login
firebase use YOUR_PROJECT_ID
```

### Step 5: Deploy

```bash
# Deploy everything (hosting + functions + rules)
firebase deploy

# Or deploy individually:
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
```

### Step 6: Local Development

```bash
# Start Firebase emulators for local testing
firebase emulators:start
```

Then open `http://localhost:5000` in your browser.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 Authentication | Email/password signup, login, forgot password, session persistence |
| 📁 File Upload | Drag & drop, progress bar, multi-file support |
| ☁️ Cloud Storage | Files stored securely in AWS S3 via presigned URLs |
| 📋 File Management | View, download, rename, delete files |
| 🔗 File Sharing | Generate shareable links, public/private toggle |
| 🔍 Search & Filter | Real-time search, filter by type, sort options |
| 👤 Profile | Update name, change password, file statistics |
| 📱 Responsive | Works on desktop, tablet, and mobile |
| 🎨 Modern UI | Dark theme, glassmorphism, smooth animations |

---

## 🔒 Security

- AWS credentials are **never** exposed to the client browser
- All S3 operations go through authenticated Firebase Cloud Functions
- Presigned URLs are time-limited (5 min for upload, 1 hour for download)
- Firestore rules enforce user isolation (users can only access their own files)
- S3 keys include user ID for path-based isolation

---

## 📄 Environment Variables

### `functions/.env`

| Variable | Description |
|----------|-------------|
| `AWS_ACCESS_KEY_ID` | Your AWS IAM access key |
| `AWS_SECRET_ACCESS_KEY` | Your AWS IAM secret key |
| `AWS_REGION` | AWS region (e.g., `ap-south-1`) |
| `S3_BUCKET_NAME` | Your S3 bucket name |

### `public/js/config/firebase-config.js`

| Variable | Description |
|----------|-------------|
| `apiKey` | Firebase Web API key |
| `authDomain` | Firebase auth domain |
| `projectId` | Firebase project ID |
| `storageBucket` | Firebase storage bucket |
| `messagingSenderId` | Firebase messaging sender ID |
| `appId` | Firebase app ID |

---

## 📝 License

This project is for educational purposes.Built by Harshil Patel & All Rights are Reserved.Copyright Prohibited!!2026---
