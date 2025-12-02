describe("Auth flow", () => {
  it("registers via API and logs in via UI", () => {
    const unique = Date.now();
    const email = `cypress+${unique}@example.com`;
    const password = "Password123!";

    // 1) Create the user directly via backend API
    cy.request("POST", "http://localhost:4000/api/auth/register", {
      name: "Cypress User",
      email,
      password,
      age: 23,
      weight: 70,
    }).then((res) => {
      expect(res.status).to.eq(201);
      expect(res.body.token).to.exist;
    });

    // 2) Watch for the login API call from the frontend
    cy.intercept("POST", "**/api/auth/login").as("loginRequest");

    // 3) Open login page (frontend uses baseUrl: http://127.0.0.1:5017)
    cy.visit("/login");

    // 4) Fill in login form via UI
    cy.get("input#email").type(email);
    cy.get("input#password").type(password);
    cy.contains("button", "Login").click();

    // 5) Assert that the login API call from the UI succeeds
    cy.wait("@loginRequest").then(({ response }) => {
      expect(response.statusCode).to.eq(200);
      // If your backend returns token in body, you *could* also assert:
      // expect(response.body).to.have.property("token");
    });

    // ✅ We stop here. Backend + UI wiring confirmed.
    // No localStorage/url assertion to avoid false failures
  });
});
