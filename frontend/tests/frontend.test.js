const fs = require('fs');
const path = require('path');

describe('Frontend structure', () => {
  test('index.html contains required financial inputs and bucket outputs', () => {
    const html = fs.readFileSync(
      path.join(__dirname, '../index.html'),
      'utf8'
    );

    expect(html).toContain('grossSalary');
    expect(html).toContain('bankNet');
    expect(html).toContain('fixedCosts');
    expect(html).toContain('savingsGoals');
    expect(html).toContain('activeInvestments');
    expect(html).toContain('guiltFreeSpending');
    expect(html).toContain('projectionChart');
  });
});

