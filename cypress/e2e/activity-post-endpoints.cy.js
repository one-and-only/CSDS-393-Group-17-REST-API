describe('User Activity Posts Endpoints Unit Tests', () => {
    afterEach(() => {
        cy.task('reseedUserActivityPostsTable');
    });

    // Get user activity posts by user ID
    it('Getting user activity posts by user ID should fail due to invalid access token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "users/2/posts",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting user activity posts by user ID should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Getting user activity posts by user ID should fail due to invalid user ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "users/99/posts",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Getting user activity posts by user ID should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Getting user activity posts by user ID should succeed', () => {
        cy.request({
            method: "get",
            url: "users/2/posts",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting user activity posts by user ID should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
        });
    });

    // Get social feed

    // TODO: find a way to add many posts and test pagination and per-request entry limits
    // to ensure result set size is compliant with API spec

    it('Getting social feed should fail due to invalid bearer token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "feed",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting social feed should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Getting social feed should succeed', () => {
        cy.request({
            method: "get",
            url: "feed",
            failOnStatusCode: false,
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting social feed should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
        });
    });

    // Get post by ID
    it('Getting post by ID should fail due to invalid bearer token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "posts/1",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting post by ID should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Getting post by ID should fail due to invalid post ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "posts/0",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Getting post by ID should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Getting post by ID should succeed', () => {
        cy.request({
            method: "get",
            url: "posts/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting post by ID should have should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("object");
        });
    });

    // Update post
    it('Updating post by ID should fail due to invalid bearer token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "posts/1",
            headers: {
                "Authorization": "Bearer invalidBearer"
            },
            body: {
                caption: "sample caption from unit tests!",
                postStatus: "public"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Updating post by ID should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Updating post by ID should fail due to invalid post ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "posts/0",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
            body: {
                caption: "sample caption from unit tests!",
                postStatus: "public"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Updating post by ID should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Updating post by ID should fail due to invalid post status', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "posts/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
            body: {
                caption: "sample caption from unit tests!",
                postStatus: "invalidStatus"
            }
        }).then(response => {
            expect(response.status).to.equal(400, "Updating post by ID should have failed with HTTP 400; different code was found instead!");
        });
    });

    it('Updating post by ID should fail due to invalid data input', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "posts/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
            body: {}
        }).then(response => {
            expect(response.status).to.equal(400, "Updating post by ID should have failed with HTTP 400; different code was found instead!");
        });
    });

    it('Updating post by ID should succeed', () => {
        cy.request({
            method: "patch",
            url: "posts/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
            body: {
                caption: "sample caption from unit tests!",
                postStatus: "public"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Updating post by ID should have succeeded; got non-success code instead!");
        });
    });

    // Delete post
    it('Deleting post by ID should fail due to invalid bearer token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "delete",
            url: "posts/1",
            headers: {
                "Authorization": "Bearer invalidBearer"
            },
        }).then(response => {
            expect(response.status).to.equal(401, "Deleting post by ID should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Deleting post by ID should fail due to invalid post ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "delete",
            url: "posts/0",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
        }).then(response => {
            expect(response.status).to.equal(404, "Deleting post by ID should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Deleting post by ID should succeed', () => {
        cy.request({
            method: "delete",
            url: "posts/1",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
        }).then(response => {
            expect(response.status).to.equal(200, "Deleting post by ID should have succeeded; got non-success code instead!");
        });
    });

    // Liking post
    it('Liking post by ID should fail due to invalid bearer token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "posts/1/like",
            headers: {
                "Authorization": "Bearer invalidBearer"
            },
        }).then(response => {
            expect(response.status).to.equal(401, "Liking post by ID should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Liking post by ID should fail due to invalid post ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "posts/99/like",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
        }).then(response => {
            expect(response.status).to.equal(404, "Liking post by ID should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Liking post should succeed', () => {
        cy.request({
            method: "patch",
            url: "posts/1/like",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
        }).then(response => {
            expect(response.status).to.equal(200, "Liking post by ID should have succeeded; got non-success code instead!");
        });
    });

    // Unliking post
    it('Unliking post by ID should fail due to invalid bearer token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "delete",
            url: "posts/1/like",
            headers: {
                "Authorization": "Bearer invalidBearer"
            },
        }).then(response => {
            expect(response.status).to.equal(401, "Unliking post by ID should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Unliking post by ID should fail due to invalid post ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "delete",
            url: "posts/99/like",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
        }).then(response => {
            expect(response.status).to.equal(404, "Unliking post by ID should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Unliking post should succeed', () => {
        cy.request({
            method: "delete",
            url: "posts/1/like",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            },
        }).then(response => {
            expect(response.status).to.equal(200, "Unliking post by ID should have succeeded; got non-success code instead!");
        });
    });
});