// Users log in with a short username and password; auth needs an email and a 6+ char password,
// so both are derived deterministically from what the user types.
export const loginEmail = (username: string) =>
  `srcf.k7q2.${username.trim().toLowerCase()}@hotmail.com`;
export const loginPassword = (password: string) => `srcf-${password}-login`;
