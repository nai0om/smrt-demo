Based on the **SMRT & Zanroo Strategic Partnership** document, here is a breakdown of the features, information architecture, and UX recommendations for the SMRT Webchat Chatbot.

### 1. Feature List for SMRT Webchat Chatbot

[cite_start]This list is derived from the "Commuter Feedback Chatbot" and "Conversational AI" flows detailed in the document[cite: 106, 124].

#### **A. Welcome & Onboarding**
* **Standard Welcome Message:** A friendly greeting that states the bot's purpose immediately.
    * [cite_start]*Example:* "Hello! Welcome to the SMRT Commuter Feedback Chatbot. How can we improve your journey today?"[cite: 115, 116, 117].
* **Context-Aware Greeting (via QR Code):** If the user enters via a QR scan, the bot should recognize their location automatically.
    * [cite_start]*Example:* "Welcome to SMRT Feedback! How was your ride on the **North-South Line** today?"[cite: 129, 131].

#### **B. Quick Menu (Main Navigation)**
[cite_start]Instead of making the user type, provide instant buttons (chips) for the main actions[cite: 118, 119, 120]:
* **Feedback:** General comments about the ride.
* **Report Issue:** Specific reporting for breakdowns or urgent matters.
* **Survey:** A structured feedback loop.

#### **C. Survey & Feedback Flow**
[cite_start]The document outlines a "multi-step" survey process that replaces static comment boxes[cite: 147]:
* [cite_start]**Star Rating:** Visual input for rating the experience from 1 to 5[cite: 132, 133].
* [cite_start]**Category Selection:** Clickable buttons for common issues to save typing time[cite: 139, 140, 141]:
    * Crowding
    * Cleanliness
    * Temperature
    * Other
* [cite_start]**Free Text Input:** An option to "type your own" feedback if the categories don't fit[cite: 138].

#### **D. Live Agent Handoff (Escalation)**
* **Intelligent Trigger:** If the user reports a negative experience (e.g., "Crowding"), the bot should empathize and offer human help.
* [cite_start]**Handoff Prompt:** "We understand crowding can be an issue... Would you like to speak with a customer service agent about your experience?"[cite: 143, 144].
* **Selection:**
    * "Yes, connect me"
    * [cite_start]"No, that's all"[cite: 145, 146].

---

### 2. Information Checklist (Data Fields)

To make the chatbot effective for SMRT's analytics (as shown in the dashboards on Page 8), the bot must collect or tag the following data during the chat:

* **Commuter Location/Context:**
    * [cite_start]**Train Line:** (e.g., North-South, East-West, Circle)[cite: 129, 168].
    * [cite_start]**Specific Station:** (e.g., Jurong East, Bishan)[cite: 56, 58].
    * [cite_start]**Asset ID:** (e.g., Cabin Car 12B - captured via QR code)[cite: 129].
* **Sentiment Metrics:**
    * [cite_start]**Satisfaction Score:** 1-5 Rating[cite: 133].
    * [cite_start]**Sentiment Tag:** Positive, Negative, or Neutral[cite: 73].
* **Issue Category:**
    * [cite_start]Standard tags like *Crowding, Staff Helpfulness, Cleanliness, Wait Times, Signage Clarity* [cite: 175-180].

---

### 3. How to Improve Survey UX in Webchat

[cite_start]The document highlights moving from "Reactive Noise" to "Proactive Intelligence"[cite: 21]. Here is how to make the survey UX better based on the SMRT/Zanroo design principles:

#### **Use Dynamic QR Codes for "Zero-Click" Context**
* **The Problem:** Asking users to manually select "North-South Line" -> "Jurong East" -> "Platform B" is tedious and leads to drop-offs.
* **The UX Fix:** Place unique QR codes in cabins and stations. When scanned, the chatbot opens *already knowing* the user is in **Cabin Car 12B**. [cite_start]The user skips the "Who/Where are you?" steps and goes straight to giving feedback[cite: 111, 129].

#### **Conversational vs. Form-Based**
* **Don't:** Display a long list of form fields (Name, Email, Line, Rating, Comment).
* **Do:** Ask one question at a time in a conversational bubble. [cite_start]"How was your ride?" is far more engaging than a form label saying "Satisfaction Level"[cite: 131].

#### **Button Chips > Typing**
* **The UX Fix:** Mobile users on a moving train find typing difficult. Provide "Choice Chips" for the most common answers.
* *Example:* Instead of asking "What went wrong?", show buttons for **[Crowding]**, **[Air Con]**, **[Dirt]**. [cite_start]This captures "structured, quantifiable data" instantly[cite: 148].

#### **Empathy and Closing the Loop**
* **The UX Fix:** Automated responses should not sound robotic. If a user rates 1 star, the bot should acknowledge the pain point immediately.
* *Example:* "We understand crowding can be an issue. Your feedback is valuable." [cite_start]This makes the user feel heard before the chat even ends[cite: 143].

**Would you like me to draft a sample conversation script for the "Report Issue" flow to see how these steps look in practice?**