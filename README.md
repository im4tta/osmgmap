# Google Maps ↔ OpenStreetMap Cross-Validator

An advanced, high-performance open-source userscript designed for **Google Local Guides** to audit mapping discrepancies in real-time. By overlaying live OpenStreetMap (OSM) datasets directly onto the Google Maps viewport via a transparent interactive canvas, this tool reveals missing places and out-of-sync markers instantly.

---

## ⚡ Core Features

* **Interactive SVG HUD Canvas Overlay**: Displays OSM features as dimmed glowing radar rings right over the map imagery. Every single dot is fully clickable.
* **Precision Vector Linker**: Clicking an item draws a dynamic, dashed laser connector line from the OSM coordinate node to the precise tip of the active red Google Maps pinpoint.
* **Geodetic Distance Fact-Checking**: Automatically calculates real ground spatial distances in meters. If a name matches but the physical markers drift apart by more than **12 meters**, an instant warning banner flashes to signal placement errors.
* **Automated Audit Matrix**: Built-in client-side token intersection algorithm scrapes active Google Map panels and calculates textual spelling accuracy profiles.
* **Seamless Khmer & English Localization**: Fully local-ready. Swap between native scripts and English globally on the fly with a single header switch.
* **UTF-8 CSV Data Export Engine**: Download surveyed features into Excel-ready CSV files containing proper Byte Order Mark (BOM) configurations to prevent Khmer font breaking.

---

## 📊 Matrix Audit Interface & Filters

The UI layout sits completely full-width without clipping issues or vertical clutter, utilizing a clean, draggable control deck layout:

| Filter Interface Button | Monitored OpenStreetMap Key Maps |
| --- | --- |
| **All / ទាំងអស់** | Combined node queries for amenities, shops, historic sites, and tourism. |
| **🍔 Food / អាហារ** | Fine-tuned filters for restaurants, cafes, food courts, and fast food. |
| **🛍️ Shops / ហាង** | Scans everything from small convenience stores to large retail malls. |
| **🏛️ Tour / ដើរលេង** | Maps unique historical plaques, artwork, attractions, and tourism nodes. |
| **🏥 Civic / សហគមន៍** | Traverses vital social services (schools, clinics, places of worship, police). |

---

## 🛠️ Quick Installation Guide

> **Prerequisite:** Make sure you have a browser extension manager installed, such as [Tampermonkey](https://www.google.com/search?q=https%3A%2F%2Fwww.tampermonkey.net%2F) or [Violentmonkey](https://www.google.com/search?q=https%3A%2F%2Fviolentmonkey.github.io%2F).

1. Click on the script instance inside [GreasyFork](https://greasyfork.org/en/users/1521461-metta) or download the source code from [GitHub](https://github.com/im4tta/osmgmap).
2. Tap the **Install** trigger when your extension dashboard intercepts the compilation code array.
3. Launch or reload your target map window: `[https://www.google.com.kh/maps/](https://www.google.com.kh/maps/)`
4. Use the **ℹ️** helper button inside the panel header for active operational tips!