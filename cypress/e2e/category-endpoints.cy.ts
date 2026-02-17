describe('Category Endpoints Unit Tests', () => {
    afterEach(() => {
        cy.task('reseedCategoriesTable');
    });

    // list all categories
    it('Listing all categories should fail due to invalid access token', () => {
        cy.request({
            url: "categories",
            failOnStatusCode: false,
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Listing all categories should have failed with HTTP 401; got different code instead!");
        })
    });

    it('Listing all categories should succeed', () => {
        cy.request({
            url: "categories",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Listing all categories should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
        })
    });

    // create a category
    it('Creating a category should fail due to invalid access token', () => {
        cy.request({
            url: "categories",
            method: "post",
            failOnStatusCode: false,
            headers: {
                "Authorization": "Bearer invalidBearer"
            },
            body: {
                categoryName: "example category"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Creating a category should have failed with HTTP 401; got different code instead!");
        })
    });

    it('Creating a category should fail due to invalid data input', () => {
        cy.request({
            url: "categories",
            method: "post",
            failOnStatusCode: false,
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
            body: {}
        }).then(response => {
            expect(response.status).to.equal(400, "Creating a category should have failed with HTTP 400; got different code instead!");
        })
    });

    it('Creating a category should succeed', () => {
        cy.request({
            url: "categories",
            method: "post",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
            body: {
                categoryName: "example category",
                categoryWeight: 256,
                categoryDescription: "sample description"
            }
        }).then(response => {
            expect(response.status).to.equal(201, "Creating a category should have should have succeeded; got non-success code instead!");
        })
    });

    //     // update a category
    //     it('Updating a category should fail due to invalid data input', () => {
    //         cy.request({
    //             url: "categories",
    //             method: "patch",
    //             failOnStatusCode: false,
    //             headers: {
    //                 "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
    //             },
    //             body: {}
    //         }).then(response => {
    //             expect(response.status).to.equal(400, "Updating a category should have failed with HTTP 400; got different code instead!");
    //         })
    //     });

    //     it('Updating a category should fail due to invalid bearer token', () => {
    //         cy.request({
    //             url: "categories/1",
    //             method: "patch",
    //             failOnStatusCode: false,
    //             headers: {
    //                 "Authorization": "Bearer invalidBearer"
    //             },
    //             body: {
    //                 categoryName: "example category",
    //                 categoryWeight: 256,
    //                 categoryDescription: "sample description"
    //             }
    //         }).then(response => {
    //             expect(response.status).to.equal(401, "Updating a category should have failed with HTTP 401; got different code instead!");
    //         })
    //     });

    //     it('Updating a category should fail due to invalid category ID', () => {
    //         cy.request({
    //             url: "categories/99",
    //             method: "patch",
    //             failOnStatusCode: false,
    //             headers: {
    //                 "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
    //             },
    //             body: {
    //                 categoryName: "example category",
    //                 categoryWeight: 256,
    //                 categoryDescription: "sample description"
    //             }
    //         }).then(response => {
    //             expect(response.status).to.equal(404, "Updating a category should have failed with HTTP 404; got different code instead!");
    //         })
    //     });

    //     it('Updating a category should succeed', () => {
    //         cy.request({
    //             url: "categories/1",
    //             method: "patch",
    //             failOnStatusCode: false,
    //             headers: {
    //                 "Authorization": "Bearer invalidBearer"
    //             },
    //             body: {
    //                 categoryName: "example category",
    //                 categoryWeight: 256,
    //                 categoryDescription: "sample description"
    //             }
    //         }).then(response => {
    //             expect(response.status).to.equal(200, "Updating a category should have failed with HTTP 404; got different code instead!");
    //             expect(response.body).to.be.an("object");
    //             expect(response.body).to.deep.include({
    //                 categoryId: 1,
    //                 categoryName: 'example category',
    //                 categoryWeight: 256,
    //                 categoryDescription: 'sample description',
    //             });
    //         })
    //     });

        // delete a category
        it('Deleting a category should fail due to invalid category ID', () => {
            cy.request({
                url: "categories/99",
                method: "delete",
                failOnStatusCode: false,
                headers: {
                    "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
                }
            }).then(response => {
                expect(response.status).to.equal(404, "Deleting a category should have failed with HTTP 404; got different code instead!");
            })
        });

        it('Deleting a category should fail due to invalid bearer token', () => {
            cy.request({
                url: "categories/99",
                method: "delete",
                failOnStatusCode: false,
                headers: {
                    "Authorization": "Bearer invalidBearer"
                }
            }).then(response => {
                expect(response.status).to.equal(401, "Deleting a category should have failed with HTTP 401; got different code instead!");
            })
        });

        it('Deleting a category should succeed', () => {
            cy.request({
                url: "categories/1",
                method: "delete",
                failOnStatusCode: false,
                headers: {
                    "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
                }
            }).then(response => {
                expect(response.status).to.equal(200, "Deleting a category should have failed with HTTP 404; got different code instead!");
            })
        });
});