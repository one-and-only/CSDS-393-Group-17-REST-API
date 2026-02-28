describe('User Activity Endpoints Unit Tests', () => {
    afterEach(() => {
        cy.task('reseedUserActivityTable');
    });

    // Get public user's activities list
    it('Getting user activities by ID should fail due to invalid access token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "users/1/activities",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting user activities by ID should have failed with HTTP 400; different code was found instead!");
        });
    });

    it('Getting user activities by ID should fail due to invalid user ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "users/99/activities",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Getting user activities by ID should have failed with HTTP 400; different code was found instead!");
        });
    });

    it('Getting user activities by ID should succeed', () => {
        cy.request({
            method: "get",
            url: "users/2/activities",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting user activities by ID should have succeeded; got non-success code instead");
            expect(response.body).to.be.an("array");
        });
    });

    // Get current activities
    it('Getting current user activities should fail due to invalid access token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "users/1/activities",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting current user activities should have failed with HTTP 400; different code was found instead!");
        });
    });

    it('Getting user activities by ID should succeed', () => {
        cy.request({
            method: "get",
            url: "activities",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting current user activities should have succeeded; got non-success code instead");
            expect(response.body).to.be.an("array");
        });
    });

    // Create new activity
    it('Creating activity should fail due to invalid access token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "post",
            url: "activities",
            headers: {
                "Authorization": "Bearer invalidBearer"
            },
            body: {
                categoryName: "",
                activityDeadline: new Date().toISOString(),
                details: "",
                isPrivate: false
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Creating activity should have failed with HTTP 400; different code was found instead!");
        });
    });

    it('Creating activity should fail due to invalid data', () => {
        cy.request({
            failOnStatusCode: false,
            method: "post",
            url: "activities",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(400, "Creating activity should have failed with HTTP 400; different code was found instead!");
        });
    });

    it('Creating activity should succeed', () => {
        cy.request({
            method: "post",
            url: "activities",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
            body: {
                categoryName: "Professional",
                activityDeadline: new Date().toISOString(),
                details: "Random Details",
                isPrivate: false
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Creating activity should have failed with HTTP 400; different code was found instead!");
            expect(response.body).to.be.an("object");
        });
    });

    // Get activity by ID
    it('Getting activity by ID should fail due to invalid access token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "activities/1",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting activity by ID should have failed with HTTP 401; got different code instead!");
        });
    });

    it('Getting activity by ID should fail due to invalid activity ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "activities/99",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Getting activity by ID should have failed with HTTP 404; got different code instead!");
        });
    });

    it('Getting activity by ID should succeed', () => {
        cy.request({
            method: "get",
            url: "activities/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting activity by ID should have succeeded; got non-success code instead");
            expect(response.body).to.be.an("object");
        });
    });

    // Update activity
    it('Updating activity should fail due to invalid access token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "activities/1",
            headers: {
                "Authorization": "Bearer invalidBearer"
            },
            body: {
                activityStatus: "active",
                activityDeadline: new Date().toISOString(),
                details: "",
                isPrivate: false
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Updating activity should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Updating activity should fail due to invalid activity ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "activities/99",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
            body: {
                activityStatus: "active",
                activityDeadline: new Date().toISOString(),
                details: "",
                isPrivate: false
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Updating activity should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Updating activity should fail due to invalid data', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "activities/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
        }).then(response => {
            expect(response.status).to.equal(400, "Updating activity should have failed with HTTP 400; different code was found instead!");
        });
    });

    it('Updating activity should succeed', () => {
        cy.request({
            method: "patch",
            url: "activities/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252",
            },
            body: {
                activityStatus: "active",
                activityDeadline: new Date().toISOString(),
                details: "",
                isPrivate: false
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Updating activity should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("object");
        });
    });

    // Delete activity
    it('Deleting activity should fail due to invalid access token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "delete",
            url: "activities/1",
            headers: {
                "Authorization": "Bearer invalidBearer",
            },
        }).then(response => {
            expect(response.status).to.equal(401, "Deleting activity should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Deleting activity should fail due to invalid activity ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "delete",
            url: "activities/99",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252",
            },
        }).then(response => {
            expect(response.status).to.equal(404, "Deleting activity should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Deleting activity should succeed', () => {
        cy.request({
            method: "delete",
            url: "activities/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252",
            },
        }).then(response => {
            expect(response.status).to.equal(200, "Deleting activity should have have succeeded; got non-success code instead!");
        });
    });
});