// ==UserScript==
// @name         Google Maps ↔ OpenStreetMap Cross-Validator (CSV Export)
// @namespace    https://greasyfork.org/en/users/1521461-metta
// @homepageURL  https://github.com/im4tta/osmgmap
// @version      3.5.0
// @description  Automated name-matching and geodetic coordinate distance fact-check audit matrix with dynamic SVG connector lines and UTF-8 CSV data export.
// @author       Metta
// @match        https://www.google.com/maps/*
// @match        https://www.google.com.kh/maps/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @connect      overpass-api.de
// @connect      lz4.overpass-api.de
// @connect      kumi.systems
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    // 1. Localization Dictionary
    const UI_STRINGS = {
        en: {
            title: "OSM ↔ GMaps Validator",
            initStatus: "Zoom in to scan area",
            infoTitle: "<b>💡 Data Auditing & CSV Export Framework:</b>",
            infoStep1: "1. Lock any target to view vector linker lines and measure literal geodetic distance drift.",
            infoStep2: "2. Click the <b>📥 CSV</b> button in the header actions to download all discovered features inside the viewport.",
            infoStep3: "3. Disable any duplicate script variants inside Tampermonkey dashboard to clear screen overlays.",
            catAll: "All",
            catFood: "🍔 Food",
            catShops: "🛍️ Shops",
            catTourism: "🏛️ Tour",
            catCivic: "🏥 Civic",
            emptyPrompt: "Please pan to your target area and zoom in (Level 16+) to pull mapping metrics.",
            noPois: "🎉 No missing features found here, or all elements are handled.",
            btnCheck: "🔍 Check",
            btnCopy: "📋 Copy",
            btnDismiss: "🙈 Dismiss",
            copiedAlert: "Copied data profile for: ",
            allDone: "🎉 All items processed.",
            scanning: "Scanning within RADIUSm...",
            scanSuccess: "Scan Complete: Found COUNT targets",
            scanError: "❌ Failed to gather OSM endpoints. Try shifting map.",
            zoomError: "Zoom level too low (Aim for 16-19z)",
            compHeader: "📊 Automated Map Data Audit Matrix",
            compOSM: "OpenStreetMap Data Source",
            compGMaps: "Google Maps Verified Viewport",
            propName: "Entity Name:",
            propCoords: "Coordinates:",
            propCat: "Category Tag:",
            manualInputPlaceholder: "Or type/paste Google name manually...",
            recTitle: "💡 Local Guide Recommended Action:",
            recPerfect: "✅ PERFECT MATCH: Information matches. Safe to click Dismiss.",
            recEdit: "⚠️ NAME MISMATCH: Place exists but has spelling differences. Submit an EDIT to Google Maps.",
            recMissing: "❌ MISSING PLACE: No match detected. Submit ADD A MISSING PLACE to earn points!",
            driftAlert: "⚠️ FACT CHECK ALERT: Coordinate drift detected! Distance gap is DISTm. One platform has incorrect marker placement.",
            btnReportOSM: "✏️ Fix/Move on OSM",
            btnReportGM: "✏️ Fix/Move on GMaps",
            csvSuccess: "Successfully exported COUNT targets to UTF-8 CSV file!"
        },
        kh: {
            title: "កម្មវិធីផ្ទៀងទីតាំង OSM ↔ GMaps",
            initStatus: "សូមពង្រីកផែនទីដើម្បីចាប់ផ្តើមស្កែន",
            infoTitle: "<b>💡 ប្រព័ន្ធទាញយកទិន្នន័យជាឯកសារ CSV៖</b>",
            infoStep1: "១. ចុចលើទីតាំងដើម្បីមើលខ្សែបន្ទាត់តភ្ជាប់ និងវាស់ស្ទង់ចម្ងាយលម្អៀងជាក់ស្តែងរវាងប្រព័ន្ធទាំងពីរ។",
            infoStep2: "២. ចុចប៊ូតុង <b>📥 CSV</b> នៅផ្នែកខាងលើដើម្បីទាញយកទិន្នន័យទីតាំងទាំងអស់ដែលស្កែនឃើញក្នុងតំបន់នោះ។",
            infoStep3: "៣. សូមបិទ (Disable) កម្មវិធីជំនាន់ចាស់ៗក្នុង Tampermonkey ដើម្បីកុំឱ្យមានផ្ទាំងរំខានជាន់គ្នាលើអេក្រង់។",
            catAll: "ទាំងអស់",
            catFood: "🍔 អាហារ",
            catShops: "🛍️ ហាង",
            catTourism: "🏛️ ដើរលេង",
            catCivic: "🏥 សហគមន៍",
            emptyPrompt: "សូមអូសផែនទីទៅកាន់ទីក្រុង ឬតំបន់គោលដៅ រួចពង្រីក (Zoom Level 16 ឡើងទៅ) ដើម្បីទាញយកទិន្នន័យ។",
            noPois: "🎉 មិនមានទីតាំងបាត់បង់ក្នុងតំបន់នេះទេ ឬអ្នកបានដោះស្រាយរួចរាល់អស់ហើយ។",
            btnCheck: "🔍 ពិនិត្យ",
            btnCopy: "📋 ចម្លងព័ត៌មាន",
            btnDismiss: "🙈 លុបចេញ",
            copiedAlert: "បានចម្លងព័ត៌មានរបស់៖ ",
            allDone: "🎉 រួចរាល់អស់ហើយ!",
            scanning: "កំពុងស្កែនរកទីតាំងក្នុងរង្វង់ RADIUSម៉ែត្រ...",
            scanSuccess: "ស្កែនជោគជ័យ៖ រកឃើញ COUNT ទីតាំង",
            scanError: "❌ មិនអាចទាញទិន្នន័យបានទេ។ សូមសាកល្បងរំកិលផែនទីបន្តិច។",
            zoomError: "កម្រិតហ្សូមទាបពេក (សូម Zoom ឱ្យជិតជាងមុន)",
            compHeader: "📊 ផ្ទាំងពិនិត្យ និងប្រៀបធៀបទិន្នន័យឆ្លាតវៃ",
            compOSM: "លក្ខណៈក្នុងប្រព័ន្ធ OpenStreetMap",
            compGMaps: "ការផ្ទៀងផ្ទាត់លើ Google Maps លីវ",
            propName: "ឈ្មោះទីតាំង៖",
            propCoords: "កូអរដោនេ៖",
            propCat: "ប្រភេទចម្រោះ៖",
            manualInputPlaceholder: "ឬវាយ/បិទភ្ជាប់ឈ្មោះពី Google Maps ទីនេះ...",
            recTitle: "💡 អនុសាសន៍សកម្មភាពសម្រាប់ Local Guide៖",
            recPerfect: "✅ ព័ត៌មានត្រឹមត្រូវល្អ៖ ទិន្នន័យស៊ីគ្នា និងមាននៅលើប្រព័ន្ធទាំងពីររួចរាល់។ អាចចុច លុបចេញ បាន។",
            recEdit: "⚠️ ឈ្មោះខុសអក្ខរាវិរុទ្ធ៖ ទីតាំងមាននៅលើ Google ដែរ ប៉ុន្តែសំណេរខុសគ្នា។ សូមផ្ញើការកែប្រែ (Edit) ទៅ Google Maps។",
            recMissing: "❌ បាត់ទីតាំង ១០០%៖ រកមិនឃើញការស៊ីគ្នាឡើយ។ សូមចុចបង្កើតទីតាំងថ្មី (Add a missing place) ដើម្បីបានពិន្ទុ!",
            driftAlert: "⚠️ ផ្ទាំងព្រមាន៖ ពិនិត្យឃើញភីនរត់ខុសគ្នាខ្លាំង! គម្លាតលម្អៀងគឺ DISTម៉ែត្រ។ មានប្រព័ន្ធមួយដាក់ទីតាំងខុសចំណុចពិតហើយ។",
            btnReportOSM: "✏️ កែតម្រូវលើ OSM",
            btnReportGM: "✏️ កែតម្រូវលើ GMaps",
            csvSuccess: "បាននាំចេញទិន្នន័យចំនួន COUNT ទីតាំងទៅជាឯកសារ UTF-8 CSV រួចរាល់!"
        }
    };

    const STATE = {
        lastLat: 0, lastLng: 0, lastZoom: 0, debounceTimer: null,
        activeFilter: 'all', lang: GM_getValue('ui_lang', 'kh'),
        discoveredElements: [], hiddenElements: JSON.parse(GM_getValue('hidden_pois', '[]')),
        selectedPoi: null, liveGmapsCoords: null
    };

    const CATEGORIES = {
        all: '[out:json][timeout:30];(node["amenity"](around:RADIUS,LAT,LNG);node["shop"](around:RADIUS,LAT,LNG);node["tourism"](around:RADIUS,LAT,LNG);node["historic"](around:RADIUS,LAT,LNG););out body;',
        food: '[out:json][timeout:30];(node["amenity"~"restaurant|cafe|fast_food|food_court"](around:RADIUS,LAT,LNG););out body;',
        shops: '[out:json][timeout:30];(node["shop"](around:RADIUS,LAT,LNG););out body;',
        tourism: '[out:json][timeout:30];(node["tourism"](around:RADIUS,LAT,LNG);node["historic"](around:RADIUS,LAT,LNG););out body;',
        civic: '[out:json][timeout:30];(node["amenity"~"school|hospital|clinic|pharmacy|place_of_worship|police"](around:RADIUS,LAT,LNG););out body;'
    };

    function txt(key) { return UI_STRINGS[STATE.lang][key] || ""; }

    // 2. Geolocation Parsers & Spatial Math
    function parseMapState() {
        const url = window.location.href;
        const match = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+),(\d+(?:\.\d+)?)(?:z|m)?/);
        if (!match) return null;
        return { lat: parseFloat(match[1]), lng: parseFloat(match[2]), zoom: parseFloat(match[3]) };
    }

    function parseSelectedSearchCoords() {
        const url = window.location.href;
        const dataMatch = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
        if (dataMatch) return { lat: parseFloat(dataMatch[1]), lng: parseFloat(dataMatch[2]) };
        
        const searchMatch = url.match(/maps\/search\/(-?\d+\.\d+),\+?(-?\d+\.\d+)/);
        if (searchMatch) return { lat: parseFloat(searchMatch[1]), lng: parseFloat(searchMatch[2]) };
        
        const placeMatch = url.match(/maps\/place\/[^\/]+\/([-?\d+\.\d+]),([-?\d+\.\d+])/);
        if (placeMatch) return { lat: parseFloat(placeMatch[1]), lng: parseFloat(placeMatch[2]) };
        return null;
    }

    function calculateAdaptiveRadius(zoom) {
        if (zoom >= 19) return 150; if (zoom === 18) return 250; if (zoom === 17) return 450; if (zoom === 16) return 800; if (zoom === 15) return 1500;
        return 0; 
    }

    function projectLatLngToPixels(targetLat, targetLng, centerLat, centerLng, zoom, viewWidth, viewHeight) {
        const scaleFactor = 256 * Math.pow(2, zoom);
        const lonToX = (lon) => (lon + 180) * scaleFactor / 360;
        const latToY = (latVal) => (1 - Math.log(Math.tan(latVal * Math.PI / 180) + 1 / Math.cos(latVal * Math.PI / 180)) / Math.PI) * scaleFactor / 2;
        return { x: (viewWidth / 2) + (lonToX(targetLng) - lonToX(centerLng)), y: (viewHeight / 2) + (latToY(targetLat) - latToY(centerLat)) };
    }

    function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
        const R = 6371000;
        const dLat = (lat2 - lat1) * Math.PI / 180; const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
        return Math.round(R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))));
    }

    function computeStringSimilarity(str1, str2) {
        if (!str1 || !str2) return 0;
        const clean = (s) => s.toLowerCase().replace(/[^a-z0-9ក-្]/g, ' ').split(/\s+/).filter(Boolean);
        const tokens1 = clean(str1); const tokens2 = clean(str2);
        if (tokens1.length === 0 || tokens2.length === 0) return 0;
        let intersectionCount = 0; tokens1.forEach(t => { if (tokens2.includes(t)) intersectionCount++; });
        return Math.round((intersectionCount / Math.max(tokens1.length, tokens2.length)) * 100);
    }

    // --- 3. UTF-8 Supported CSV Export Module (Excel Compatible) ---
    function exportDiscoveredElementsToCSV() {
        const validTargets = STATE.discoveredElements.filter(el => el.tags && el.tags.name && !STATE.hiddenElements.includes(el.id));
        
        if (validTargets.length === 0) {
            alert(STATE.lang === 'kh' ? "មិនមានទិន្នន័យទីតាំងសម្រាប់នាំចេញទេ!" : "No valid target entries found to export!");
            return;
        }

        // Include UTF-8 BOM character so Excel opens Khmer font scripts pristine
        let csvContent = "\ufeff"; 
        csvContent += "POI_Name,OSM_Category,Latitude,Longitude,OpenStreetMap_URL\n";

        validTargets.forEach(item => {
            const cleanName = item.tags.name.replace(/"/g, '""');
            const typeTag = item.tags.amenity || item.tags.shop || item.tags.tourism || item.tags.historic || 'POI';
            const nodeLink = `https://www.openstreetmap.org/node/${item.id}`;
            
            csvContent += `"${cleanName}","${typeTag}",${item.lat},${item.lon},"${nodeLink}"\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const downloadBlobUrl = URL.createObjectURL(blob);
        const virtualAnchor = document.createElement("a");
        
        virtualAnchor.setAttribute("href", downloadBlobUrl);
        virtualAnchor.setAttribute("download", `OSM_Audit_Targets_${STATE.lastLat.toFixed(4)}_${STATE.lastLng.toFixed(4)}.csv`);
        virtualAnchor.style.visibility = 'hidden';
        document.body.appendChild(virtualAnchor);
        
        virtualAnchor.click();
        document.body.removeChild(virtualAnchor);

        alert(txt('csvSuccess').replace('COUNT', validTargets.length));
    }

    // 4. Shadow DOM Layout Configuration
    let shadowRoot = null; let hostElement = null; let svgOverlayCanvas = null;

    function initializeEnvironments() {
        if (document.getElementById('osm-validator-root')) return;

        hostElement = document.createElement('div');
        hostElement.id = 'osm-validator-root';
        hostElement.style.position = 'fixed'; hostElement.style.top = '70px'; hostElement.style.right = '10px'; hostElement.style.zIndex = '99999';
        document.body.appendChild(hostElement);

        shadowRoot = hostElement.attachShadow({ mode: 'open' });

        const gMapsViewWrapper = document.querySelector('.gm-style') || document.body;
        svgOverlayCanvas = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svgOverlayCanvas.style = "position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:none; z-index:10;";
        gMapsViewWrapper.appendChild(svgOverlayCanvas);

        const style = document.createElement('style');
        style.textContent = `
            .panel {
                width: 360px; max-height: 620px; background: #ffffff; border-radius: 14px;
                box-shadow: 0 8px 24px rgba(0,0,0,0.2); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Kantumruoy Pro", sans-serif;
                display: flex; flex-direction: column; overflow: hidden; border: 1px solid #e0e0e0; user-select: none;
            }
            .header {
                background: linear-gradient(135deg, #1a73e8, #1557b0); color: white;
                padding: 12px 14px; font-weight: bold; font-size: 14px; display: flex; justify-content: space-between; align-items: center; cursor: move;
            }
            .header-actions { display: flex; gap: 4px; align-items: center; }
            .sub-status { font-weight: normal; font-size: 11px; color: #d2e3fc; margin-top: 2px;}
            .ui-trigger {
                background: rgba(255,255,255,0.2); border: none; color: white; min-width: 24px; height: 24px;
                padding: 0 6px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 10.5px;
            }
            .ui-trigger:hover { background: rgba(255,255,255,0.4); }
            .info-card { background: #e8f0fe; color: #1967d2; padding: 10px 14px; font-size: 11.5px; line-height: 1.5; border-bottom: 1px solid #d2e3fc; display: none; }
            .info-card.visible { display: block; }
            
            .filter-bar { display: flex; gap: 2px; padding: 6px 4px; background: #f8f9fa; border-bottom: 1px solid #eee; justify-content: space-between; box-sizing: border-box; }
            .filter-btn { background: #e8eaed; border: none; padding: 6px 2px; border-radius: 12px; font-size: 10px; cursor: pointer; white-space: nowrap; color: #3c4043; flex: 1; text-align: center; font-weight: 500; }
            .filter-btn.active { background: #1a73e8; color: white; }
            
            .poi-list { flex: 1; max-height: 160px; overflow-y: auto; padding: 0; margin: 0; list-style: none; background: #fff; border-bottom: 1px solid #eee; }
            .poi-item { padding: 10px 14px; border-bottom: 1px solid #f1f3f4; display: flex; flex-direction: column; gap: 4px; cursor: pointer; }
            .poi-item.active-tracking { background: #e8f0fe; border-left: 4px solid #1a73e8; }
            .poi-title { font-size: 12.5px; font-weight: 600; color: #202124; margin: 0; }
            .poi-meta { font-size: 11px; color: #70757a; display: flex; gap: 6px; align-items: center; }
            .tag { background: #e8f0fe; color: #1a73e8; padding: 2px 6px; border-radius: 4px; font-size: 9px; }
            .action-row { display: flex; gap: 6px; margin-top: 4px; }
            .action-btn { background: none; border: 1px solid #dadce0; padding: 3px 6px; border-radius: 4px; font-size: 10.5px; color: #1a73e8; cursor: pointer; }
            .action-btn.check-btn { color: #34a853; } .action-btn.hide-btn { color: #9aa0a6; }
            
            .comparison-box { background: #fdfdfd; padding: 14px; border-top: 1px solid #e0e0e0; display: none; flex-direction: column; gap: 8px; box-sizing: border-box; }
            .comparison-box.visible { display: flex; }
            .comp-header { font-size: 12.5px; font-weight: bold; color: #1a73e8; border-bottom: 2px solid #1a73e8; padding-bottom: 6px; display: flex; justify-content: space-between; align-items: center; }
            .accuracy-badge { padding: 2px 8px; border-radius: 10px; font-size: 10.5px; font-weight: bold; }
            .accuracy-badge.match-high { background: #e6f4ea; color: #137333; }
            .accuracy-badge.match-mid { background: #fef7e0; color: #b06000; }
            .accuracy-badge.match-low { background: #fce8e6; color: #c5221f; }
            .grid-split { display: flex; gap: 10px; width: 100%; }
            .grid-col { flex: 1; background: #fff; border: 1px solid #dadce0; border-radius: 8px; padding: 10px; font-size: 11px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
            .col-title { font-weight: bold; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px dashed #e8eaed; font-size: 11.5px; }
            .col-title.osm { color: #1557b0; } .col-title.gmaps { color: #c5221f; }
            .comp-prop { margin-bottom: 6px; word-break: break-word; line-height: 1.4; }
            .comp-prop span { color: #5f6368; font-weight: bold; display: inline-block; width: 75px; }
            .gmaps-input { width: 100%; padding: 4px 6px; border: 1px solid #dadce0; border-radius: 4px; box-sizing: border-box; font-size: 10.5px; margin-top: 4px; outline: none; }
            
            .fact-check-alert { background: #fff2e8; border: 1px solid #ffbb96; color: #d4380d; padding: 8px 10px; border-radius: 6px; font-size: 10.5px; font-weight: bold; display: none; line-height: 1.4; }
            .fact-check-alert.triggered { display: block; }
            
            /* FIX: High Visibility Correction Button System Layout Stylesheet */
            .report-row { display: flex; gap: 8px; margin-top: 4px; width: 100%; box-sizing: border-box; }
            .report-btn { 
                flex: 1; 
                border-radius: 6px; 
                padding: 7px 10px; 
                font-size: 11px; 
                font-weight: bold; 
                cursor: pointer; 
                text-align: center; 
                transition: all 0.2s ease;
                box-shadow: 0 1px 2px rgba(0,0,0,0.08);
                display: block;
            }
            .report-btn.osm-fix { background: #f0f5ff; border: 1px solid #2f54eb; color: #1d39c4; }
            .report-btn.osm-fix:hover { background: #2f54eb; color: #ffffff; }
            .report-btn.gm-fix { background: #fff1f0; border: 1px solid #f5222d; color: #cf1322; }
            .report-btn.gm-fix:hover { background: #f5222d; color: #ffffff; }

            .recommendation-panel { padding: 8px 10px; border-radius: 6px; font-size: 11px; font-weight: 500; line-height: 1.4; }
            .recommendation-panel.rec-green { background: #e6f4ea; border: 1px solid #34a853; color: #137333; }
            .recommendation-panel.rec-orange { background: #fef7e0; border: 1px solid #fbbc04; color: #b06000; }
            .recommendation-panel.rec-red { background: #fce8e6; border: 1px solid #ea4335; color: #c5221f; }
            
            .centered-info { padding: 25px; text-align: center; color: #70757a; font-size: 12px; }
            .loader { border: 3px solid #f3f3f3; border-top: 3px solid #1a73e8; border-radius: 50%; width: 20px; height: 20px; animation: spin 1s linear infinite; margin:0 auto 10px; }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `;
        shadowRoot.appendChild(style);

        const panel = document.createElement('div');
        panel.className = 'panel';
        panel.innerHTML = `
            <div class="header" id="drag-handle">
                <div>
                    <div id="ui-title">${txt('title')}</div>
                    <div class="sub-status" id="status-text">${txt('initStatus')}</div>
                </div>
                <div class="header-actions">
                    <button class="ui-trigger" id="csv-btn" title="Export Targets to UTF-8 CSV">📥 CSV</button>
                    <button class="ui-trigger" id="lang-btn">${STATE.lang === 'kh' ? '🌐 EN' : '🌐 KH'}</button>
                    <button class="ui-trigger" id="info-btn">ℹ️</button>
                </div>
            </div>
            <div class="info-card" id="info-panel"></div>
            <div class="filter-bar" id="filter-wrapper">
                <button class="filter-btn active" data-cat="all" id="f-all">${txt('catAll')}</button>
                <button class="filter-btn" data-cat="food" id="f-food">${txt('catFood')}</button>
                <button class="filter-btn" data-cat="shops" id="f-shops">${txt('catShops')}</button>
                <button class="filter-btn" data-cat="tourism" id="f-tourism">${txt('catTourism')}</button>
                <button class="filter-btn" data-cat="civic" id="f-civic">${txt('catCivic')}</button>
            </div>
            <ul class="poi-list" id="poi-container">
                <div class="centered-info" id="empty-prompt-text">${txt('emptyPrompt')}</div>
            </ul>
            
            <div class="comparison-box" id="comp-box">
                <div class="comp-header">
                    <span id="comp-title-txt">${txt('compHeader')}</span>
                    <span class="accuracy-badge match-low" id="c-accuracy-badge">0% Match</span>
                </div>
                
                <div class="fact-check-alert" id="c-fact-check-banner"></div>

                <div class="grid-split">
                    <div class="grid-col">
                        <div class="col-title osm">${txt('compOSM')}</div>
                        <div class="comp-prop"><span>${txt('propName')}</span> <b id="c-osm-name">-</b></div>
                        <div class="comp-prop"><span>${txt('propCat')}</span> <b id="c-osm-cat">-</b></div>
                        <div class="comp-prop"><span>${txt('propCoords')}</span> <br><code id="c-osm-coords">-</code></div>
                    </div>
                    <div class="grid-col">
                        <div class="col-title gmaps">${txt('compGMaps')}</div>
                        <div class="comp-prop"><span>${txt('propName')}</span> <b id="c-gmaps-live-name">Searching...</b></div>
                        <div class="comp-prop"><span>${txt('propCoords')}</span> <br><code id="c-gmaps-live-coords">-</code></div>
                        <input type="text" class="gmaps-input" id="c-gmaps-manual-input">
                    </div>
                </div>

                <div class="report-row">
                    <button class="report-btn osm-fix" id="btn-rep-osm">${txt('btnReportOSM')}</button>
                    <button class="report-btn gm-fix" id="btn-rep-gm">${txt('btnReportGM')}</button>
                </div>

                <div class="recommendation-panel rec-red" id="c-rec-panel">
                    <b id="c-rec-title">${txt('recTitle')}</b><br>
                    <span id="c-rec-desc">-</span>
                </div>
            </div>
        `;
        shadowRoot.appendChild(panel);

        updateGuideMarkup();
        bindMatrixInputListeners();
        bindReportingActionListeners();

        // Bind CSV Exporter Routine
        shadowRoot.getElementById('csv-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            exportDiscoveredElementsToCSV();
        });

        // Language toggle configuration
        shadowRoot.getElementById('lang-btn').addEventListener('click', (e) => {
            e.stopPropagation(); STATE.lang = STATE.lang === 'kh' ? 'en' : 'kh'; GM_setValue('ui_lang', STATE.lang);
            shadowRoot.getElementById('lang-btn').innerText = STATE.lang === 'kh' ? '🌐 EN' : '🌐 KH';
            shadowRoot.getElementById('ui-title').innerText = txt('title');
            shadowRoot.getElementById('f-all').innerText = txt('catAll'); shadowRoot.getElementById('f-food').innerText = txt('catFood');
            shadowRoot.getElementById('f-shops').innerText = txt('catShops'); shadowRoot.getElementById('f-tourism').innerText = txt('catTourism'); shadowRoot.getElementById('f-civic').innerText = txt('catCivic');
            shadowRoot.getElementById('comp-title-txt').innerText = txt('compHeader'); shadowRoot.getElementById('c-gmaps-manual-input').placeholder = txt('manualInputPlaceholder');
            shadowRoot.getElementById('c-rec-title').innerText = txt('recTitle');
            shadowRoot.getElementById('btn-rep-osm').innerText = txt('btnReportOSM'); shadowRoot.getElementById('btn-rep-gm').innerText = txt('btnReportGM');
            updateGuideMarkup(); renderPOIResults();
            if (STATE.selectedPoi) triggerComparisonInfoWindow(STATE.selectedPoi);
            triggerValidationProcess(true);
        });

        shadowRoot.getElementById('info-btn').addEventListener('click', (e) => { e.stopPropagation(); shadowRoot.getElementById('info-panel').classList.toggle('visible'); });

        // Draggable panel setup
        const handle = shadowRoot.getElementById('drag-handle'); let isDragging = false; let startX, startY, initialLeft, initialTop;
        handle.addEventListener('mousedown', (e) => {
            if(e.target.classList.contains('ui-trigger')) return;
            isDragging = true; const rect = hostElement.getBoundingClientRect();
            hostElement.style.right = 'auto'; hostElement.style.left = rect.left + 'px'; hostElement.style.top = rect.top + 'px';
            startX = e.clientX; startY = e.clientY; initialLeft = rect.left; initialTop = rect.top; e.preventDefault();
        });
        document.addEventListener('mousemove', (e) => { if (isDragging) { hostElement.style.left = (initialLeft + (e.clientX - startX)) + 'px'; hostElement.style.top = (initialTop + (e.clientY - startY)) + 'px'; } });
        document.addEventListener('mouseup', () => { isDragging = false; });

        shadowRoot.getElementById('filter-wrapper').addEventListener('click', (e) => {
            if (e.target.classList.contains('filter-btn')) {
                shadowRoot.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active')); e.target.classList.add('active');
                STATE.activeFilter = e.target.getAttribute('data-cat'); triggerValidationProcess(true);
            }
        });
    }

    function updateGuideMarkup() {
        shadowRoot.getElementById('info-panel').innerHTML = `${txt('infoTitle')}<br>${txt('infoStep1')}<br>${txt('infoStep2')}<br>${txt('infoStep3')}`;
    }

    function bindMatrixInputListeners() {
        const inputField = shadowRoot.getElementById('c-gmaps-manual-input');
        inputField.placeholder = txt('manualInputPlaceholder');
        inputField.addEventListener('input', (e) => {
            if (STATE.selectedPoi) evaluateAndRenderAuditMatrix(STATE.selectedPoi, e.target.value);
        });
    }

    function bindReportingActionListeners() {
        shadowRoot.getElementById('btn-rep-osm').addEventListener('click', () => {
            if (!STATE.selectedPoi) return;
            const targetCoordsStr = STATE.liveGmapsCoords ? `${STATE.liveGmapsCoords.lat},${STATE.liveGmapsCoords.lng}` : `${STATE.selectedPoi.lat},${STATE.selectedPoi.lon}`;
            navigator.clipboard.writeText(targetCoordsStr).then(() => {
                alert(`Copied correct coordinates blueprint: [${targetCoordsStr}]\nOpening OpenStreetMap active editor...`);
                const osmEditUrl = `https://www.openstreetmap.org/edit?editor=id#map=19/${STATE.selectedPoi.lat}/${STATE.selectedPoi.lon}`;
                window.open(osmEditUrl, '_blank');
            });
        });

        shadowRoot.getElementById('btn-rep-gm').addEventListener('click', () => {
            if (!STATE.selectedPoi) return;
            const textBlock = `Name: ${STATE.selectedPoi.tags.name}\nCoordinates: ${STATE.selectedPoi.lat}, ${STATE.selectedPoi.lon}`;
            navigator.clipboard.writeText(textBlock).then(() => {
                alert(`Copied OSM pristine feature data profile to clipboard.\nUse Suggest an Edit feature to adjust Google marker layout.`);
            });
        });
    }

    // 6. Overpass Public Servers Layer
    async function executeQueryViaFetch(serverUrl, queryPayload) {
        const urlEncodedBody = "data=" + encodeURIComponent(queryPayload);
        const response = await window.fetch(serverUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: urlEncodedBody });
        if (!response.ok) throw new Error(`Fetch Fail`); return await response.json();
    }
    async function executeQueryViaGM(serverUrl, queryPayload) {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: "POST", url: serverUrl, data: "data=" + encodeURIComponent(queryPayload), headers: { "Content-Type": "application/x-www-form-urlencoded" },
                onload: (res) => { if (res.status === 200) resolve(JSON.parse(res.responseText)); else reject(); }, onerror: () => reject()
            });
        });
    }
    async function searchOpenStreetMap(lat, lng, radius, categoryKey) {
        const template = CATEGORIES[categoryKey];
        const finalQuery = template.replace(/RADIUS/g, radius).replace(/LAT/g, lat).replace(/LNG/g, lng);
        const SERVER_POOLS = ["https://overpass-api.de/api/interpreter", "https://lz4.overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
        for (const server of SERVER_POOLS) { try { return await executeQueryViaFetch(server, finalQuery); } catch (e) { try { return await executeQueryViaGM(server, finalQuery); } catch (gmE) {} } }
        throw new Error("Server communication break");
    }

    // 7. SVG Precision Layer Projection Matrix
    function syncOverlayRadarCircles(currentGeo) {
        if (!svgOverlayCanvas) return; svgOverlayCanvas.innerHTML = "";
        const rect = svgOverlayCanvas.getBoundingClientRect(); const viewW = rect.width; const viewH = rect.height;
        const visibleElements = STATE.discoveredElements.filter(el => el.tags && el.tags.name && !STATE.hiddenElements.includes(el.id));

        visibleElements.forEach(item => {
            const pos = projectLatLngToPixels(item.lat, item.lon, currentGeo.lat, currentGeo.lng, currentGeo.zoom, viewW, viewH);
            if (pos.x < 0 || pos.x > viewW || pos.y < 0 || pos.y > viewH) return;

            const isSelected = STATE.selectedPoi && STATE.selectedPoi.id === item.id;

            if (isSelected && STATE.liveGmapsCoords) {
                const gMapsPos = projectLatLngToPixels(STATE.liveGmapsCoords.lat, STATE.liveGmapsCoords.lng, currentGeo.lat, currentGeo.lng, currentGeo.zoom, viewW, viewH);
                
                const connectorLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
                connectorLine.setAttribute("x1", pos.x); connectorLine.setAttribute("y1", pos.y);
                connectorLine.setAttribute("x2", gMapsPos.x); connectorLine.setAttribute("y2", gMapsPos.y);
                connectorLine.setAttribute("stroke", "#ea4335");
                connectorLine.setAttribute("stroke-width", "2.5");
                connectorLine.setAttribute("stroke-dasharray", "6,4");

                const distanceGapMeters = calculateHaversineDistance(item.lat, item.lon, STATE.liveGmapsCoords.lat, STATE.liveGmapsCoords.lng);
                if (distanceGapMeters > 2) {
                    const textLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
                    textLabel.setAttribute("x", (pos.x + gMapsPos.x) / 2);
                    textLabel.setAttribute("y", (pos.y + gMapsPos.y) / 2 - 6);
                    textLabel.setAttribute("fill", "#c5221f");
                    textLabel.setAttribute("font-size", "11px");
                    textLabel.setAttribute("font-weight", "bold");
                    textLabel.setAttribute("font-family", "sans-serif");
                    textLabel.style.textShadow = "1px 1px 0px #fff, -1px -1px 0px #fff";
                    textLabel.textContent = `📐 ${distanceGapMeters}m`;
                    svgOverlayCanvas.appendChild(textLabel);
                }
                svgOverlayCanvas.appendChild(connectorLine);
            }

            const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
            group.style.cursor = "pointer"; group.style.pointerEvents = "auto";

            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute("cx", pos.x); circle.setAttribute("cy", pos.y); circle.setAttribute("r", "18");
            circle.setAttribute("fill", isSelected ? "rgba(52, 168, 83, 0.25)" : "rgba(26, 115, 232, 0.15)");
            circle.setAttribute("stroke", isSelected ? "#34a853" : "rgba(26, 115, 232, 0.5)");
            circle.setAttribute("stroke-width", isSelected ? "2.5" : "1.5");

            const sampleCoreNode = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            sampleCoreNode.setAttribute("cx", pos.x); sampleCoreNode.setAttribute("cy", pos.y); sampleCoreNode.setAttribute("r", "4");
            sampleCoreNode.setAttribute("fill", isSelected ? "#34a853" : "#1a73e8");

            const hoverTitle = document.createElementNS("http://www.w3.org/2000/svg", "title");
            hoverTitle.textContent = `${item.tags.name} (${txt('btnCheck')})`;
            group.appendChild(hoverTitle); group.appendChild(circle); group.appendChild(sampleCoreNode);

            group.addEventListener('click', (e) => { e.stopPropagation(); executePoiInspectionSequence(item); });
            svgOverlayCanvas.appendChild(group);
        });
    }

    // 8. Automated Audit Scraper Framework
    function evaluateAndRenderAuditMatrix(item, googleMapsName) {
        const accuracyBadge = shadowRoot.getElementById('c-accuracy-badge');
        const liveNameBox = shadowRoot.getElementById('c-gmaps-live-name');
        const liveCoordsBox = shadowRoot.getElementById('c-gmaps-live-coords');
        const factCheckBanner = shadowRoot.getElementById('c-fact-check-banner');
        const recPanel = shadowRoot.getElementById('c-rec-panel');
        const recDesc = shadowRoot.getElementById('c-rec-desc');

        const gmapsCoords = parseSelectedSearchCoords() || parseMapState();
        STATE.liveGmapsCoords = gmapsCoords;

        if (gmapsCoords) {
            liveCoordsBox.innerText = `${gmapsCoords.lat.toFixed(6)}, ${gmapsCoords.lng.toFixed(6)}`;
        } else {
            liveCoordsBox.innerText = "-";
        }

        if (!googleMapsName || googleMapsName.trim() === "" || googleMapsName.includes("Searching") || googleMapsName.includes("Dropped Pin")) {
            liveNameBox.innerText = googleMapsName || "-";
            accuracyBadge.innerText = "0% Match"; accuracyBadge.className = "accuracy-badge match-low";
            recPanel.className = "recommendation-panel rec-red"; recDesc.innerText = txt('recMissing');
            factCheckBanner.classList.remove('triggered');
            return;
        }

        liveNameBox.innerText = googleMapsName;
        const spellingScore = computeStringSimilarity(item.tags.name, googleMapsName);
        accuracyBadge.innerText = `${spellingScore}% Match`;

        if (gmapsCoords) {
            const distanceGapMeters = calculateHaversineDistance(item.lat, item.lon, gmapsCoords.lat, gmapsCoords.lng);
            if (spellingScore >= 45 && distanceGapMeters > 12) {
                factCheckBanner.innerText = txt('driftAlert').replace('DIST', distanceGapMeters);
                factCheckBanner.classList.add('triggered');
            } else {
                factCheckBanner.classList.remove('triggered');
            }
        }

        if (spellingScore >= 85) {
            accuracyBadge.className = "accuracy-badge match-high"; recPanel.className = "recommendation-panel rec-green"; recDesc.innerText = txt('recPerfect');
        } else if (spellingScore >= 35) {
            accuracyBadge.className = "accuracy-badge match-mid"; recPanel.className = "recommendation-panel rec-orange"; recDesc.innerText = txt('recEdit');
        } else {
            accuracyBadge.className = "accuracy-badge match-low"; recPanel.className = "recommendation-panel rec-red"; recDesc.innerText = txt('recMissing');
        }
    }

    function triggerComparisonInfoWindow(item) {
        STATE.selectedPoi = item;
        const compBox = shadowRoot.getElementById('comp-box');
        if (!item) { compBox.classList.remove('visible'); return; }

        const typeTag = item.tags.amenity || item.tags.shop || item.tags.tourism || item.tags.historic || 'POI';
        shadowRoot.getElementById('c-osm-name').innerText = item.tags.name;
        shadowRoot.getElementById('c-osm-cat').innerText = typeTag;
        shadowRoot.getElementById('c-osm-coords').innerText = `${item.lat.toFixed(5)}, ${item.lon.toFixed(5)}`;
        shadowRoot.getElementById('c-gmaps-manual-input').value = "";
        shadowRoot.getElementById('c-fact-check-banner').classList.remove('triggered');
        
        compBox.classList.add('visible');
        scrapeGoogleMapsListingPanel(item, 0);
    }

    function scrapeGoogleMapsListingPanel(item, attemptCount) {
        if (!STATE.selectedPoi || STATE.selectedPoi.id !== item.id) return;
        const nativeGoogleTitleElement = document.querySelector('h1.DUwDvf');
        
        if (nativeGoogleTitleElement && nativeGoogleTitleElement.innerText && nativeGoogleTitleElement.innerText.trim() !== "") {
            evaluateAndRenderAuditMatrix(item, nativeGoogleTitleElement.innerText);
        } else {
            if (attemptCount < 6) {
                shadowRoot.getElementById('c-gmaps-live-name').innerText = STATE.lang === 'kh' ? "កំពុងស្វែងរក..." : "Searching...";
                setTimeout(() => { scrapeGoogleMapsListingPanel(item, attemptCount + 1); }, 400);
            } else {
                evaluateAndRenderAuditMatrix(item, "Active Viewport Pin");
            }
        }
    }

    function executePoiInspectionSequence(item) {
        triggerComparisonInfoWindow(item);
        shadowRoot.querySelectorAll('.poi-item').forEach(li => {
            li.classList.remove('active-tracking');
            if (li.getAttribute('data-id') == item.id) {
                li.classList.add('active-tracking'); li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });

        const searchBox = document.getElementById('searchboxinput');
        const searchBtn = document.getElementById('searchbox-searchbutton');
        if (searchBox && searchBtn) {
            searchBox.value = `${item.lat}, ${item.lon}`;
            searchBox.dispatchEvent(new Event('input', { bubbles: true }));
            searchBox.dispatchEvent(new Event('change', { bubbles: true }));
            setTimeout(() => { searchBtn.click(); }, 50);
        }
        const currentGeo = parseMapState(); if (currentGeo) syncOverlayRadarCircles(currentGeo);
    }

    // 9. Primary List Renderer
    function renderPOIResults() {
        const container = shadowRoot.getElementById('poi-container'); container.innerHTML = "";
        const visibleElements = STATE.discoveredElements.filter(el => el.tags && el.tags.name && !STATE.hiddenElements.includes(el.id));

        if (visibleElements.length === 0) {
            container.innerHTML = `<div class="centered-info">${txt('noPois')}</div>`; triggerComparisonInfoWindow(null); return;
        }

        visibleElements.forEach(item => {
            const li = document.createElement('li'); li.className = 'poi-item'; li.setAttribute('data-id', item.id);
            if (STATE.selectedPoi && STATE.selectedPoi.id === item.id) li.className += ' active-tracking';

            const typeTag = item.tags.amenity || item.tags.shop || item.tags.tourism || item.tags.historic || 'POI';
            const cleanStreet = item.tags['addr:street'] ? ` | 🛣️ ${item.tags['addr:street']}` : '';

            li.innerHTML = `
                <div class="poi-title">${escapeHTML(item.tags.name)}</div>
                <div class="poi-meta">
                    <span class="tag">${escapeHTML(typeTag)}</span>
                    <span>📍 ${item.lat.toFixed(5)}, ${item.lon.toFixed(5)}${escapeHTML(cleanStreet)}</span>
                </div>
                <div class="action-row">
                    <button class="action-btn check-btn">${txt('btnCheck')}</button>
                    <button class="action-btn copy-btn">${txt('btnCopy')}</button>
                    <button class="action-btn hide-btn">${txt('btnDismiss')}</button>
                </div>
            `;

            li.addEventListener('click', (e) => { if (e.target.classList.contains('action-btn')) return; executePoiInspectionSequence(item); });
            li.querySelector('.check-btn').addEventListener('click', () => { executePoiInspectionSequence(item); });
            li.querySelector('.copy-btn').addEventListener('click', () => {
                const textBlock = `${STATE.lang === 'kh' ? 'ឈ្មោះ' : 'Name'}: ${item.tags.name}\n${STATE.lang === 'kh' ? 'ប្រភេទ' : 'Category'}: ${typeTag}\n${STATE.lang === 'kh' ? 'កូអរដោនេ' : 'Coordinates'}: ${item.lat}, ${item.lon}`;
                navigator.clipboard.writeText(textBlock).then(() => { alert(`${txt('copiedAlert')} "${item.tags.name}"`); });
            });

            li.querySelector('.hide-btn').addEventListener('click', (e) => {
                e.stopPropagation(); STATE.hiddenElements.push(item.id); GM_setValue('hidden_pois', JSON.stringify(STATE.hiddenElements)); li.remove();
                if (STATE.selectedPoi && STATE.selectedPoi.id === item.id) triggerComparisonInfoWindow(null);
                const currentGeo = parseMapState(); if (currentGeo) syncOverlayRadarCircles(currentGeo);
                if (container.children.length === 0) container.innerHTML = `<div class="centered-info">${txt('allDone')}</div>`;
            });
            container.appendChild(li);
        });
    }

    function escapeHTML(str) {
        if (!str) return '';
        const entityMap = { '&': '&', '<': '<', '>': '>', '"': '"', "'": '"' };
        return str.replace(/[&<>"']/g, match => entityMap[match]);
    }

    // 10. Map Viewport Tracking Watcher
    async function triggerValidationProcess(forceRun = false) {
        const currentGeo = parseMapState(); if (!currentGeo) return;
        const radius = calculateAdaptiveRadius(currentGeo.zoom); const statusText = shadowRoot.getElementById('status-text');

        if (radius === 0) {
            statusText.innerText = txt('zoomError'); if (svgOverlayCanvas) svgOverlayCanvas.innerHTML = "";
            shadowRoot.getElementById('poi-container').innerHTML = `<div class="centered-info">${txt('emptyPrompt')}</div>`;
            triggerComparisonInfoWindow(null); return;
        }

        const locationShiftDelta = Math.abs(currentGeo.lat - STATE.lastLat) + Math.abs(currentGeo.lng - STATE.lastLng);
        if (!forceRun && locationShiftDelta < 0.0015 && currentGeo.zoom === STATE.lastZoom) { syncOverlayRadarCircles(currentGeo); return; }

        STATE.lastLat = currentGeo.lat; STATE.lastLng = currentGeo.lng; STATE.lastZoom = currentGeo.zoom;
        statusText.innerText = txt('scanning').replace('RADIUS', radius);

        try {
            const rawOsmDataset = await searchOpenStreetMap(currentGeo.lat, currentGeo.lng, radius, STATE.activeFilter);
            STATE.discoveredElements = rawOsmDataset.elements || [];
            statusText.innerText = txt('scanSuccess').replace('COUNT', STATE.discoveredElements.length);
            renderPOIResults(); syncOverlayRadarCircles(currentGeo);
            
            if (STATE.selectedPoi) {
                const stillExists = STATE.discoveredElements.some(e => e.id === STATE.selectedPoi.id);
                if (stillExists) scrapeGoogleMapsListingPanel(STATE.selectedPoi, 0);
            }
        } catch (error) {
            console.error("OSM Error:", error); statusText.innerText = txt('scanError');
        }
    }

    // 11. Initializer Registry Hooks
    function entrypointEngine() {
        initializeEnvironments();
        setInterval(() => { clearTimeout(STATE.debounceTimer); STATE.debounceTimer = setTimeout(() => { triggerValidationProcess(false); }, 400); }, 600);
        
        document.addEventListener('click', () => {
            if (STATE.selectedPoi) { setTimeout(() => { scrapeGoogleMapsListingPanel(STATE.selectedPoi, 0); }, 350); }
        });
    }

    if (document.readyState === 'complete') entrypointEngine(); else window.addEventListener('load', entrypointEngine);
})();