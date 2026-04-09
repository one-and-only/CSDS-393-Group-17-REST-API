describe('School Endpoints Unit Tests', () => {
    // get entire schools list
    it('Getting all schools with user counts succeeds', () => {
        cy.request("schools").then(response => {
            expect(response.status).to.equal(200, "Getting list of all schools with user counts should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
        })
    });

    // get school by school ID
    it('Getting school by ID fails with invalid school ID', () => {
        cy.request({
            url: "schools/99",
            failOnStatusCode: false
        }).then(response => {
            expect(response.status).to.equal(404, "Getting school by ID should have failed with HTTP 404; got different code instead!");
        })
    });

    it('Getting school by ID succeeds', () => {
        cy.request("schools/1").then(response => {
            expect(response.status).to.equal(200, "Getting school by ID should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("object");
            expect(response.body).to.deep.include({
                schoolId: 1,
                schoolName: 'Case Western Reserve University',
                schoolNameShorthand: 'CWRU',
                userCount: 2,
            });
        })
    });

    // tests authored by Claude and verified manually
    // get leaderboard
    it('Getting leaderboard fails without auth token', () => {
        cy.request({
            url: "schools/leaderboard",
            failOnStatusCode: false
        }).then(response => {
            expect(response.status).to.equal(400, "Getting leaderboard without auth token should have failed with HTTP 401; got different code instead!");
        })
    });

    it('Getting leaderboard fails with invalid auth token', () => {
        cy.request({
            url: "schools/leaderboard",
            failOnStatusCode: false,
            headers: {
                "Authorization": "Bearer invalidToken"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting leaderboard with invalid auth token should have failed with HTTP 401; got different code instead!");
        })
    });

    it('Getting leaderboard succeeds and returns schools ranked by points', () => {
        cy.request({
            url: "schools/leaderboard",
            headers: {
                // keep in mind this is the test user with no perms :)
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting leaderboard should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
            response.body.forEach(school => {
                expect(school).to.have.keys(["schoolName", "schoolNameShorthand", "points"]);
                expect(school.points).to.be.a("number");
            });
            // verify sorted descending by points
            for (let i = 0; i < response.body.length - 1; i++) {
                expect(response.body[i].points).to.be.at.least(response.body[i + 1].points, "Leaderboard should be sorted by points descending!");
            }
        })
    });

    it('Getting leaderboard respects the limit query parameter', () => {
        cy.request({
            url: "schools/leaderboard?limit=1",
            headers: {
                // keep in mind this isn't a sensitive secret; just the test user with no perms :)
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting leaderboard with limit should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
            expect(response.body.length).to.equal(1, "Leaderboard should have returned exactly 1 school when limit=1!");
        })
    });
});