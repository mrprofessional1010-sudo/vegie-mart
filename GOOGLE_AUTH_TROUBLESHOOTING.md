# 🔧 Google Authentication Troubleshooting Guide

## Common "Failed to Fetch" Issues and Solutions

### 1. **Server Not Running**
**Symptoms**: "Failed to fetch" error, connection refused
**Solutions**:
```bash
# Start the backend server
cd server
npm run dev
# or
node server.js
```

**Check**: Server should be running on `http://localhost:5000`

### 2. **CORS Configuration Issues**
**Symptoms**: CORS policy errors in browser console
**Solutions**:
- ✅ **Fixed**: Enhanced CORS configuration in `server/server.js`
- Added multiple localhost ports and methods
- Added preflight handling

### 3. **Environment Variables Missing**
**Symptoms**: Google Client ID errors, authentication failures
**Solutions**:

#### Frontend (.env)
```bash
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=708406310304-keaer54dmcjfq49onrs776e8v6iqhm5f.apps.googleusercontent.com
```

#### Backend (server/.env)
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vegir-mart
JWT_SECRET=your-secure-jwt-secret
GOOGLE_CLIENT_ID=708406310304-keaer54dmcjfq49onrs776e8v6iqhm5f.apps.googleusercontent.com
```

### 4. **MongoDB Connection Issues**
**Symptoms**: Database connection errors
**Solutions**:
```bash
# Start MongoDB (if using local installation)
mongod

# Or use MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vegir-mart
```

### 5. **Google Sign-In Library Not Loading**
**Symptoms**: Google button doesn't appear, library errors
**Solutions**:
- ✅ **Fixed**: Enhanced GoogleSignInBtn component with loading states
- Added retry mechanism and error handling
- Improved initialization logic

## 🧪 Testing Steps

### Step 1: Check Server Connection
1. Open browser to `http://localhost:5000`
2. Should see JSON response with server status
3. Check `http://localhost:5000/api/health` for detailed status

### Step 2: Test API Endpoints
```bash
# Test server health
curl http://localhost:5000/api/health

# Test Google auth endpoint (should return error without token)
curl -X POST http://localhost:5000/api/auth/google/login \
  -H "Content-Type: application/json" \
  -d '{"token":"test"}'
```

### Step 3: Check Browser Console
1. Open Developer Tools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Look for CORS or connection errors

### Step 4: Use Debug Component
The `ServerConnectionTest` component (temporarily added to Auth page) will help diagnose:
- Server connectivity
- Google configuration
- CORS setup

## 🔍 Common Error Messages and Fixes

### "Failed to fetch"
- **Cause**: Server not running or wrong URL
- **Fix**: Start server, check API_URL in .env

### "CORS policy error"
- **Cause**: Cross-origin request blocked
- **Fix**: ✅ Already fixed with enhanced CORS config

### "Google Client ID not configured"
- **Cause**: Missing or incorrect Google Client ID
- **Fix**: Set GOOGLE_CLIENT_ID in both frontend and backend .env

### "MongoDB connection failed"
- **Cause**: Database not running or wrong connection string
- **Fix**: Start MongoDB or check MONGODB_URI

### "Token verification failed"
- **Cause**: Invalid Google token or client ID mismatch
- **Fix**: Ensure same Google Client ID in frontend and backend

## 🚀 Quick Fix Checklist

### Backend Setup
- [ ] Server running on port 5000
- [ ] MongoDB connected
- [ ] Environment variables set
- [ ] Google Client ID configured
- [ ] CORS properly configured

### Frontend Setup
- [ ] VITE_API_URL pointing to correct server
- [ ] VITE_GOOGLE_CLIENT_ID set correctly
- [ ] Google Sign-In script loaded in index.html
- [ ] No console errors

### Network Issues
- [ ] No firewall blocking localhost:5000
- [ ] No proxy or VPN interfering
- [ ] Browser allows localhost connections

## 🔧 Enhanced Error Handling

### Server-Side Improvements
- ✅ Added detailed logging for Google auth requests
- ✅ Enhanced error messages with specific causes
- ✅ Added health check endpoints
- ✅ Improved CORS configuration

### Client-Side Improvements
- ✅ Enhanced GoogleSignInBtn with loading states
- ✅ Better error messages for different failure types
- ✅ Added connection testing component
- ✅ Improved debugging information

## 📋 Production Deployment Notes

### Environment Variables for Production
```bash
# Frontend
VITE_API_URL=https://your-backend-domain.com
VITE_GOOGLE_CLIENT_ID=your-production-google-client-id

# Backend
GOOGLE_CLIENT_ID=your-production-google-client-id
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-super-secure-production-jwt-secret
```

### CORS for Production
Update CORS origins in `server/server.js`:
```javascript
origin: [
    'https://your-frontend-domain.com',
    'https://vegi-mart.netlify.app',
    // Remove localhost origins in production
]
```

### Google OAuth Setup for Production
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Add production domain to authorized origins
3. Update Client ID in environment variables

## 🎯 Next Steps

1. **Remove Debug Component**: After fixing issues, remove `ServerConnectionTest` from Auth.jsx
2. **Test All Flows**: Verify Google sign-in works end-to-end
3. **Test Biometric Setup**: Ensure biometric flow works after Google auth
4. **Production Testing**: Test with production environment variables

Your Google authentication should now work properly with the enhanced error handling and debugging tools! 🚀