# 🚇 SMRT Survey QR Code URLs

Generate QR codes from these URLs to place at stations and in train cabins.

## URL Format

```
http://your-domain.com/?line={LINE}&station={STATION}&asset={ASSET_ID}&survey=1
```

**Parameters:**
- `line` - Train line name (e.g., North-South Line, East-West Line)
- `station` - Station name
- `asset` - Optional cabin/car identifier
- `survey=1` - Auto-opens survey popup

---

## 🔴 North-South Line (Red Line)

### Major Stations

**Jurong East**
```
http://localhost:5173/?line=North-South%20Line&station=Jurong%20East&survey=1
```

**Bishan**
```
http://localhost:5173/?line=North-South%20Line&station=Bishan&survey=1
```

**Orchard**
```
http://localhost:5173/?line=North-South%20Line&station=Orchard&survey=1
```

**City Hall**
```
http://localhost:5173/?line=North-South%20Line&station=City%20Hall&survey=1
```

**Marina Bay**
```
http://localhost:5173/?line=North-South%20Line&station=Marina%20Bay&survey=1
```

**Woodlands**
```
http://localhost:5173/?line=North-South%20Line&station=Woodlands&survey=1
```

**Ang Mo Kio**
```
http://localhost:5173/?line=North-South%20Line&station=Ang%20Mo%20Kio&survey=1
```

**Yishun**
```
http://localhost:5173/?line=North-South%20Line&station=Yishun&survey=1
```

### With Cabin IDs (For In-Train QR Codes)

**Train NS-001 - Car 1**
```
http://localhost:5173/?line=North-South%20Line&asset=NS-001-Car1&survey=1
```

**Train NS-001 - Car 2**
```
http://localhost:5173/?line=North-South%20Line&asset=NS-001-Car2&survey=1
```

**Train NS-002 - Car 1**
```
http://localhost:5173/?line=North-South%20Line&asset=NS-002-Car1&survey=1
```

---

## 🟢 East-West Line (Green Line)

### Major Stations

**Jurong East** (Interchange)
```
http://localhost:5173/?line=East-West%20Line&station=Jurong%20East&survey=1
```

**Clementi**
```
http://localhost:5173/?line=East-West%20Line&station=Clementi&survey=1
```

**Outram Park**
```
http://localhost:5173/?line=East-West%20Line&station=Outram%20Park&survey=1
```

**Raffles Place**
```
http://localhost:5173/?line=East-West%20Line&station=Raffles%20Place&survey=1
```

**Paya Lebar**
```
http://localhost:5173/?line=East-West%20Line&station=Paya%20Lebar&survey=1
```

**Tanah Merah**
```
http://localhost:5173/?line=East-West%20Line&station=Tanah%20Merah&survey=1
```

**Changi Airport**
```
http://localhost:5173/?line=East-West%20Line&station=Changi%20Airport&survey=1
```

**Pasir Ris**
```
http://localhost:5173/?line=East-West%20Line&station=Pasir%20Ris&survey=1
```

### With Cabin IDs

**Train EW-101 - Car 1**
```
http://localhost:5173/?line=East-West%20Line&asset=EW-101-Car1&survey=1
```

**Train EW-101 - Car 2**
```
http://localhost:5173/?line=East-West%20Line&asset=EW-101-Car2&survey=1
```

---

## 🟠 Circle Line (Orange Line)

### Major Stations

**Dhoby Ghaut** (Interchange)
```
http://localhost:5173/?line=Circle%20Line&station=Dhoby%20Ghaut&survey=1
```

**Harbourfront**
```
http://localhost:5173/?line=Circle%20Line&station=Harbourfront&survey=1
```

**Paya Lebar** (Interchange)
```
http://localhost:5173/?line=Circle%20Line&station=Paya%20Lebar&survey=1
```

**Serangoon** (Interchange)
```
http://localhost:5173/?line=Circle%20Line&station=Serangoon&survey=1
```

**Bishan** (Interchange)
```
http://localhost:5173/?line=Circle%20Line&station=Bishan&survey=1
```

**Marina Bay** (Interchange)
```
http://localhost:5173/?line=Circle%20Line&station=Marina%20Bay&survey=1
```

### With Cabin IDs

**Train CC-201 - Car 1**
```
http://localhost:5173/?line=Circle%20Line&asset=CC-201-Car1&survey=1
```

---

## 🟤 Thomson-East Coast Line (Brown Line)

### Major Stations

**Woodlands North**
```
http://localhost:5173/?line=Thomson-East%20Coast%20Line&station=Woodlands%20North&survey=1
```

**Stevens** (Interchange)
```
http://localhost:5173/?line=Thomson-East%20Coast%20Line&station=Stevens&survey=1
```

**Orchard** (Interchange)
```
http://localhost:5173/?line=Thomson-East%20Coast%20Line&station=Orchard&survey=1
```

**Marina Bay** (Interchange)
```
http://localhost:5173/?line=Thomson-East%20Coast%20Line&station=Marina%20Bay&survey=1
```

**Gardens by the Bay**
```
http://localhost:5173/?line=Thomson-East%20Coast%20Line&station=Gardens%20by%20the%20Bay&survey=1
```

### With Cabin IDs

**Train TE-301 - Car 1**
```
http://localhost:5173/?line=Thomson-East%20Coast%20Line&asset=TE-301-Car1&survey=1
```

---

## 🩶 Bukit Panjang LRT (Grey Line)

### Major Stations

**Choa Chu Kang** (Interchange)
```
http://localhost:5173/?line=Bukit%20Panjang%20LRT&station=Choa%20Chu%20Kang&survey=1
```

**Bukit Panjang**
```
http://localhost:5173/?line=Bukit%20Panjang%20LRT&station=Bukit%20Panjang&survey=1
```

### With Cabin IDs

**Train BP-401 - Car 1**
```
http://localhost:5173/?line=Bukit%20Panjang%20LRT&asset=BP-401-Car1&survey=1
```

---

## 📋 Complete Station List (Alphabetical)

### A-C
```
Admiralty: http://localhost:5173/?line=North-South%20Line&station=Admiralty&survey=1
Aljunied: http://localhost:5173/?line=East-West%20Line&station=Aljunied&survey=1
Ang Mo Kio: http://localhost:5173/?line=North-South%20Line&station=Ang%20Mo%20Kio&survey=1
Bayfront: http://localhost:5173/?line=Circle%20Line&station=Bayfront&survey=1
Bedok: http://localhost:5173/?line=East-West%20Line&station=Bedok&survey=1
Bishan: http://localhost:5173/?line=North-South%20Line&station=Bishan&survey=1
Boon Lay: http://localhost:5173/?line=East-West%20Line&station=Boon%20Lay&survey=1
Bugis: http://localhost:5173/?line=East-West%20Line&station=Bugis&survey=1
Buona Vista: http://localhost:5173/?line=Circle%20Line&station=Buona%20Vista&survey=1
Changi Airport: http://localhost:5173/?line=East-West%20Line&station=Changi%20Airport&survey=1
Chinatown: http://localhost:5173/?line=North-East%20Line&station=Chinatown&survey=1
Choa Chu Kang: http://localhost:5173/?line=North-South%20Line&station=Choa%20Chu%20Kang&survey=1
City Hall: http://localhost:5173/?line=North-South%20Line&station=City%20Hall&survey=1
Clementi: http://localhost:5173/?line=East-West%20Line&station=Clementi&survey=1
```

### D-J
```
Dhoby Ghaut: http://localhost:5173/?line=North-South%20Line&station=Dhoby%20Ghaut&survey=1
Esplanade: http://localhost:5173/?line=Circle%20Line&station=Esplanade&survey=1
Expo: http://localhost:5173/?line=East-West%20Line&station=Expo&survey=1
Harbourfront: http://localhost:5173/?line=Circle%20Line&station=Harbourfront&survey=1
Hougang: http://localhost:5173/?line=North-East%20Line&station=Hougang&survey=1
Jurong East: http://localhost:5173/?line=North-South%20Line&station=Jurong%20East&survey=1
```

### K-O
```
Kallang: http://localhost:5173/?line=East-West%20Line&station=Kallang&survey=1
Lakeside: http://localhost:5173/?line=East-West%20Line&station=Lakeside&survey=1
Lavender: http://localhost:5173/?line=East-West%20Line&station=Lavender&survey=1
Marina Bay: http://localhost:5173/?line=North-South%20Line&station=Marina%20Bay&survey=1
Marina South Pier: http://localhost:5173/?line=North-South%20Line&station=Marina%20South%20Pier&survey=1
Newton: http://localhost:5173/?line=North-South%20Line&station=Newton&survey=1
Orchard: http://localhost:5173/?line=North-South%20Line&station=Orchard&survey=1
Outram Park: http://localhost:5173/?line=East-West%20Line&station=Outram%20Park&survey=1
```

### P-Z
```
Pasir Ris: http://localhost:5173/?line=East-West%20Line&station=Pasir%20Ris&survey=1
Paya Lebar: http://localhost:5173/?line=East-West%20Line&station=Paya%20Lebar&survey=1
Punggol: http://localhost:5173/?line=North-East%20Line&station=Punggol&survey=1
Queenstown: http://localhost:5173/?line=East-West%20Line&station=Queenstown&survey=1
Raffles Place: http://localhost:5173/?line=East-West%20Line&station=Raffles%20Place&survey=1
Sembawang: http://localhost:5173/?line=North-South%20Line&station=Sembawang&survey=1
Sengkang: http://localhost:5173/?line=North-East%20Line&station=Sengkang&survey=1
Serangoon: http://localhost:5173/?line=Circle%20Line&station=Serangoon&survey=1
Somerset: http://localhost:5173/?line=North-South%20Line&station=Somerset&survey=1
Tanah Merah: http://localhost:5173/?line=East-West%20Line&station=Tanah%20Merah&survey=1
Tanjong Pagar: http://localhost:5173/?line=East-West%20Line&station=Tanjong%20Pagar&survey=1
Woodlands: http://localhost:5173/?line=North-South%20Line&station=Woodlands&survey=1
Yishun: http://localhost:5173/?line=North-South%20Line&station=Yishun&survey=1
```

---

## 🎯 Usage Instructions

### For Stations (Platform QR Codes)
1. Use URLs with `line` and `station` parameters
2. Place QR codes on platform pillars or walls
3. Commuters scan while waiting for trains

### For Train Cabins (In-Train QR Codes)
1. Use URLs with `line` and `asset` parameters
2. Place QR codes inside train cars
3. Asset ID helps identify specific cabins for maintenance issues

### Production Deployment
Replace `http://localhost:5173` with your production domain:
```
https://feedback.smrt.com.sg/?line=North-South%20Line&station=Orchard&survey=1
```

---

## 📊 QR Code Generation Tools

**Recommended Tools:**
- QR Code Generator: https://www.qr-code-generator.com/
- QR Code Monkey: https://www.qrcode-monkey.com/
- Bulk QR Generator: https://www.qr-code-generator.com/solutions/bulk-qr-code-generator/

**SMRT Branding:**
- Add SMRT logo in center of QR code
- Use SMRT Red (#EF3634) as QR code color
- Add "Scan for Feedback" text below QR code

---

**Total URLs Generated:** 50+ station URLs + cabin variations
**Last Updated:** December 16, 2025



