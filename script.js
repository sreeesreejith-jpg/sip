document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const elements = {
        monthlySip: document.getElementById('monthlySip'),
        monthlySipRange: document.getElementById('monthlySipRange'),
        rateOfReturn: document.getElementById('rateOfReturn'),
        rateOfReturnRange: document.getElementById('rateOfReturnRange'),
        tenure: document.getElementById('tenure'),
        tenureRange: document.getElementById('tenureRange'),
        stepUp: document.getElementById('stepUp'),
        stepUpRange: document.getElementById('stepUpRange'),
        calculateBtn: document.getElementById('calculateBtn'),
        totalInvestedDisplay: document.getElementById('totalInvestedDisplay'),
        totalGainsDisplay: document.getElementById('totalGainsDisplay'),
        maturityValueDisplay: document.getElementById('maturityValueDisplay'),
        breakdownTableBody: document.querySelector('#breakdownTable tbody')
    };

    let pieChart = null;
    let lineChart = null;

    // Synchronize Range and Number inputs
    const syncInputs = (num, range) => {
        num.addEventListener('input', () => {
            range.value = num.value;
            calculateSIP();
        });
        range.addEventListener('input', () => {
            num.value = range.value;
            calculateSIP();
        });
    };

    syncInputs(elements.monthlySip, elements.monthlySipRange);
    syncInputs(elements.rateOfReturn, elements.rateOfReturnRange);
    syncInputs(elements.tenure, elements.tenureRange);
    syncInputs(elements.stepUp, elements.stepUpRange);

    elements.calculateBtn.addEventListener('click', calculateSIP);

    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            maximumFractionDigits: 0
        }).format(amount);
    }

    function calculateSIP() {
        const initialSip = parseFloat(elements.monthlySip.value);
        const annualRate = parseFloat(elements.rateOfReturn.value) / 100;
        const years = parseInt(elements.tenure.value);
        const stepUpPct = parseFloat(elements.stepUp.value) / 100;

        const monthlyRate = annualRate / 12;
        let totalInvested = 0;
        let currentValue = 0;
        let currentSip = initialSip;

        const yearlyData = [];
        const chartLabels = [];
        const chartInvestedData = [];
        const chartValueData = [];

        for (let year = 1; year <= years; year++) {
            let yearlyInvestment = 0;

            // Monthly compounding within the year
            for (let month = 1; month <= 12; month++) {
                totalInvested += currentSip;
                yearlyInvestment += currentSip;
                currentValue = (currentValue + currentSip) * (1 + monthlyRate);
            }

            yearlyData.push({
                year,
                monthlySip: currentSip,
                totalInvested: totalInvested,
                portfolioValue: currentValue
            });

            chartLabels.push(`Year ${year}`);
            chartInvestedData.push(Math.round(totalInvested));
            chartValueData.push(Math.round(currentValue));

            // Apply Step-up at the end of the year for the next year
            currentSip = currentSip * (1 + stepUpPct);
        }

        updateUI(yearlyData, totalInvested, currentValue);
        updateCharts(totalInvested, currentValue, chartLabels, chartInvestedData, chartValueData);
    }

    function updateUI(yearlyData, totalInvested, maturityValue) {
        elements.totalInvestedDisplay.textContent = formatCurrency(totalInvested);
        elements.totalGainsDisplay.textContent = formatCurrency(maturityValue - totalInvested);
        elements.maturityValueDisplay.textContent = formatCurrency(maturityValue);

        elements.breakdownTableBody.innerHTML = yearlyData.map(data => `
            <tr>
                <td>${data.year}</td>
                <td>${formatCurrency(data.monthlySip)}</td>
                <td>${formatCurrency(data.totalInvested)}</td>
                <td>${formatCurrency(data.portfolioValue)}</td>
            </tr>
        `).join('');
    }

    function updateCharts(invested, total, labels, investedData, valueData) {
        const gains = total - invested;

        // Pie Chart
        if (pieChart) pieChart.destroy();
        const pieCtx = document.getElementById('pieChart').getContext('2d');
        pieChart = new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: ['Invested', 'Gains'],
                datasets: [{
                    data: [invested, gains],
                    backgroundColor: ['#818cf8', '#38bdf8'],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#94a3b8', font: { family: 'Outfit' } }
                    }
                },
                cutout: '70%'
            }
        });

        // Line Chart
        if (lineChart) lineChart.destroy();
        const lineCtx = document.getElementById('lineChart').getContext('2d');
        lineChart = new Chart(lineCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Portfolio Value',
                        data: valueData,
                        borderColor: '#38bdf8',
                        backgroundColor: 'rgba(56, 189, 248, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Total Invested',
                        data: investedData,
                        borderColor: '#818cf8',
                        borderDash: [5, 5],
                        fill: false,
                        tension: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#94a3b8', font: { family: 'Outfit' } }
                    }
                },
                scales: {
                    y: {
                        ticks: { color: '#94a3b8' },
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    },
                    x: {
                        ticks: { color: '#94a3b8' },
                        grid: { display: false }
                    }
                }
            }
        });
    }

    // Initial calculation
    calculateSIP();
});
