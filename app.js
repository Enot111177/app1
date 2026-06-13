const canvas = document.getElementById('sig-canvas');
const ctx = canvas.getContext('2d');
let drawing = false;

// 1. Unterschriften-Funktion (Maus & Touch)
canvas.addEventListener('mousedown', () => drawing = true);
canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
canvas.addEventListener('mousemove', draw);

canvas.addEventListener('touchstart', (e) => { drawing = true; e.preventDefault(); });
canvas.addEventListener('touchend', () => { drawing = false; ctx.beginPath(); });
canvas.addEventListener('touchmove', (e) => { drawTouch(e.touches[0]); e.preventDefault(); });

function draw(e) {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000000';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
}

function drawTouch(touch) {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000000';
    ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
}

document.getElementById('clear-btn').addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// 2. Client-seitige PDF-Generierung bei Klick
document.getElementById('submit-btn').addEventListener('click', () => {
    const clientName = document.getElementById('clientName').value;
    const monthYear = document.getElementById('monthYear').value;
    const signatureData = canvas.toDataURL('image/png');

    // Beispielhafte Matrixdaten für die Kassenprüfung
    const matrixData = [
        { serviceCode: 'LK 01 Ganzwaschung', days: { 1: 1, 2: 1, 15: 1, 30: 1 } },
        { serviceCode: 'LK 17 Medikamentengabe', days: { 1: 2, 2: 2, 3: 2, 4: 2 } }
    ];

    // Tabellen-Header (1 bis 31 Tage)
    const tableHeader = [{ text: 'Leistung / Tag', style: 'tableHeader', fontSize: 8 }];
    for (let day = 1; day <= 31; day++) {
        tableHeader.push({ text: day.toString(), style: 'tableHeader', alignment: 'center', fontSize: 7 });
    }

    const tableBody = [tableHeader];

    // Zeilen befüllen
    matrixData.forEach(row => {
        const rowData = [{ text: row.serviceCode, bold: true, fontSize: 8 }];
        for (let day = 1; day <= 31; day++) {
            const count = row.days[day] || '';
            rowData.push({ text: count.toString(), alignment: 'center', fontSize: 7 });
        }
        tableBody.push(rowData);
    });

    // PDF-Dokumentenstruktur definieren
    const docDefinition = {
        pageOrientation: 'landscape',
        pageSize: 'A4',
        content: [
            { text: 'LEISTUNGSNACHWEIS AMBULANTE PFLEGE', style: 'header' },
            { text: `Klient/in: ${clientName}   |   Monat: ${monthYear}`, style: 'subheader' },
            {
                style: 'matrixTable',
                table: { headerRows: 1, widths: [120, ...Array(31).fill(16)], body: tableBody }
            },
            {
                columns: [
                    { text: '\n\n___________________________\nHandzeichen Pflegekraft', alignment: 'left', fontSize: 10 },
                    { image: signatureData, width: 150, alignment: 'right' }
                ],
                margin: [0, 30, 0, 0]
            }
        ],
        styles: {
            header: { fontSize: 16, bold: true, margin: [0, 0, 0, 5] },
            subheader: { fontSize: 11, margin:, color: '#555555' },
            tableHeader: { bold: true, fillColor: '#eeeeee' },
            matrixTable: { margin: [0, 5, 0, 15] }
        }
    };

    // WICHTIG: Erstellung und automatischer Download im Browser triggern
    pdfMake.createPdf(docDefinition).download(`Leistungsnachweis_${clientName.replace(/\s+/g, '_')}.pdf`);
});
