describe('User Endpoints Unit Tests', () => {
  afterEach(() => {
    cy.task('reseedUsersTable');
  });

  // Login
  it('Login fails with non-existent credentials', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {},
      url: "login"
    }).then(response => {
      expect(response.status).to.equal(400, "Login should have failed with HTTP 400; different code was found instead!");
    });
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
      expect(response.status).to.equal(400, "Login should have failed with HTTP 400; different code was found instead!");
    });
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
      expect(response.status).to.equal(400, "Login should have failed with HTTP 400; different code was found instead!");
    });
  })

  it('Login succeeds with test user credentials', () => {
    cy.request("POST", "login", { username: "UnitTester", password: "unitTester" }).then(response => {
      expect(response.status).to.equal(200, "Login should have succeeded; failed on login status return code check!");
      expect(response.body).to.haveOwnProperty(
        "accessToken",
        "9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252",
        "Expected login to have succeeded; failed on access token value check!"
      );
    });
  })

  // Signup
  it('Signup fails due to empty data input', () => {
    cy.request({
      failOnStatusCode: false,
      method: "POST",
      body: {},
      url: "signup"
    }).then(response => {
      expect(response.status).to.equal(400, "Signup should have failed with HTTP 400; different code was found instead!");
    });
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
      expect(response.status).to.equal(400, "Signup should have failed with HTTP 400; different code was found instead!");
    });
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
      expect(response.status).to.equal(400, "Signup should have failed with HTTP 400; different code was found instead!");
    });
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
      expect(response.status).to.equal(200, "Signup should have failed with HTTP 400; different code was found instead!");
      expect(response.body.accessToken.length).to.equal(128, "Access Token should always be 128 characters long; different size was found instead!");
    });
  })

  // get user profile (private)
  it('Getting private user profile fails due to invalid bearer token', () => {
    cy.request({
      failOnStatusCode: false,
      method: "get",
      headers: {
        "Authorization": "Bearer invalidBearer"
      },
      url: "users/me"
    }).then(response => {
      expect(response.status).to.equal(401, "Getting user profile should have failed with HTTP 401; different code was found instead!");
    });
  })

  it('Getting private user profile succeeds with valid bearer token', () => {
    cy.request({
      failOnStatusCode: false,
      method: "get",
      headers: {
        // keep in mind this isn't a sensitive secret; just the test user with no perms :)
        "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
      },
      url: "users/me"
    }).then(response => {
      expect(response.status).to.equal(200, "Getting user profile should have succeeded; non-success code was found instead!");
      expect(response.body).to.be.an("object");
      expect(response.body).to.deep.include({
        userId: 2,
        firstName: 'Unit',
        lastName: 'Test',
        username: 'UnitTester',
        email: 'unitTester@example.com',
        schoolId: 1,
        schoolName: 'Case Western Reserve University',
      });
    });
  })

  // get user profile (public)
  it('Getting public user profile fails with invalid user ID', () => {
    cy.request({
      url: "users/99",
      failOnStatusCode: false,
      headers: {
        "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
      }
    }).then(response => {
      expect(response.status).to.equal(404, "Getting user profile should have failed with HTTP 404; different code was found instead!");
    });
  })

  it('Getting public user profile succeeds with valid user ID', () => {
    cy.request({
      url: "users/2",
      headers: {
        "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
      }
    }).then(response => {
      expect(response.status).to.equal(200, "Getting user profile should have succeeded; non-success code was found instead!");
      expect(response.body).to.be.an("object");
      expect(response.body).to.deep.include({
        userId: 2,
        firstName: 'Unit',
        lastName: 'Test',
        username: 'UnitTester',
        email: 'unitTester@example.com',
        schoolId: 1,
        schoolName: 'Case Western Reserve University',
      });
    });
  })

  // update user's [own] profile
  it('Updating user\'s profile should fail due to invalid bearer token', () => {
    cy.request({
      method: "patch",
      url: "users/2",
      headers: {
        "Authorization": "Bearer invalidBearer"
      },
      body: { "username": "Updated" },
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.equal(401, "Updating own user profile should have failed with HTTP 401; different code was found instead!");
    });
  })

  it('Updating user\'s profile should fail due to invalid user ID', () => {
    cy.request({
      method: "patch",
      url: "users/99",
      headers: {
        "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
      },
      body: { "username": "Updated" },
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.equal(404, "Updating own user profile should have failed with HTTP 400; different code was found instead!");
    });
  })

  it('Updating user\'s profile should fail due to empty body', () => {
    cy.request({
      method: "patch",
      url: "users/2",
      headers: {
        "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
      },
      body: {},
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.equal(400, "Updating own user profile should have failed with HTTP 400; different code was found instead!");
    });
  })

  it('Updating user\'s profile should succeed', () => {
    cy.request({
      method: "patch",
      url: "users/2",
      headers: {
        "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
      },
      body: {
        "username": "Updated",
        "firstName": "updated",
        "lastName": "updated"
      }
    }).then(response => {
      expect(response.status).to.equal(200, "Updating own user profile should have succeeded; non-success code was found instead!");
      expect(response.body).to.be.an("object");
    });
  })

  // soft delete [own] user account
  it('Deleting user\'s profile should fail due to invalid bearer token', () => {
    cy.request({
      method: "delete",
      url: "users/2",
      headers: {
        "Authorization": "Bearer invalidToken"
      },
      body: {},
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.equal(401, "Deleting own user profile should have failed with HTTP 401; different was found instead!");
    });
  })

  it('Deleting user\'s profile should fail due to invalid userId', () => {
    cy.request({
      method: "delete",
      url: "users/99",
      headers: {
        "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
      },
      body: {},
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.equal(404, "Deleting own user profile should have failed with HTTP 400; different was found instead!");
    });
  })

  it('Deleting user\'s profile should succeed', () => {
    cy.request({
      method: "delete",
      url: "users/2",
      headers: {
        "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
      },
      body: {}
    }).then(response => {
      expect(response.status).to.equal(200, "Deleting own user profile should succeeded; non-success code was found instead!");
    });
  })
});