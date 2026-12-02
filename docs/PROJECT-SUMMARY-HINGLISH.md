# snip — Link Shortener: Humne kya-kya banaya (Hinglish summary)

**Live site:** https://link-shortener-umber-phi.vercel.app
**GitHub repo:** https://github.com/Anu7891/link-shortener

Ye document batata hai ki is project mein shuru se lekar ab tak kya-kya kiya gaya, kyun kiya gaya, aur code kaise kaam karta hai. Interview ya portfolio mein explain karne ke liye bhi ye kaam aayega.

---

## 1. Project kya hai?

Ye ek **link shortener** hai, matlab Bitly jaisa tool. Aap ek lamba URL daalte ho, jaise:

```
https://www.amazon.in/s?k=wireless+headphones&rh=n%3A1388921031&ref=nb_sb_noss
```

aur ye aapko ek chhota link deta hai:

```
https://link-shortener-umber-phi.vercel.app/headphones-deal
```

Jab koi us chhote link pe click karta hai, to server use original URL pe bhej deta hai (redirect) aur click count +1 kar deta hai.

---

## 2. Step-by-step safar (timeline)

### Step 1: Simple version (Node.js + Express)
- Shuru mein ek basic app banaya: Express server, ek HTML page, aur links ek `links.json` file mein save hote the.
- Features: URL short karna, redirect, click count, copy button, 404 page.
- Local pe test kiya: short link bana, redirect hua, galat URL pe error aaya.

### Step 2: GitHub pe push
- Aapke account pe `Anu7891/link-shortener` naam ka repo banaya (Create button aapne dabaya).
- Claude GitHub App ko is repo ka access diya, phir code push kiya.

### Step 3: Vercel pe free deploy
- **Problem:** Vercel "serverless" hai, matlab server hamesha chalu nahi rehta aur files save nahi hoti. Isliye `links.json` wahan kaam nahi karti.
- **Solution:** code ko **serverless functions** (`/api` folder) mein badla aur links save karne ke liye **Upstash Redis** (free database) joda.
- Vercel pe project import kiya. Email verification aapne ki, aur Upstash ki terms aapki permission se accept ki.
- **Ek bug aaya:** database ban gaya tha, lekin project se connect nahi hua, isliye link banane pe 500 error aa raha tha. Database ko project se connect kiya (prefix `KV`) aur dobara deploy kiya, tab jaake theek hua.

### Step 4: UI redesign (2 baar)
- Pehla redesign dark aur purple gradient wala tha. Aapne kaha ki ye "AI jaisa" lag raha hai, jo sahi tha, kyunki glow, gradient text aur "How it works" ke 3 cards AI templates ki pehchaan hain.
- Doosra design peela "ticket" style tha. Aapko wo bhi professional nahi laga.

### Step 5: Version 2, ek proper product jaisa (abhi wala)
Ab app ko waise banaya jaise 3–4 saal ka experienced developer banata: saaf structure, TypeScript, tests, aur asli features.

---

## 3. Abhi app mein kya-kya features hain

| Feature | Kya karta hai |
| --- | --- |
| Short link | Random 6-character code banata hai. Isme `0/O`, `1/l/I` jaise confusing letters nahi aate. |
| Custom ending | Aap khud naam de sakte ho, jaise `/my-portfolio`. Agar naam pehle se liya hua hai to "already taken" error aata hai. |
| Click tracking | Har link ke total clicks aur "last kab click hua", dono dikhte hain. |
| QR code | Har link ka QR code, jise PNG mein download bhi kar sakte ho. |
| Your links list | Aapke banaye links ki list, search, website ka favicon, aur copy, open, remove ke buttons. |
| Dark mode | Light, dark ya system theme. Header ke icon se badal sakte ho. |
| Keyboard shortcut | Kahin bhi `/` dabao to input box pe focus aa jata hai. |
| Sample links | "Try it with" ke buttons se bina kuch paste kiye demo dekh sakte ho. |
| 404 page | Galat short link kholne pe saaf error page dikhta hai. |
| Mobile friendly | Phone pe bhi sab theek dikhta hai. |

**"Your links" list browser mein save hoti hai (localStorage),** isliye login ki zaroorat nahi padti aur doosre log aapki list nahi dekh sakte.

---

## 4. Tech stack (kya use kiya aur kyun)

| Cheez | Kya use kiya | Kyun |
| --- | --- | --- |
| Frontend | React 18 + TypeScript + Vite | Industry standard hai. TypeScript se bugs pehle pakde jaate hain. Vite fast hai. |
| Styling | Plain CSS + design tokens (CSS variables) | Light/dark theme ek jagah se control hota hai, aur koi heavy library nahi chahiye. |
| Backend | Vercel Serverless Functions (Node.js) | Free hai aur server manage nahi karna padta. |
| Database | Upstash Redis | Free hai, fast hai, aur Vercel ke saath seedha judta hai. |
| Testing | Vitest | Validation ke 12 unit tests hain. |
| Hosting | Vercel | GitHub pe push karte hi auto deploy ho jata hai. |

---

## 5. Folder structure samjho

```
api/                  ← Backend (Vercel pe serverless functions banke chalte hain)
  shorten.js          ← Naya short link banata hai (POST /api/shorten)
  stats.js            ← Clicks ka data deta hai (GET /api/stats)
  redirect.js         ← /abc123 kholne pe original URL pe bhejta hai, aur click count karta hai
lib/
  store.js            ← Database ka kaam: Redis (live) ya JSON file (local)
  validate.js         ← URL aur custom ending sahi hai ya nahi, ye check karta hai
  http.js             ← Chhote helper functions
src/                  ← Frontend (React)
  components/         ← UI ke parts: Header, form, links table, QR dialog, icons
  hooks/              ← Reusable logic: theme, toast, localStorage, copy
  lib/                ← API calls aur formatting (jaise "2 minutes ago")
  styles.css          ← Saari styling
tests/                ← Unit tests
dev-server.js         ← Local pe API chalane ke liye
vercel.json           ← Vercel ko batata hai ki /abc123 ko redirect function pe bhejo
```

---

## 6. Andar se kaise kaam karta hai (flow)

**Link banana:**
1. User URL daalta hai, chahe to custom ending bhi, aur "Create short link" dabata hai.
2. React app `POST /api/shorten` ko call karta hai.
3. Backend URL check karta hai: http/https hai ya nahi, bahut lamba to nahi, aur kahin ye pehle se short link to nahi.
4. Redis mein `HSETNX` se link save hota hai. Ye "atomic" hai, matlab agar do log ek hi time pe same naam lein, to sirf ek ko milega.
5. Short link wapas aata hai, screen pe dikhta hai aur list mein add ho jata hai.

**Link kholna:**
1. Koi `/headphones-deal` kholta hai.
2. `vercel.json` ka rewrite use `api/redirect.js` pe bhejta hai.
3. Redis se original URL milta hai, click count +1 hota hai, aur 302 redirect ho jata hai.
4. Agar link nahi mila to 404 page dikhta hai.

---

## 7. Experienced developer wali cheezein jo add ki

- **TypeScript:** type safety ke liye.
- **Validation ek jagah (`lib/validate.js`):** saath mein uske unit tests bhi hain.
- **Race condition se bachav:** custom ending ke liye atomic insert (`HSETNX`).
- **Batch API:** 10 links ke clicks ek hi request mein aate hain, 10 alag requests nahi lagti.
- **Proxy-aware URL:** Vercel ya Vite proxy ke peeche bhi short link ka sahi domain banta hai. (Ek bug aaya tha jisme `https,http://` ban raha tha, use fix kiya.)
- **Accessibility:** har input ka label hai, keyboard se chalta hai, focus dikhta hai, screen reader ke liye `aria-live` hai, aur reduced motion ka respect hota hai.
- **Error messages saaf hain:** "That alias is already taken", "Only http and https links can be shortened", waghera.
- **Achha README:** live demo, screenshots, API docs aur "deploy your own" steps ke saath.

---

## 8. Local pe kaise chalayein

```bash
git clone https://github.com/Anu7891/link-shortener.git
cd link-shortener
npm install
npm run dev     # UI: http://localhost:5173
npm test        # tests chalao
```

---

## 9. Aage kya kar sakte ho (ideas)

- **Custom domain:** jaise `anu.link`, taaki links aur chhote dikhein. Vercel → Domains mein add karte hain.
- **Login (Auth):** taaki aapke links har device pe dikhein. Clerk ya NextAuth se ho sakta hai.
- **Analytics graph:** har din kitne clicks aaye, kis desh se aaye, kaunse device se aaye.
- **Link expiry:** link X din baad apne aap band ho jaye.
- **Rate limiting:** spam rokne ke liye, ek IP se ek minute mein kitne link ban sakte hain, uski limit.

---

*Last updated: 2 December 2026*
