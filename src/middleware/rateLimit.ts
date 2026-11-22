import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { slowDown } from "express-slow-down";

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  limit: 200,               
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

export const loginEmailSlowDown = slowDown({
  windowMs: 15 * 60 * 1000,
  delayAfter: 3,                       
  delayMs: (used) => (used - 3) * 500,  
  maxDelayMs: 10_000,                
  skipSuccessfulRequests: true,
  keyGenerator: (req) => req.body.email,
});

export const loginIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,          
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, 
  limit: 10,                
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

export const decisionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, 
  limit: 20,                
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => req.session.userId ?? (req.ip ? ipKeyGenerator(req.ip) : "anon"),
});

export const reminderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, 
  limit: 20,                
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => req.session.userId ?? (req.ip ? ipKeyGenerator(req.ip) : "anon"),
});

