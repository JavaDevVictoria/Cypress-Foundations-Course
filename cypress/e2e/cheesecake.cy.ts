describe('Cheesecake Shop Page', () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    cy.visit('/shop/cheesecake');
    // Wait for the client-only (ssr:false) navbar to hydrate before interacting.
    cy.get('a[href="/cart"]', { timeout: 15000 }).should("be.visible");
    cy.get("[data-testid=pie-item]").as("pieItems");
  });

  it("renders the Cheesecake section", () => {
    cy.get("h1").contains("Cheesecake").should("exist");
  })

  it("renders all Cheesecake with name and price", () => {
    cy.get("@pieItems").each(($el) => {
      cy.wrap($el).find("h3").should("exist"); // Pie name
      cy.wrap($el).find("p").contains("$").should("exist"); // Price
    });
  })

  it("should add all cheesecakes to cart and validate cart count", () => {
    cy.get("@pieItems").then(($items) => {
      const itemCount = $items.length;
      cy.wrap($items).each(($item) => {
        cy.wrap($item).contains("button", "Add to Cart").click();
      })

      // Validate cart count
      cy.get("[data-testid=cart-count]", { timeout: 15000 }).should("have.text", String(itemCount));

      // Review cart page
      cy.get('a[href="/cart"]', { timeout: 15000 }).should("be.visible").click();
      cy.url({ timeout: 15000 }).should("include", "/cart");
      cy.get("[data-testid=cart-items]", { timeout: 15000 }).should("have.length", itemCount);
      cy.get("[data-testid=cart-items]").each(($item) => {
        cy.wrap($item).find("h3").should("exist"); // Pie name
        cy.wrap($item).find("p").contains("$").should("exist"); // Price
      });
  });
  
  })
});