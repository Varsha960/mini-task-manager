function isStrongPassword(password) {
  if (typeof password !== "string") {
    return false;
  }

  const trimmed = password.trim();

  return (
    trimmed.length >= 8 &&
    /[a-z]/.test(trimmed) &&
    /[A-Z]/.test(trimmed) &&
    /[0-9]/.test(trimmed) &&
    /[^A-Za-z0-9]/.test(trimmed)
  );
}

function getPasswordRequirementsMessage() {
  return "Password must be at least 8 characters and include uppercase, lowercase, number, and special character";
}

module.exports = { getPasswordRequirementsMessage, isStrongPassword };