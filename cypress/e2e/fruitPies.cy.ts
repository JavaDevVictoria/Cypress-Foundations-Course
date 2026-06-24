describe('Fruit Pies Shop Page', () => {
    beforeEach(() => {
        cy.intercept('GET', '/api/pies?category=fruit').as('getFruitPies');
        cy.visit('/shop/fruit');
        cy.wait('@getFruitPies').then((interception) => {
            expect(interception.response.statusCode).to.equal(200);
            expect(interception.response.body).to.have.length.greaterThan(0);
        });
    });

    it("renders the fruit pies secton", () => {
        cy.get("h1").contains("Fruit Pies").should("exist");
    });

    // Demonstrate retryablility of Cypress commands
    it("renders all fruit pies with name and price", () => {
        cy.get("[data-testid=pie-item]").each(($el) => {
            cy.wrap($el).find("h3").should("exist"); // Pie name
            cy.wrap($el).find("p").contains("$").should("exist"); // Price
        })
    })
});