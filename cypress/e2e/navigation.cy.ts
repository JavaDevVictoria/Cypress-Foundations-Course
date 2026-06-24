describe("Navigate to Shop Pages", () => {
    beforeEach(() => {
        cy.viewport(1280, 720);
        cy.visit("/");
        // shop-button is in the client-only (ssr:false) navbar; extended timeout
        // absorbs the dynamic-import chunk load + on-demand dev compilation.
        cy.get("[data-testid=shop-button]", { timeout: 15000 }).as("shopButton");
    });

    it("should navigate to All Pies page, and load pies", () => {
        cy.get("@shopButton").click();
        cy.get("a").contains("All Pies").click();
        cy.url().should("include", "/shop");
        cy.contains("h1", "All Pies", { timeout: 15000 }).should("exist");
    });

    it("should navigate to Fruit Pies page, and load fruit pies", () => {
        cy.get("@shopButton").click();
        cy.get("a").contains("Fruit Pies").click();
        cy.url().should("include", "/shop/fruit");
        cy.contains("h1", "Fruit Pies", { timeout: 15000 }).should("be.visible");
    });

    it("should navigate to Seasonal Pies page, and load seasonal pies", () => {
        cy.get("@shopButton").click();
        cy.get("a").contains("Seasonal Pies").click();
        cy.url().should("include", "/shop/seasonal");
        cy.contains("h1", "Seasonal Pies", { timeout: 15000 }).should("be.visible");
    });

    it("should navigate to Cheesecake page, and load Cheesecakes", () => {
        cy.get("@shopButton").click();
        cy.get("a").contains("Cheesecakes").click();
        cy.url().should("include", "/shop/cheesecake");
        cy.contains("h1", "Cheesecakes", { timeout: 15000 }).should("be.visible");
    });
})