class HistoryManager {
    constructor() {
        this.cacheKey = 'gobardhan_history';
        this.records = JSON.parse(localStorage.getItem(this.cacheKey)) || [];
    }

    saveReading(record) {
        // record expected: mode, n, p, k, inputMethod, crop, date
        const newRecord = {
            ...record,
            timestamp: new Date().toISOString()
        };
        this.records.push(newRecord);
        localStorage.setItem(this.cacheKey, JSON.stringify(this.records));
        this.renderHistory();
    }

    clearHistory() {
        this.records = [];
        localStorage.removeItem(this.cacheKey);
        this.renderHistory();
    }

    getFilteredRecords(modeFilter) {
        if (!modeFilter || modeFilter === 'all') return this.records;
        return this.records.filter(r => r.mode === modeFilter);
    }

    renderHistory(modeFilter = 'all') {
        const tbody = document.getElementById('history-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';
        const data = this.getFilteredRecords(modeFilter).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        if (data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#888;">No history records found.</td></tr>`;
            return;
        }

        data.forEach(r => {
            const tr = document.createElement('tr');
            const dateStr = new Date(r.timestamp).toLocaleString();
            let modeBadge = `<span class="badge-mode badge-${r.mode}">${r.mode.toUpperCase()}</span>`;

            tr.innerHTML = `
                <td>${dateStr}</td>
                <td>${modeBadge}</td>
                <td>${r.n}</td>
                <td>${r.p}</td>
                <td>${r.k}</td>
                <td>${r.crop || '-'}</td>
            `;
            tbody.appendChild(tr);
        });
    }
}

const historyManager = new HistoryManager();
