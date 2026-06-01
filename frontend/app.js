const API_BASE = 'http://localhost:3001';

let chart;

function formatCurrency(value) {
  return `₪${Number(value || 0).toLocaleString('en-US')}`;
}

function showMessage(text, isError = false) {
  const message = document.getElementById('message');
  message.textContent = text;
  message.style.color = isError ? '#dc2626' : '#16a34a';
}

function getInputValues() {
  return {
    name: document.getElementById('name').value.trim(),
    grossSalary: Number(document.getElementById('grossSalary').value),
    bankNet: Number(document.getElementById('bankNet').value),
    years: 15,
  };
}

function updateBuckets(data) {
  document.getElementById('fixedCosts').textContent = formatCurrency(data.fixedCosts);
  document.getElementById('savingsGoals').textContent = formatCurrency(data.savingsGoals);
  document.getElementById('activeInvestments').textContent = formatCurrency(data.activeInvestments);
  document.getElementById('guiltFreeSpending').textContent = formatCurrency(data.guiltFreeSpending);
}

function updateChart(projection) {
  const ctx = document.getElementById('projectionChart');

  const labels = projection.map((_, index) => `Year ${index + 1}`);

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Investment Projection',
          data: projection,
          borderWidth: 3,
          tension: 0.35,
          fill: false,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: true,
        },
      },
      scales: {
        y: {
          ticks: {
            callback: function(value) {
              return `₪${value.toLocaleString('en-US')}`;
            },
          },
        },
      },
    },
  });
}

async function calculate() {
  try {
    const { grossSalary, bankNet } = getInputValues();

    const response = await fetch(`${API_BASE}/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ grossSalary, bankNet, years: 15 }),
    });

    if (!response.ok) {
      throw new Error('Calculation failed');
    }

    const data = await response.json();

    updateBuckets(data);
    updateChart(data.wealthProjection);

    showMessage('Calculation completed successfully');
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function saveProfile() {
  try {
    const { name, grossSalary, bankNet } = getInputValues();

    if (!name) {
      showMessage('Please enter a name before saving', true);
      return;
    }

    const response = await fetch(`${API_BASE}/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, grossSalary, bankNet }),
    });

    if (!response.ok) {
      throw new Error('Failed to save profile');
    }

    const data = await response.json();

    document.getElementById('profileId').value = data.profile.id;

    updateBuckets({
      fixedCosts: data.spendingPlan.fixed_costs,
      savingsGoals: data.spendingPlan.savings_goals,
      activeInvestments: data.spendingPlan.active_investments,
      guiltFreeSpending: data.spendingPlan.guilt_free_spending,
    });

    updateChart(data.wealthProjection);

    showMessage(`Profile saved successfully. ID: ${data.profile.id}`);
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function loadProfile() {
  try {
    const profileId = document.getElementById('profileId').value;

    if (!profileId) {
      showMessage('Please enter a profile ID', true);
      return;
    }

    const response = await fetch(`${API_BASE}/profiles/${profileId}`);

    if (!response.ok) {
      throw new Error('Profile not found');
    }

    const data = await response.json();

    document.getElementById('name').value = data.name;
    document.getElementById('grossSalary').value = data.gross_salary;
    document.getElementById('bankNet').value = data.bank_net;

    updateBuckets({
      fixedCosts: data.fixed_costs,
      savingsGoals: data.savings_goals,
      activeInvestments: data.active_investments,
      guiltFreeSpending: data.guilt_free_spending,
    });

    const projectionResponse = await fetch(`${API_BASE}/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grossSalary: Number(data.gross_salary),
        bankNet: Number(data.bank_net),
        years: 15,
      }),
    });

    const projectionData = await projectionResponse.json();
    updateChart(projectionData.wealthProjection);

    showMessage('Profile loaded successfully');
  } catch (error) {
    showMessage(error.message, true);
  }
}

window.addEventListener('load', calculate);