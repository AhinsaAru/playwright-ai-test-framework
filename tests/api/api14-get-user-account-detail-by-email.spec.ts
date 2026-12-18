import { expect, test } from '@fixtures';

test.describe('API14: GET user account detail by email', () => {
  test('GET /api/getUserDetailByEmail returns the account details', async ({
    apiClient,
    testUser,
  }) => {
    const { status, body } = await apiClient.getUserDetailByEmail(testUser.email);

    expect(status).toBe(200);
    expect(body.responseCode).toBe(200);
    expect(body.user).toEqual({
      id: expect.any(Number),
      name: testUser.name,
      email: testUser.email,
      title: testUser.title,
      birth_day: testUser.birthDay,
      birth_month: testUser.birthMonth,
      birth_year: testUser.birthYear,
      first_name: testUser.firstName,
      last_name: testUser.lastName,
      company: testUser.company,
      address1: testUser.address1,
      address2: testUser.address2,
      country: testUser.country,
      state: testUser.state,
      city: testUser.city,
      zipcode: testUser.zipcode,
    });
  });
});
