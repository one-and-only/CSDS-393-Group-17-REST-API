describe('School Endpoints Unit Tests', () => {
    it('Getting all schools with user counts succeeds', () => {
        cy.request("schools").then(response => {
            expect(response.status).to.equal(200, "Getting list of all schools with user counts should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
        })
    });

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
                userCount: 1,
            });
        })
    });
});