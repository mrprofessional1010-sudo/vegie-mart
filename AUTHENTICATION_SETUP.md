# Authentication Setup Guide

This guide will help you set up Google Authentication and Biometric Authentication (fingerprint and face recognition) for your VegieMart application.

## 🚀 Quick Start

### 1. Environment Setup

#### Frontend (.env)
```bash
cp .env.example .env
```
Edit `.env` and add your Google Client ID:
```
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your-google-client-id-here
```

#### Backend (server/.env)
```bash
cp server/.env.example server/.env
```
Edit `server/.env` with your configuration:
```
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-super-secret-jwt-key
GOOGLE_CLIENT_ID=your-google-client-id-here
```

### 2. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Configure OAuth consent screen
6. Add authorized origins:
   - `http://localhost:5173` (development)
   - `https://your-domain.com` (production)
7. Copy the Client ID to your `.env` files

### 3. Database Setup

Make sure MongoDB is running and accessible via your `MONGODB_URI`.

### 4. Install Dependencies

Both frontend and backend dependencies are already configured in package.json files.

## 🔐 Authentication Features

### ✅ Implemented Features

1. **Email/Password Authentication**
   - User registration with role selection (buyer/seller)
   - Secure login with JWT tokens
   - Password hashing with bcrypt

2. **Google OAuth Integration**
   - One-click Google sign-in
   - Automatic user creation/login
   - Profile picture and name sync

3. **Biometric Authentication (WebAuthn)**
   - Fingerprint authentication
   - Face recognition (TouchID, FaceID, Windows Hello)
   - Platform-specific biometric detection
   - Secure credential storage

4. **Multi-Step Authentication Flow**
   - Optional biometric setup after registration/login
   - Seamless fallback between authentication methods
   - User-friendly setup process

### 🔧 Technical Implementation

#### Frontend Components
- `src/pages/Auth.jsx` - Main authentication page
- `src/components/GoogleSignInBtn.jsx` - Google sign-in button
- `src/services/BiometricService.js` - WebAuthn integration
- `src/context/AuthContext.jsx` - Authentication state management

#### Backend Components
- `server/controllers/authController.js` - Authentication logic
- `server/middleware/authMiddleware.js` - JWT verification
- `server/models/User.js` - User data model
- `server/routes/authRoutes.js` - Authentication endpoints

## 🌐 API Endpoints

### Standard Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/google/login` - Google OAuth login

### Biometric Authentication
- `POST /api/auth/biometric/check` - Check if user has biometric credentials
- `GET /api/auth/biometric/register-options` - Get WebAuthn registration options
- `POST /api/auth/biometric/register` - Complete biometric registration
- `POST /api/auth/biometric/login-options` - Get WebAuthn login options
- `POST /api/auth/biometric/login` - Complete biometric login

## 🔒 Security Features

1. **JWT Tokens** - Secure session management
2. **Password Hashing** - bcrypt with salt rounds
3. **HTTPS Required** - Biometrics only work over HTTPS
4. **CORS Protection** - Configured for specific origins
5. **WebAuthn Security** - Industry-standard biometric authentication

## 🚀 Running the Application

### Development
```bash
# Start backend
cd server
npm run dev

# Start frontend (in another terminal)
npm run dev
```

### Production Deployment

1. Update environment variables for production URLs
2. Ensure HTTPS is enabled
3. Update Google OAuth authorized origins
4. Set secure JWT secret
5. Configure production MongoDB

## 🔍 Troubleshooting

### Biometric Authentication Issues
- Ensure HTTPS is enabled (required for WebAuthn)
- Check browser compatibility (modern browsers only)
- Verify platform authenticator availability

### Google OAuth Issues
- Verify Client ID is correct
- Check authorized origins in Google Console
- Ensure Google+ API is enabled

### General Issues
- Check browser console for errors
- Verify environment variables are loaded
- Ensure MongoDB connection is working
- Check CORS configuration

## 📱 Supported Platforms

### Biometric Authentication Support
- **iOS**: TouchID, FaceID
- **macOS**: TouchID, FaceID
- **Windows**: Windows Hello (fingerprint, face, PIN)
- **Android**: Fingerprint, Face Unlock
- **Chrome OS**: Fingerprint

### Browser Support
- Chrome 67+
- Firefox 60+
- Safari 14+
- Edge 18+

## 🎯 Next Steps

1. Test authentication flows in development
2. Set up production environment variables
3. Configure HTTPS for production
4. Test biometric authentication on different devices
5. Monitor authentication metrics and errors

Your authentication system is now ready with both Google OAuth and biometric authentication support!