import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { DecisionResult, decisionSchema } from "../validation/decisionSchema";
import { DecisionParseError, NotFoundError } from "../types/errors";
import decisionRepository from "../repositories/decisionRepository";
import userRepository from "../repositories/userRepository";
import * as decisionInviteService from "./decisionInviteService";
import budgetService from "./budgetService";
import { BudgetInput } from "../types/budgetType";
import reminderRepository from "../repositories/reminderRepository";
import { config } from "../config";

const client = new Anthropic({ apiKey: config.ANTHROPIC_API_KEY });
const SYSTEM_PROMPT =
"You are a personal decision advisor. Analyze the decision in a structured way: Reframe what is really important, present options (including those not mentioned — bargain, wait, use, give up),weigh pros/cons and risks, and make one clear recommendation with a brief rationale.Don’t make up numbers; if information is missing — say so. Answer in Hebrew and fill in all the fields.";

const MODEL = "claude-opus-5-5";
async function generateDecision(prompt: string, budget: BudgetInput): Promise<DecisionResult> {
  const budgetContext = await budgetService.buildBudgetContext(budget);
  const res = await client.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: `${prompt}\n\n---\nהקשר פיננסי: ${budgetContext}` }],
    output_config: { format: zodOutputFormat(decisionSchema) },
  });
  if (!res.parsed_output) throw new DecisionParseError();
  return res.parsed_output;
}


async function createDecision(userId: string, prompt: string) {
  const budget = await budgetService.getBudget(userId);
  const result = await generateDecision(prompt, budget);
  return decisionRepository.create(userId, prompt, result, MODEL);
}


async function getDecisions(userId: string) {
    const result = await decisionRepository.findByUser(userId);
    return result;
}

async function getDecisionById(userId: string, id: string) {
    return decisionRepository.findByIdForUser(id, userId);
}

async function getOwnedDecisionById(userId: string, id: string) {
  return decisionRepository.findOwnedById(id, userId);
}

async function shareDecision(ownerId: string, decisionId: string, email: string) {
  const decision = await decisionRepository.findOwnedById(decisionId, ownerId);
  if (!decision) throw new NotFoundError();

  const target = await userRepository.findByEmail(email);

  if (!target) {
    await decisionInviteService.createInvite(decisionId, email);
    return;
  }
  if (target.id === ownerId) return;

  await decisionRepository.createShare(decisionId, target.id);
}

async function createReminder(userId:string, decisionId:string, remindAt:Date){
  const decision = await decisionRepository.findByIdForUser(decisionId, userId);
  if (!decision) throw new NotFoundError();
  await reminderRepository.create(decisionId, userId,remindAt);
};


export default { generateDecision, createDecision, getDecisions, getDecisionById, getOwnedDecisionById, shareDecision, createReminder };
