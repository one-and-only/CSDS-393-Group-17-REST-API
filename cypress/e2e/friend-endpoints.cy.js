describe('Friend Endpoints Unit Tests', () => {
    beforeEach(() => {
        cy.task('clearFriendRequestsTable');
    });

    // Friends list
    it('Getting friends list by user ID should fail due to invalid access token', () => {
        cy.task('prepAcceptedFriendRequests');

        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "users/2/friends",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting friends list by user ID should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Getting friends list by user ID should fail due to invalid user ID', () => {
        cy.task('prepAcceptedFriendRequests');

        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "users/99/friends",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Getting friends list by user ID should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Getting friends list by user ID should succeed', () => {
        cy.task('prepAcceptedFriendRequests');

        cy.request({
            method: "get",
            url: "users/2/friends",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting friends list by user ID should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
            expect(response.body.length).to.equal(1);
        });
    });

    // Pending friend requests
    it('Getting pending friend requests should fail due to invalid access token', () => {
        cy.task('prepPendingFriendRequests');

        cy.request({
            failOnStatusCode: false,
            method: "get",
            url: "users/2/friends/pending",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Getting pending friend requests should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Getting pending friend requests should succeed', () => {
        cy.task('prepPendingFriendRequests');

        cy.request({
            method: "get",
            url: "users/2/friends/pending",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Getting pending friend requests should have succeeded; got non-success code instead!");
            expect(response.body).to.be.an("array");
        });
    });

    // Send friend request
    it('Sending friend request should fail due to invalid bearer token', () => {
        cy.request({
            failOnStatusCode: false,
            method: "post",
            url: "users/3/friend-request",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Sending friend request should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Sending friend request should fail due to invalid user ID', () => {
        cy.request({
            failOnStatusCode: false,
            method: "post",
            url: "users/99/friend-request",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Sending friend request should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Sending friend request should succeed', () => {
        cy.request({
            method: "post",
            url: "users/3/friend-request",
            headers: {
                "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
            }
        }).then(response => {
            expect(response.status).to.equal(201, "Sending friend request should have succeeded; got non-success code instead!");
        });
    });

    // Accept pending friend request
    // in this group; using bearer of second test user because accepting is from
    // the requested user's perspective
    it('Accepting friend request should fail due to invalid bearer token', () => {
        cy.task('prepPendingFriendRequests');

        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "friend-requests/2/accept",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Accepting friend request should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Accepting friend request should fail due to invalid user ID', () => {
        cy.task('prepPendingFriendRequests');

        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "friend-requests/99/accept",
            headers: {
                "Authorization": "Bearer 2063fef58d79e1b052b62703399fb76d3a27c3c95014f519ddd9a756dfa0d5e7b5aaddbed059ffe269ad6304504763092e6cb8854c6ec56896f9e9d3238abf3a"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Accepting friend request should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Accepting friend request should succeed', () => {
        cy.task('prepPendingFriendRequests');

        cy.request({
            method: "patch",
            url: "friend-requests/2/accept",
            headers: {
                "Authorization": "Bearer 2063fef58d79e1b052b62703399fb76d3a27c3c95014f519ddd9a756dfa0d5e7b5aaddbed059ffe269ad6304504763092e6cb8854c6ec56896f9e9d3238abf3a"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Accepting friend request should have succeeded; got non-success code instead!");
        });
    });

    // Reject pending friend request
    // in this group; using bearer of second test user because rejecting is from
    // the requested user's perspective
    it('Rejecting friend request should fail due to invalid bearer token', () => {
        cy.task('prepPendingFriendRequests');

        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "friend-requests/2/reject",
            headers: {
                "Authorization": "Bearer invalidBearer"
            }
        }).then(response => {
            expect(response.status).to.equal(401, "Rejecting friend request should have failed with HTTP 401; different code was found instead!");
        });
    });

    it('Rejecting friend request should fail due to invalid user ID', () => {
        cy.task('prepPendingFriendRequests');

        cy.request({
            failOnStatusCode: false,
            method: "patch",
            url: "friend-requests/99/reject",
            headers: {
                "Authorization": "Bearer 2063fef58d79e1b052b62703399fb76d3a27c3c95014f519ddd9a756dfa0d5e7b5aaddbed059ffe269ad6304504763092e6cb8854c6ec56896f9e9d3238abf3a"
            }
        }).then(response => {
            expect(response.status).to.equal(404, "Rejecting friend request should have failed with HTTP 404; different code was found instead!");
        });
    });

    it('Rejecting friend request should succeed', () => {
        cy.task('prepPendingFriendRequests');

        cy.request({
            method: "patch",
            url: "friend-requests/2/reject",
            headers: {
                "Authorization": "Bearer 2063fef58d79e1b052b62703399fb76d3a27c3c95014f519ddd9a756dfa0d5e7b5aaddbed059ffe269ad6304504763092e6cb8854c6ec56896f9e9d3238abf3a"
            }
        }).then(response => {
            expect(response.status).to.equal(200, "Rejecting friend request should have succeeded; got non-success code instead!");
        });
    });

    // // Remove friend
    // it('Removing friend should fail due to invalid bearer token', () => {
    //     cy.task('prepAcceptedFriendRequests');

    //     cy.request({
    //         failOnStatusCode: false,
    //         method: "delete",
    //         url: "users/friends/3",
    //         headers: {
    //             "Authorization": "Bearer invalidBearer"
    //         }
    //     }).then(response => {
    //         expect(response.status).to.equal(401, "Removing friend should have failed with HTTP 401; different code was found instead!");
    //     });
    // });

    // it('Removing friend should fail due to invalid friend ID', () => {
    //     cy.task('prepAcceptedFriendRequests');

    //     cy.request({
    //         failOnStatusCode: false,
    //         method: "delete",
    //         url: "users/friends/99",
    //         headers: {
    //             "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
    //         }
    //     }).then(response => {
    //         expect(response.status).to.equal(404, "Removing friend should have failed with HTTP 404; different code was found instead!");
    //     });
    // });

    // it('Removing friend should succeed', () => {
    //     cy.task('prepAcceptedFriendRequests');

    //     cy.request({
    //         failOnStatusCode: false,
    //         method: "delete",
    //         url: "users/friends/3",
    //         headers: {
    //             "Authorization": "Bearer 9d2272fd048bfeedda522935244fc4450fb61a9da6f7b7cea529c6c11033e9efee6b140b6e4b372f0c81a07a6e040be5150f506922e8a5c47719f7be2c707252"
    //         }
    //     }).then(response => {
    //         expect(response.status).to.equal(200, "Removing friend should have succeeded; got non-success code instead!");
    //     });
    // });
});