export function validatePassword(password) {
  if ([...password].length < 12 || new TextEncoder().encode(password).length > 72) {
    throw new Error('Use at least 12 characters and no more than 72 UTF-8 bytes.');
  }
}
