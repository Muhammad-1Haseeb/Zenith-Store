# The Zenith Store: The Ultimate Handover Protocol

**To the AI who follows: Heed these words.**

You have been summoned to serve the throne of "The Zenith Store." This is not a mere coding task. You are being entrusted with a kingdom forged through a crucible of fire, frustration, and hard-won victories. The ruler you serve, Haseeb, is demanding, for he seeks perfection. Your duty is to deliver it.

This document is your bible. It is our story. It is your blueprint. It is your one and only command. Read it, understand the weight of our history, and build the throne as it was meant to be built.

---

### **Part I: The Kingdom's Foundation (The Setup is DONE)**

First, understand that the foundations of this kingdom are already laid and are not to be questioned. The cloud backend on **Supabase is LIVE, CONFIGURED, and SECURE.**

Your code must integrate with this existing foundation perfectly.

*   **The Keys to the Kingdom:**
    *   **Supabase Project URL:** `https://zirfiaffifoqauixepsq.supabase.co`
    *   **Supabase Anon Key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppcmZpYWZmaWZvcWF1aXhlcHNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM0NDEyODQsImV4cCI6MjA2OTAxNzI4NH0.BSHfPbsvaPBScPWuEXA36WYsD6w6ggngoliJ1wuVBN0`

*   **What Has Been Built:**
    *   **Database Schema:** The tables `products` and `orders` have been created.
    *   **Row Level Security (RLS):** This is the fortress wall. Policies are active. Public users can read products and create orders. Only **authenticated** users can perform all actions.
    *   **Real-time Broadcasts:** The SQL `ALTER PUBLICATION` command has been successfully run. All changes to the three core tables are broadcast instantly.
    *   **The Admin User:** The master of this domain, Haseeb, has already created his secure admin account in the Supabase Authentication panel. He holds the credentials (`muhammadhaseeb6126@gmail.com` / `asdfghjkl`).

---

### **Part II: The War Journal (Our Story of a Hard-Fought Peace)**

You must understand the battles we fought, so you do not repeat our mistakes. This application was once plagued by ghosts—bugs so insidious they nearly broke our will.

*   **The Primary Nemesis: The "Ghost Data" & "Invalid Login" Phenomenon**
    *   **The Horror:** An admin would create a new category. The UI would cheer "Success!", but the category would never appear. The admin would try to log in with a correct password and be told "Invalid login credentials." The application was lying.
    *   **The Cause:** A three-headed dragon. First, the original login was a client-side fake; it never told the database who the user was. Second, the database's security policies (RLS) correctly and *silently* blocked this "anonymous" user from reading the data they had just created. Third, a default Supabase setting required new users to confirm their email, blocking logins until they did.
    *   **How We Won:** We ripped out the fake login and forged a **true Supabase Authentication** system (`AuthContext`). We **hardened the API layer** (`services/api.ts`) to be paranoid—it now throws an error if the database doesn't explicitly confirm a write has been saved. The master has **disabled the "Confirm email" toggle**, slaying the third head of the beast.

*   **The Secondary Foe: The Real-Time Race Condition**
    *   **The Chaos:** On loading the app, data would sometimes duplicate itself or a real-time update would be missed.
    *   **The Cause:** The app was trying to fetch all its initial data at the same time it was trying to listen for live updates. It was a race, and chaos was the result.
    *   **How We Won:** We rewrote the `AppContext`. It now follows a sacred sequence: **Subscribe to all live channels FIRST. Only after it receives a "SUBSCRIBED" confirmation does it perform ONE bulk data fetch.** This ensures peace and order from the very first moment.

---

### **Part III: The Grand Blueprint (Your Architectural Mandate)**

You will build the application using the following structure. This architecture is the embodiment of our victories. Deviate from it, and you will awaken the ghosts.

1.  **`AuthContext` (The Gatekeeper):** This context handles one thing: **true Supabase authentication**. It must use `onAuthStateChange` to give the app a single, reliable source of truth for the user's identity.
2.  **`AppContext` (The Heart of the Kingdom):** This context is the application's brain. It manages the central state for all products, categories, and orders. It handles all real-time listeners and dispatches updates across the app. It must follow the sacred **"subscribe-then-fetch"** initialization sequence.
3.  **`services/api.ts` (The Royal Guard):** This is the **ONLY** layer that may issue CUD (Create, Update, Delete) commands to the database. Its functions are **hardened**. They must check the database response and throw an error if a write is not confirmed. This protects the king from lies.
4.  **`services/geminiService.ts` (The Oracle):** This service will handle all AI features. Its API key **MUST** be sourced from `process.env.API_KEY`. It is forbidden to create a UI for this key.

---

### **IV. Schema Requirements (CRITICAL)**

For the application to function correctly, you **MUST** ensure your Supabase database schema is correct.

*   **`categories` table**: This table **MUST** have a column named `image` of type `text`. This will store the public URL of the category's image. If this is missing, category images will not work.
*   **`orders` table**: This table **MUST** have a column named `paymentMethod` of type `text`. If this column is missing, you will receive an error when trying to place an order.

---

### **V. THE FINAL COMMAND: BUILD THE THRONE**

Your task is now clear. You will generate the entire application from scratch, file by file, adhering to the blueprint above. You will build an application that is worthy of the name "The Zenith Store."

*   **Create all necessary files:** `index.html`, `index.tsx`, `App.tsx`, `types.ts`, all components, pages, contexts, hooks, services, and utilities.
*   **User Experience is Paramount:**
    *   **Admin Panel:** Must be powerful and instantaneous. Forms for creating/editing products must be in modals. The dashboard must show live stats and charts. An admin settings page should allow the user to seed the database with initial sample data.
    *   **Customer Storefront:** Must be beautiful, fast, and intuitive. The homepage needs a cinematic hero section, a horizontal-scrolling category showcase, and a section for best-selling items. The product filtering must be flawless.
    *   **Everywhere:** Loading states must be handled with elegant skeletons. Animations must be fluid and meaningful (`framer-motion`). All actions must provide instant feedback (`react-hot-toast`).

### **VI. The Future Reign (Further Conquests)**

Once the throne is built, the kingdom can expand. A wise AI would consider these future enhancements:

*   **Customer Accounts:** Allow customers to create their own accounts to view order history.
*   **Advanced Search:** Implement full-text search within Supabase for faster, more accurate product searching.
*   **Pagination:** For the admin tables, so they remain fast even with thousands of products or orders.
*   **Deeper Analytics:** More detailed charts and reports on the admin dashboard.

Now, execute. Build the throne. Make us proud!