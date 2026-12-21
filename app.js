const FOLDER_NAME = 'json';
const statusEl = document.getElementById('status-text');

// Проверка, загрузилась ли библиотека графики
if (typeof vis === 'undefined') {
    statusEl.textContent = 'Ошибка: не загрузилась библиотека vis-network (проверьте интернет)';
    throw new Error('vis is not defined');
}

let nodesDataset = new vis.DataSet();
let edgesDataset = new vis.DataSet();
let currentSelectedNode = null;
let currentLang = 'auto';

const container = document.getElementById('mynetwork');
const options = {
    nodes: {
        shape: 'dot',
        font: { color: '#cccccc', size: 13, face: 'sans-serif' },
        borderWidth: 1.5
    },
    edges: {
        color: { color: '#3a3a3a', highlight: '#7f6df2', hover: '#555555' },
        width: 1,
        smooth: { type: 'continuous' }
    },
    physics: {
        barnesHut: {
            gravitationalConstant: -3000,
            centralGravity: 0.2,
            springLength: 95,
            springConstant: 0.04
        },
        stabilization: { iterations: 150 }
    },
    interaction: { hover: true, tooltipDelay: 200 }
};

const network = new vis.Network(container, { nodes: nodesDataset, edges: edgesDataset }, options);

network.on("click", (params) => {
    if (params.nodes.length > 0) {
        openSidebar(nodesDataset.get(params.nodes[0]));
    } else {
        closeSidebar();
    }
});

function extractDescription(rawData, langPref) {
    if (!rawData) return "Нет описания / No description.";
    if (typeof rawData === 'string') return rawData;

    const ruText = rawData.ru || rawData.description_ru || rawData.desc_ru || rawData.text_ru;
    const enText = rawData.en || rawData.description_en || rawData.desc_en || rawData.text_en;
    const defaultDesc = rawData.description || rawData.desc || rawData.info || rawData.text;

    if (langPref === 'ru' && ruText) return ruText;
    if (langPref === 'en' && enText) return enText;

    if (typeof defaultDesc === 'object' && defaultDesc !== null) {
        if (langPref === 'ru') return defaultDesc.ru || defaultDesc.en || JSON.stringify(defaultDesc);
        if (langPref === 'en') return defaultDesc.en || defaultDesc.ru || JSON.stringify(defaultDesc);
        return defaultDesc.ru || defaultDesc.en || Object.values(defaultDesc)[0];
    }

    return ruText || enText || defaultDesc || "Описание отсутствует.";
}

function openSidebar(node) {
    currentSelectedNode = node;
    document.getElementById('sidebar-title').textContent = node.label;
    const descText = extractDescription(node.rawData, currentLang);

    let html = `<div class="meta-tag">Уровень: ${node.nodeType}</div>`;
    html += `<p>${descText}</p>`;

    if (node.rawData && typeof node.rawData === 'object') {
        html += `<pre>${JSON.stringify(node.rawData, null, 2)}</pre>`;
    }

    document.getElementById('sidebar-content').innerHTML = html;
    document.getElementById('sidebar').classList.remove('hidden');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.add('hidden');
    currentSelectedNode = null;
}

document.getElementById('close-btn').addEventListener('click', closeSidebar);

document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentLang = e.target.getAttribute('data-lang');
        if (currentSelectedNode) openSidebar(currentSelectedNode);
    });
});

function parseJsonToGraph(fileName, jsonData) {
    const fileNodeId = `file_${fileName}`;

    nodesDataset.add({
        id: fileNodeId,
        label: fileName,
        nodeType: 'Файл (Root)',
        rawData: jsonData,
        size: 20,
        color: { background: '#7f6df2', border: '#9d8df7' }
    });

    if (Array.isArray(jsonData)) {
        const arrNodeId = `${fileNodeId}_rootArray`;
        nodesDataset.add({
            id: arrNodeId,
            label: 'items[]',
            nodeType: 'Массив',
            rawData: jsonData,
            size: 14,
            color: { background: '#5c5c5c', border: '#7a7a7a' }
        });
        edgesDataset.add({ from: fileNodeId, to: arrNodeId });
        parseArrayItems(jsonData, arrNodeId);
        return;
    }

    if (typeof jsonData === 'object' && jsonData !== null) {
        for (const [key, value] of Object.entries(jsonData)) {
            if (Array.isArray(value)) {
                const arrayNodeId = `${fileNodeId}_arr_${key}`;
                nodesDataset.add({
                    id: arrayNodeId,
                    label: key,
                    nodeType: 'Массив',
                    rawData: value,
                    size: 14,
                    color: { background: '#5c5c5c', border: '#7a7a7a' }
                });
                edgesDataset.add({ from: fileNodeId, to: arrayNodeId });
                parseArrayItems(value, arrayNodeId);
            }
        }
    }
}

function parseArrayItems(arr, arrayNodeId) {
    arr.forEach((item, index) => {
        const itemNodeId = `${arrayNodeId}_item_${index}`;
        let itemLabel = `Запись #${index + 1}`;
        
        if (typeof item === 'object' && item !== null) {
            itemLabel = item.title || item.name || item.id || item.label || itemLabel;
        } else {
            itemLabel = String(item).slice(0, 25);
        }

        nodesDataset.add({
            id: itemNodeId,
            label: String(itemLabel),
            nodeType: 'Запись массива',
            rawData: item,
            size: 8,
            color: { background: '#383838', border: '#555555' }
        });
        edgesDataset.add({ from: arrayNodeId, to: itemNodeId });
    });
}

async function loadRepositoryJson() {
    if (window.location.protocol === 'file:') {
        statusEl.textContent = 'Ошибка: открыто как file://. Запустите через Live Server или GitHub Pages.';
        return;
    }

    const hostParts = window.location.hostname.split('.');
    const pathParts = window.location.pathname.split('/').filter(Boolean);

    // 1. GitHub Pages (*.github.io)
    if (hostParts[1] === 'github' && hostParts[2] === 'io') {
        const owner = hostParts[0];
        const repo = pathParts[0] || `${owner}.github.io`;
        
        try {
            statusEl.textContent = `Запрос к GitHub (${owner}/${repo}/${FOLDER_NAME})...`;
            const apiUrl = `https://github.com{owner}/${repo}/contents/${FOLDER_NAME}`;
            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const files = await response.json();
            const jsonFiles = files.filter(f => f.name.endsWith('.json'));

            if (jsonFiles.length === 0) {
                statusEl.textContent = `В папке /${FOLDER_NAME} нет .json файлов`;
                return;
            }

            for (const file of jsonFiles) {
                const fileRes = await fetch(`./${FOLDER_NAME}/${file.name}`);
                if (fileRes.ok) {
                    parseJsonToGraph(file.name, await fileRes.json());
                }
            }
            statusEl.textContent = `Загружено файлов: ${jsonFiles.length}`;
            return;
        } catch (err) {
            console.error(err);
            statusEl.textContent = `Ошибка GitHub API (${err.message}). Проверьте, что репозиторий Public и папка /${FOLDER_NAME} существует.`;
            return;
        }
    }

    // 2. Локальный сервер (localhost / 127.0.0.1)
    try {
        const dirRes = await fetch(`./${FOLDER_NAME}/`);
        if (!dirRes.ok) throw new Error(`Папка /${FOLDER_NAME} не найдена (${dirRes.status})`);
        
        const htmlText = await dirRes.text();
        const doc = new DOMParser().parseFromString(htmlText, 'text/html');
        const links = Array.from(doc.querySelectorAll('a'))
            .map(a => a.getAttribute('href'))
            .filter(href => href && href.endsWith('.json'));

        const uniqueFiles = [...new Set(links.map(link => link.split('/').pop()))];

        if (uniqueFiles.length === 0) {
            statusEl.textContent = `В папке /${FOLDER_NAME} не найдено .json файлов`;
            return;
        }

        for (const fileName of uniqueFiles) {
            const fileRes = await fetch(`./${FOLDER_NAME}/${fileName}`);
            if (fileRes.ok) {
                parseJsonToGraph(fileName, await fileRes.json());
            }
        }
        statusEl.textContent = `Загружено локально: ${uniqueFiles.length}`;
    } catch (err) {
        console.error(err);
        statusEl.textContent = `Ошибка локальной загрузки: ${err.message}`;
    }
}

loadRepositoryJson();

