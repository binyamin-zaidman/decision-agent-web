import { createHash,randomBytes } from "crypto";

export const generateToken = () => {
    const token = randomBytes(32).toString("base64url"); // this link to send in mail
    const tokenHash = hashToken(token); // this is to DB
    return { token, tokenHash };
    
};
export const hashToken = (token:string) => {
    const tokenHash = createHash("sha256").update(token).digest("hex"); // this is for DB
    return tokenHash;
};