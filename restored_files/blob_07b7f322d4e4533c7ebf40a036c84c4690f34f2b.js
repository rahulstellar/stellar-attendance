# Quick Start Guide - Stellar Attendance Backend

## Option 1: Using MongoDB Atlas (Cloud - Recommended for Quick Start)

### Step 1: Create Free MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for a free account
3. Create a free cluster (M0 tier)
4. Create a database user with username and password
5. Whitelist your IP (or use 0.0.0.0/0 for testing)
6. Get your connection string

### Step 2: Update .env File
Replace the MONGODB_URI in `.env` with your Atlas connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/stellar-attendance?retryWrites=true&w=majority
```

### Step 3: Seed Database
```bash
npm run seed
```

### Step 4: Start Server
```bash
npm run dev
```

Server will run at `http://localhost:5000`

---

## Option 2: Install MongoDB Locally

### For Windows:

1. **Download MongoDB Community Server**
   - Visit: https://www.mongodb.com/try/download/community
   - Download Windows MSI installer
   - Run installer (choose Complete installation)

2. **Start MongoDB Service**
   ```bash
   net start MongoDB
   ```

3. **Seed Database**
   ```bash
   cd c:\Users\HP\.gemini\antigravity\scratch\stellar-attendance-backend
   npm run seed
   ```

4. **Start Backend Server**
   ```bash
   npm run dev
   ```

---

## Testing the Backend

Once the server is running, test it:

### 1. Health Check
Open browser: `http://localhost:5000/api/health`

Should see: `{"status":"OK","message":"Stellar Attendance API is running"}`

### 2. Login Test (using curl or Postman)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin\",\"role\":\"admin\"}"
```

Should return user data with JWT token.

---

## Default Credentials

After running `npm run seed`:
- **Admin**: username=`admin`, password=`admin`
- **Employee**: username=`employee`, password=`password`

---

## Common Issues

### "MongoDB connection failed"
- Make sure MongoDB is running (local) or connection string is correct (Atlas)
- Check firewall settings
- Verify network connectivity

### "Port 5000 already in use"
- Change PORT in `.env` to another port (e.g., 5001)
- Or stop the process using port 5000

### "Cannot find module"
- Run `npm install` again
- Delete `node_modules` and run `npm install`

---

## Next: Connect Frontend

Once backend is running:
1. Keep backend running on port 5000
2. In another terminal, start frontend: `cd ../stellar-attendance && npm run dev`
3. Frontend will run on port 5174
4. Update frontend to use API (instructions in walkthrough.md)
