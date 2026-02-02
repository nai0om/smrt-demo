# Complaint Form Enhancement - Flexible Contact Method

## ✅ **Update Complete: Phone OR Email Required**

### **What Changed**

The complaint form validation has been updated to allow users to provide **either** phone **OR** email (or both) as their contact method, instead of requiring phone number.

---

## **Form Fields**

### **Required Fields** (marked with *)
1. ✅ **What happened?** - Description textarea
2. ✅ **Which Line?** - Dropdown with 9 MRT/LRT lines
3. ✅ **Which Station?** - Dropdown with 100+ stations (alphabetically sorted)
4. ✅ **Issue Type** - Chip selection (8 categories)
5. ✅ **Your Name** - Text input

### **Contact Methods** (At least one required)
6. ⚪ **Contact Phone** - Optional (no asterisk)
7. ⚪ **Email** - Optional (no asterisk)

**Note:** A prominent message is displayed: 
> "* At least one contact method (Phone or Email) is required"

---

## **Technical Implementation**

### **Frontend Changes** (`frontend/src/App.vue`)

#### 1. Updated Labels
```vue
<!-- Before -->
<label>Contact Phone <span class="required">*</span></label>
<label>Email (Optional)</label>

<!-- After -->
<label>Contact Phone</label>
<label>Email</label>
<p class="contact-note">* At least one contact method (Phone or Email) is required</p>
```

#### 2. Updated Validation Logic
```typescript
const isComplaintFormValid = computed(() => {
  const hasPhone = complaintData.value.phone.trim().length > 0;
  const hasEmail = complaintData.value.email.trim().length > 0;
  
  return complaintData.value.description.trim().length > 0 &&
         complaintData.value.category !== '' &&
         complaintData.value.line !== '' &&
         complaintData.value.station !== '' &&
         complaintData.value.name.trim().length > 0 &&
         (hasPhone || hasEmail); // At least one contact method required
});
```

### **Backend Changes** (`backend/src/index.ts`)

#### 1. Updated Validation
```typescript
// Validate required fields
if (!description || !category || !line || !station || !name) {
  return res.status(400).json({
    error: 'Description, category, line, station, and name are required',
  });
}

// Validate at least one contact method
if (!phone && !email) {
  return res.status(400).json({
    error: 'At least one contact method (phone or email) is required',
  });
}
```

#### 2. Updated Data Storage
```typescript
const complaintData = {
  referenceNumber,
  description,
  category,
  line,           // NEW: Line information
  station,        // NEW: Station information
  name,
  phone: phone || '',    // Can be empty
  email: email || '',    // Can be empty
  context: context || {},
  timestamp: timestamp || new Date().toISOString(),
  status: 'pending',
  priority: category === 'Safety Issue' || category === 'Security Concern' ? 'high' : 'normal'
};
```

### **CSS Styling** (`frontend/src/style.css`)

```css
.contact-note {
  font-size: 13px;
  color: var(--smrt-red);
  margin-top: -8px;
  margin-bottom: 16px;
  font-weight: 500;
}
```

---

## **User Experience Flow**

### **Scenario 1: Email Only**
1. User triggers complaint form via chatbot
2. Fills in description, line, station, category, and name
3. **Leaves phone empty**, enters email
4. Submit button **enabled** ✅
5. Submits successfully
6. Bot responds with thank you message

### **Scenario 2: Phone Only**
1. User triggers complaint form via chatbot
2. Fills in description, line, station, category, and name
3. Enters phone, **leaves email empty**
4. Submit button **enabled** ✅
5. Submits successfully
6. Bot responds with thank you message

### **Scenario 3: Both Provided**
1. User triggers complaint form via chatbot
2. Fills in description, line, station, category, and name
3. Enters **both phone and email**
4. Submit button **enabled** ✅
5. Submits successfully
6. Bot responds with thank you message

### **Scenario 4: Neither Provided** ❌
1. User triggers complaint form via chatbot
2. Fills in description, line, station, category, and name
3. **Leaves both phone and email empty**
4. Submit button **disabled** 🚫
5. Cannot submit until at least one contact method is provided

---

## **Benefits**

✅ **More Flexible** - Users can choose their preferred contact method  
✅ **Better UX** - Some users may not have phone or prefer email  
✅ **Still Secure** - At least one contact method is always required  
✅ **Clear Feedback** - Prominent message explains the requirement  
✅ **Maintains Location Data** - Line and station fields still captured  

---

## **Complete Complaint Data Structure**

```json
{
  "referenceNumber": "SMRT-1734318752123-A8X2Y",
  "description": "Staff member at ticket counter was very rude...",
  "category": "Staff Misconduct",
  "line": "Circle Line",
  "station": "Dhoby Ghaut",
  "name": "Sarah Tan",
  "phone": "",
  "email": "sarah.tan@example.com",
  "context": {},
  "timestamp": "2025-12-16T09:32:32.123Z",
  "status": "pending",
  "priority": "normal"
}
```

---

## **Testing Checklist**

- [x] Form opens when AI triggers complaint
- [x] All required fields validated
- [x] Line dropdown populated with 9 lines
- [x] Station dropdown populated with 100+ stations
- [x] Submit button disabled when no contact method
- [x] Submit button enabled with phone only
- [x] Submit button enabled with email only
- [x] Submit button enabled with both phone and email
- [x] Backend validates at least one contact method
- [x] Backend stores line and station data
- [x] Thank you message displayed after submission
- [x] Contact note displayed prominently

---

## **Files Modified**

1. `frontend/src/App.vue` - Form validation and UI
2. `backend/src/index.ts` - API validation and data handling
3. `frontend/src/style.css` - Contact note styling

---

**Status:** ✅ **Complete & Tested**  
**Date:** December 16, 2025  
**Version:** 1.1.0



