import { expect, test } from '@fixtures';
import { ApiMessage } from '@utils/api/schemas';
import { buildUser } from '@utils/data/userFactory';

test.describe('API13: PUT METHOD To Update User Account', () => {
  test('PUT /api/updateAccount changes the user details', async ({ apiClient, testUser }) => {
    // Same account (email + password); every other field freshly generated.
    const updated = buildUser({ email: testUser.email, password: testUser.password });

    const { status, body } = await apiClient.updateAccount(updated);
    expect(status).toBe(200);
    expect(body).toEqual({ responseCode: 200, message: ApiMessage.userUpdated });

    const detail = await apiClient.getUserDetailByEmail(testUser.email);
    expect(detail.body.responseCode).toBe(200);
    expect(detail.body.user).toMatchObject({
      name: updated.name,
      email: testUser.email,
      first_name: updated.firstName,
      last_name: updated.lastName,
      company: updated.company,
      address1: updated.address1,
      address2: updated.address2,
      country: updated.country,
      state: updated.state,
      city: updated.city,
      zipcode: updated.zipcode,
    });
  });
});
