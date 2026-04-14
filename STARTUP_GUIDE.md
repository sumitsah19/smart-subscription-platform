# Startup Guide

## Backend (Spring Boot)

### Quick Start (single command)
```powershell
cd c:\subscriptionApp\smart-subscription-platform\backend; Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }; .\mvnw.cmd spring-boot:run
```

### Step by Step
1. **Navigate to the backend folder** (required — Maven needs the `pom.xml`):
   ```powershell
   cd c:\subscriptionApp\smart-subscription-platform\backend
   ```

2. **Kill any old instance on port 8080** (if port is busy):
   ```powershell
   Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
   ```

3. **Start the server**:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

4. Backend runs on **http://localhost:8080**

### Common Errors

| Error | Cause | Fix |
|-------|-------|-----|
| `No plugin found for prefix 'spring-boot'` | Wrong directory (no `pom.xml`) | `cd` to the `backend` folder first |
| `Port 8080 was already in use` | Old server still running | Kill old process (step 2 above) |

---

## Frontend (React)

### Start
```powershell
cd c:\subscriptionApp\smart-subscription-platform\frontend
npm start
```

Frontend runs on **http://localhost:3000**

---

## Full Rebuild (clean compile)
```powershell
cd c:\subscriptionApp\smart-subscription-platform\backend
.\mvnw.cmd clean compile
```

## Run Tests
```powershell
cd c:\subscriptionApp\smart-subscription-platform\backend
.\mvnw.cmd test
```
