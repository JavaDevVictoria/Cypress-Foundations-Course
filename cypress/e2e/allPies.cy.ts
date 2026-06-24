describe('All Pies Shop Page', () => {
    beforeEach(() => {
        cy.visit('/shop');
    });

    it("renders the all pies secton", () => {
        cy.get("h1").contains("All Pies").should("exist");
    });

    // Demonstrate retryablility of Cypress commands
    it("renders all pies with name and price", () => {
        cy.get("[data-testid=pie-item]").each(($el) => {
            cy.wrap($el).find("h3").should("exist"); // Pie name
            cy.wrap($el).find("p").contains("$").should("exist"); // Price
        })
    })
});