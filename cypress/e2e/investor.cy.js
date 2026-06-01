describe('Intelligent Investor', () => {
  it('calculates buckets and displays chart', () => {
    cy.visit('http://localhost:8080');

    cy.get('#name').type('Pash');
    cy.get('#grossSalary').clear().type('15000');
    cy.get('#bankNet').clear().type('10000');

    cy.contains('Calculate').click();

    cy.get('#fixedCosts').should('contain', '₪');
    cy.get('#savingsGoals').should('contain', '₪');
    cy.get('#activeInvestments').should('contain', '₪');
    cy.get('#guiltFreeSpending').should('contain', '₪');

    cy.get('#projectionChart').should('exist');
  });
});
