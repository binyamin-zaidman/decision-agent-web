export class EmailAlreadyExistsError extends Error {
  constructor() { super("EMAIL_ALREADY_EXISTS"); this.name = "EmailAlreadyExistsError"; }
}
export class BreachedPasswordError extends Error {
  constructor() { super("BREACHED_PASSWORD"); this.name = "BreachedPasswordError"; }
}

export class InvalidCredentialsError extends Error {
  constructor() { super("INVALID_CREDENTIALS"); this.name = "InvalidCredentialsError"; }
}

export class EmailNotVerifiedError extends Error {
  constructor() { super("EMAIL_NOT_VERIFIED"); this.name = "EmailNotVerifiedError"; }
}

export class DecisionParseError extends Error{
    constructor() { super("DECISION_NOT_PARSE"); this.name = "DecisionParseError"; }
}
export class NotFoundError extends Error{
    constructor() { super("NOT_FOUND"); this.name = "NotFoundError"; }
}