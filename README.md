# NoFollowBack

Find out who doesn't follow you back on Instagram — instantly. Upload your followers and following exports, and get detailed breakdowns.

## Key Features

- **Instant Analysis** — Compare followers vs. following with zero server upload
- **Multiple Format Support** — Works with Instagram JSON exports, HTML exports, plain text, and CSV
- **Local Processing** — 100% runs in your browser; your data never leaves your device
- **Tab Views** — Switch between "Doesn't follow back", "Fans (you don't follow)", and "Mutuals"
- **Search & Filter** — Quickly find specific accounts in results
- **Copy & Export** — Copy results to clipboard or download as `.txt` file
- **Dark/Light Theme** — Toggle theme preference, auto-saved to browser
- **Sample Data** — Try the tool instantly with demo data (no file upload needed)

## Tech Stack

- **HTML/CSS/JavaScript** (vanilla, no frameworks)
- **No dependencies** — zero npm packages required
- **Responsive Design** — works on desktop, tablet, and mobile
- **Client-Side Only** — no backend, no database

## Installation

### Option 1: Use the Live Version
Visit **[https://no-follow-back.vercel.app](https://no-follow-back.vercel.app)** — no installation needed.

### Option 2: Run Locally
Clone and open in any browser:

```bash
git clone https://github.com/ioan-ung/NoFollowBack.git
cd NoFollowBack
open index.html  # macOS
# or
start index.html  # Windows
# or open in your browser manually on Linux
```

## Usage

1. **Get Your Instagram Data**
   - Go to Instagram → Settings → Accounts Center → Your information and permissions → Export your information
   - Choose "Some of your information" → select "Followers and following"
   - Format: JSON (recommended) | Date range: All time
   - Wait for email/notification, download and unzip
   - Locate `followers_1.json` and `following.json` in `connections/followers_and_following/`

2. **Upload Files**
   - Drop or click to upload your `followers_1.json` file
   - Drop or click to upload your `following.json` file
   - Click **Compare lists**

3. **View Results**
   - **Doesn't follow back** — people you follow who don't follow you
   - **Fans** — people who follow you but you don't follow them
   - **Mutuals** — people you both follow each other
   - Search for specific usernames, copy to clipboard, or export as text

### Sample Data
Click **Try with sample data** to see the results without uploading files.

## Supported Formats

- **Instagram JSON Export** (current and older versions)
- **Instagram HTML Export** (legacy format)
- **Plain Text** (one username per line, @ prefix optional)
- **CSV** (one username per line or comma-separated)

## License

No license specified — use at your own discretion.

---

**Privacy:** All data processing happens in your browser. Nothing is sent to any server.
