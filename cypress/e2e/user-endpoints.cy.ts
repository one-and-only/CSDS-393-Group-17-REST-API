describe('User Endpoints Unit Tests', () => {
  beforeEach(() => {
    cy.task('reseedDatabase')
  })

  it('Login fails with non-existent credentials', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {},
      url: "login"
    }).then(response => {
      expect(response.status).to.equal(400, "Login should have failed with HTTP 400; different code was found instead!")
    })
  })

  it('Login fails with valid username but wrong password', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {
        username: "UnitTester",
        password: "invalidPassword123"
      },
      url: "login"
    }).then(response => {
      expect(response.status).to.equal(400, "Login should have failed with HTTP 400; different code was found instead!")
    })
  })

  it('Login fails with invalid credentials', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {
        username: "invalidValue123",
        password: "invalidValue123"
      },
      url: "login"
    }).then(response => {
      expect(response.status).to.equal(400, "Login should have failed with HTTP 400; different code was found instead!")
    })
  })

  it('Login succeeds with test user credentials', () => {
    cy.request("POST", "login", { username: "UnitTester", password: "unitTester" }).then(response => {
      expect(response.status).to.equal(200, "Login should have succeeded; failed on login status return code check!")
      expect(response.body).to.haveOwnProperty(
        "accessToken",
        "9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252",
        "Expected login to have succeeded; failed on access token value check!"
      )
    })
  })

  it('Signup fails due to empty data input', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {},
      url: "signup"
    }).then(response => {
      expect(response.status).to.equal(400, "Signup should have failed with HTTP 400; different code was found instead!")
    })
  })

  it('Signup fails due to insufficient data input', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {
        "email": "test123",
        "password": "test123"
      },
      url: "signup"
    }).then(response => {
      expect(response.status).to.equal(400, "Signup should have failed with HTTP 400; different code was found instead!")
    })
  })

  it('Signup fails due to invalid school input', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {
        "firstName": "Unit",
        "lastName": "Test Jr.",
        "email": "test123@example.com",
        "school": "InvalidSchool",
        "username": "test123",
        "password": "pass123",
      },
      url: "signup"
    }).then(response => {
      expect(response.status).to.equal(400, "Signup should have failed with HTTP 400; different code was found instead!")
    })
  })

  it('Signup succeeds after supplying all necessary data', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {
        "firstName": "Unit",
        "lastName": "Test Jr.",
        "email": "test123@example.com",
        "school": "Case Western Reserve University",
        "username": "test123",
        "password": "pass123",
      },
      url: "signup"
    }).then(response => {
      expect(response.status).to.equal(200, "Signup should have failed with HTTP 400; different code was found instead!")
      expect(response.body.accessToken.length).to.equal(128, "Access Token should always be 128 characters long; different size was found instead!")
    })
  })
})