# Jira Worklog Tracker - Firefox Extension

A Firefox extension that displays your daily Jira worklog hours directly on the browser toolbar icon.

## Features

- Shows total logged hours for today on the browser icon badge
- Quick popup view of all issues worked on today
- Automatic periodic refresh in the background
- Secure credential storage using browser's built-in storage API

---

## Build Instructions

### Prerequisites

- **Operating System:** Windows 10/11, macOS 10.15+, or Linux (Ubuntu 20.04+)
- **Software Required:**
  - [Node.js](https://nodejs.org/) v18.0.0 or higher (includes npm)
  - A ZIP utility (built into the build script)

### Step 1: Install Node.js

Download and install Node.js from https://nodejs.org/

Verify installation:

```bash
node --version   # Should output v18.0.0 or higher
npm --version    # Should output 9.0.0 or higher
```

### Step 2: Clone or Download Source Code

```bash
git clone git@github.com:naskoos/JiraWorklogs.git
cd jira-worklog-tracker
```

Or extract the source code ZIP file and navigate to the folder.

### Step 3: Install Dependencies

```bash
npm install
```

> Note: This extension has minimal dependencies (only used for building/zipping).

### Step 4: Build the Extension

Run the build script:

```bash
npm run build
```

This will:
1. Validate all required files exist
2. Create a `dist/` folder
3. Copy all extension files to `dist/`
4. Generate `jira-worklog-tracker.zip` ready for submission

### Step 5: Verify the Build

The output ZIP file (`jira-worklog-tracker.zip`) will contain:

```
jira-worklog-tracker.zip
├── manifest.json
├── background.js
├── popup.html
├── popup.js
├── popup.css
└── icons/
    └── icon-48.png
```

---

## Project Structure

```
jira-worklog-tracker/
├── manifest.json       # Extension manifest
├── background.js       # Background script for badge updates
├── popup.html          # Popup UI markup
├── popup.js            # Popup logic
├── popup.css           # Popup styles
├── icons/
│   └── icon-48.png     # Extension icon
├── build.js            # Build script
├── package.json        # npm configuration
└── README.md           # This file
```

---

## npm Scripts

| Script | Command | Description |
|--------|---------|-------------|
| build | `npm run build` | Build and package the extension |
| clean | `npm run clean` | Remove dist folder and ZIP file |

---

## Development

### Load Extension Temporarily (for testing)

1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on..."
4. Select the `manifest.json` file from the project folder

### Manual Build (without Node.js)

If you prefer not to use Node.js, you can manually create the ZIP:

1. Select all extension files (manifest.json, background.js, popup.html, popup.js, popup.css, icons/)
2. Create a ZIP archive
3. Ensure manifest.json is at the root level of the ZIP (not inside a subfolder)

---

## Technical Details

- **Manifest Version:** 2
- **Minimum Firefox Version:** 142.0
- **Permissions Used:**

| Permission | Purpose |
|------------|---------|
| `storage` | Store user credentials and cached data locally |
| `alarms` | Schedule periodic badge updates |
| `activeTab` | Access current tab when needed |
| `https://*.atlassian.net/*` | Connect to Jira API |

---

## Data Collection Disclosure

This extension does **not** collect or transmit any user data to third-party servers. 

All data (Jira credentials) is stored locally in the browser using the `browser.storage.local` API and is only used to communicate with the user's own Jira instance.

### Privacy Summary

- ✅ No analytics or telemetry
- ✅ No data sent to external servers (except user's Jira instance)
- ✅ All credentials stored locally in browser storage
- ✅ Open source code for transparency

---

## Reviewer Notes (for Mozilla Add-ons)

```
BUILD INSTRUCTIONS:

1. Extract the source code ZIP
2. Ensure Node.js v18+ is installed (https://nodejs.org)
3. Open terminal in the extracted folder
4. Run: npm install
5. Run: npm run build
6. Output: jira-worklog-tracker.zip

No transpilation or minification is used. The source code 
is plain JavaScript that runs directly in the browser.

Tested on: Windows 11, macOS 14, Ubuntu 22.04
Node.js version: 18.19.0
npm version: 10.2.3
```

---

## Troubleshooting

### Badge shows "?"
- Check that your Jira credentials are entered correctly in the popup
- Verify you have permission to access the Jira instance
- Check browser console for API errors

### Extension not loading
- Ensure all files are present in the correct structure
- Check that manifest.json has no syntax errors
- Verify Firefox version is 142.0 or higher

---

## License

MIT License

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
