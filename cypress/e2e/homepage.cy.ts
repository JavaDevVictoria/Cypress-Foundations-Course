describe("Bethany's Pie Shop Homepage", () => {
    beforeEach(() => {
        cy.visit("/");
    });

    it("renders the home container", () => {
        cy.get("[data-testid=home-container]").should("exist");
    })

    it("renders the pies section", () => {
        cy.get("[data-testid=pies-section]").should("exist");
        cy.get("[data-testid=pie-item]").should("have.length.greaterThan", 0);
    })

    it("renders the hero carousel with all slides", () => {
        cy.get("[data-testid=hero-carousel]").should("exist");
        cy.get("[data-testid=carousel-slide]").should("have.length", 3);
    })

    it("list all pies of the month with name and price", () => {
         cy.get("[data-testid=pie-item]").each(($el) => {
            cy.wrap($el).find("h3").should("exist");
            cy.wrap($el).find("p").contains("$").should("exist");
         })   
    })

    it("can add a pie of the month to the cart", () => {
         // Ensure the viewport is wide enough that the hidden sm:flex navbar
         // container is visible (the cart link is display:none below 640px).
         cy.viewport(1280, 720);

         // Guard 1: wait for the client-only navbar to mount by asserting the
         // Cart link (href="/cart") is visible. The extended timeout (15 s)
         // absorbs the ssr:false dynamic import chunk load and on-demand dev
         // compilation that can delay first hydration beyond Cypress's default
         // 4 s. The link is always rendered once Navigation.tsx hydrates —
         // unlike cart-count which only appears after an item is added.
         // Without this wait, Cypress can click "Add to Cart" before React
         // has attached handlers.
         cy.get('a[href="/cart"]', { timeout: 15000 }).should("be.visible");

         // Guard 2: PiesOfTheMonth is a separate RSC subtree from the navbar,
         // so it may finish hydrating at a different time — this second guard is needed.
         cy.get("[data-testid=pie-item]").first().within(() => {
            cy.contains("button", "Add to Cart").should("be.visible").click();
         });

         // Guard 3: assert the badge is visible and shows "1" rather than
         // checking its DOM length. should("be.visible") retries for the full
         // command timeout, covering the async state update and the conditional
         // render that gates the badge on itemCount > 0.
         cy.get("[data-testid=cart-count]").should("be.visible").and("have.text", "1");
    });

    it("Clicking on Show Now on carousel will navigate to /shop page", () => {
         cy.get("[data-testid=carousel-shop-button]").first().click();
         cy.url().should("include", "/shop");
    });
});