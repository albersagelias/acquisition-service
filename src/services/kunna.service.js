const KUNNA_URL = process.env.KUNNA_URL;
const TOKEN = process.env.TOKEN;
const ALIAS = process.env.KUNNA_ALIAS;

function getTimeRange(now = new Date()) {
    const targetDate = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
        0, 0, 0, 0
    ));

    if (now.getHours() >= 23) {
        targetDate.setUTCDate(targetDate.getUTCDate() + 1);
    }

    const timeEnd = new Date(targetDate);
    const timeStart = new Date(timeEnd);
    timeStart.setUTCDate(timeStart.getUTCDate() - 3);

    return {
        start: timeStart,
        end: timeEnd,
        predictionDate: targetDate
    };
}

async function fetchKunna(timeStart, timeEnd) {
    const headers = {
        'Content-Type': 'application/json',
        'x-token-open-api': TOKEN
    };

    const body = {
        time_range: {
            start: timeStart.toISOString(),
            end: timeEnd.toISOString()
        },
        aggregation: {
            operations: 'sum',
            interval_minutes: 1440,
            group_by: 'device_id'
        },
        filters: [
            { field: 'device_id', values: [ALIAS] },
            { field: 'magnitude', values: ['electricityfacility'] }
        ],
        export_format: 'json'
    };

    const response = await fetch(KUNNA_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        throw new Error(`KUNNA_BAD_STATUS: ${response.status}`);
    }

    const json = await response.json();
    const records = json?.data?.records;

    if (!Array.isArray(records)) {
        throw new Error('KUNNA_INVALID_RESULT');
    }

    return records;
}

function processMeasurements(records) {
    const mapped = records.map(row => ({
        timestamp: new Date(row.timestamp),
        consumption: Number(row.value ?? row.sum)
    }));

    mapped.sort((a, b) => b.timestamp - a.timestamp);
    const latestThree = mapped.slice(0, 3);

    if (latestThree.length < 3 || latestThree.some(m => !Number.isFinite(m.consumption))) {
        throw new Error('KUNNA_INSUFFICIENT_MEASUREMENTS');
    }

    return latestThree;
}

function buildFeatures(measurements, predictionDate) {
    const consumo_t = measurements[0].consumption;
    const consumo_t_1 = measurements[1].consumption;
    const consumo_t_2 = measurements[2].consumption;

    const hora = predictionDate.getUTCHours();
    const jsDay = predictionDate.getUTCDay();
    const dia_semana = jsDay === 0 ? 6 : jsDay - 1;
    const mes = predictionDate.getUTCMonth() + 1;
    const dia_mes = predictionDate.getUTCDate();

    return [
        consumo_t,
        consumo_t_1,
        consumo_t_2,
        hora,
        dia_semana,
        mes,
        dia_mes
    ];
}

async function getFeatures() {
    const timeRange = getTimeRange();
    const records = await fetchKunna(timeRange.start, timeRange.end);
    const measurements = processMeasurements(records);
    return buildFeatures(measurements, timeRange.predictionDate);
}

module.exports = {
    getFeatures
};