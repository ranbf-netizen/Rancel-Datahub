// Instructions for the AI Studio tools. Each builder turns the visitor's
// answers into a detailed brief so the AI writes finished, ready-to-use work.

type Input = Record<string, unknown>;

/** Reads a field as trimmed text, capped so one request can't be huge. */
export function field(body: Input, key: string, max = 1500): string {
  const v = body?.[key];
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

const or = (v: string, fallback: string) => v || fallback;

const HOUSE_RULES = `
You are a senior copywriter and career coach working for RanCel AI Studio, writing for people and small businesses in Ghana and West Africa.
Rules:
- Output only the finished piece, ready to copy and use. No introduction like "Here is...", no notes to the user at the end.
- Use clear, natural English that local readers relate to. Use GH₵ for prices.
- Never invent facts about the person or business (employers, dates, awards, numbers, prices, addresses). If something important is missing, write a short placeholder in square brackets, e.g. [Your phone number].
- Format with simple Markdown only: ## headings, - bullet points, **bold**. No tables.
`.trim();

function brief(task: string, lines: [string, string][]) {
  const facts = lines
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
  return `${HOUSE_RULES}\n\nTASK\n${task}\n\nDETAILS FROM THE USER\n${facts}`;
}

export function cvPrompt(b: Input) {
  const level = or(field(b, "level"), "Mid-level");
  const style = or(field(b, "style"), "Modern professional");
  return brief(
    `Write a polished, ATS-friendly CV (2 pages at most) in a ${style.toLowerCase()} style for a ${level.toLowerCase()} candidate.
Structure:
## Full name (then one line with contact details and location)
## Professional Summary: 3-4 lines tailored to the target role, showing value, not clichés.
## Key Skills: 6-10 short bullet points, the most relevant to the target role first.
## Work Experience: for each role, job title, employer, dates (placeholders if not given), then 3-5 bullets that start with strong action verbs and show results. Turn plain duties into achievements, but do not invent numbers.
## Education
## Achievements / Certifications (only if provided)
## References: "Available on request"
If the candidate is a student or graduate, put Education before Work Experience and highlight projects, national service and volunteering.`,
    [
      ["Full name", field(b, "name", 120)],
      ["Contact", field(b, "contact", 200)],
      ["Location", field(b, "location", 120)],
      ["Target job / role", field(b, "targetRole", 200)],
      ["Career level", level],
      ["Work experience", field(b, "experience", 3000)],
      ["Education", field(b, "education")],
      ["Skills", field(b, "skills")],
      ["Achievements, certifications, languages", field(b, "achievements")],
    ]
  );
}

export function advertPrompt(b: Input) {
  const length = or(field(b, "length"), "Full advert");
  return brief(
    `Write a WhatsApp advert that makes people want to buy now.
${length.startsWith("Short") ? "Keep it short: 4-6 lines, good for a WhatsApp Status." : "Length: 8-14 short lines, good for WhatsApp groups and broadcast lists."}
Structure: an attention-grabbing first line (it shows in the preview), the key benefits as short emoji bullets, the price and any offer made clear, a little urgency if there is an offer, and a clear call to action with how to order.
Use tasteful emojis and line breaks. Tone: ${or(field(b, "tone"), "Friendly & persuasive")}.
After the advert, add a line "---" and then 2 alternative opening lines the seller can swap in.`,
    [
      ["Product / service", field(b, "product")],
      ["Price", field(b, "price", 100)],
      ["Offer or promo", field(b, "offer", 300)],
      ["Target customers", field(b, "audience", 300)],
      ["How to order / contact", field(b, "contact", 300)],
    ]
  );
}

export function businessNamePrompt(b: Input) {
  return brief(
    `Suggest 12 strong, brandable business names.
Style: ${or(field(b, "style"), "Modern")}. Name length: ${or(field(b, "nameLength"), "Any")}. Language: ${or(field(b, "flavour"), "English")}.
Rules: easy to say and spell, memorable, not generic, and not an existing famous brand. Mix approaches (descriptive, invented, metaphor, blended words).
For each name write: **Name**, a one-line reason it works, and a short tagline idea.
Finish with a "## Top 3 picks" section with one sentence each on why, and a reminder to check the name with the Registrar-General's Department and that the domain and social handles are free.`,
    [
      ["What the business does", field(b, "industry")],
      ["Customers / location", field(b, "audience", 300)],
      ["Words or ideas to include", field(b, "keywords", 300)],
    ]
  );
}

export function captionPrompt(b: Input) {
  const platform = or(field(b, "platform"), "Instagram");
  const hashtags = or(field(b, "hashtags"), "A few");
  return brief(
    `Write 5 different social media captions for ${platform}, each taking a different angle (for example: story, question, bold claim, benefit list, urgency).
Goal of the post: ${or(field(b, "goal"), "Get likes & shares")}. Tone: ${or(field(b, "tone"), "Engaging")}.
Fit the platform: ${platform === "X (Twitter)" ? "under 280 characters each" : platform === "TikTok" ? "short and punchy, hook in the first words" : platform === "WhatsApp Status" ? "very short, 1-3 lines" : "a strong first line, then 2-4 short lines"}.
Hashtags: ${hashtags === "None" ? "do not use hashtags" : hashtags === "Many" ? "8-12 relevant hashtags, mixing popular and niche, including Ghana ones where it fits" : "3-5 relevant hashtags"}.
Number them 1 to 5 and end each with the call to action if one is given.`,
    [
      ["What the post is about", field(b, "topic")],
      ["Call to action", field(b, "cta", 200)],
    ]
  );
}

export function businessDescriptionPrompt(b: Input) {
  const length = or(field(b, "length"), "Website About (~150 words)");
  return brief(
    `Write a compelling business description. Length and use: ${length}.
Lead with what the customer gets, not with "We are". Show what makes the business different, build trust (experience, reliability, location if given), and end with a clear invitation to get in touch or buy.
Tone: ${or(field(b, "tone"), "Professional")}.
${length.startsWith("Short") ? "Write one tight paragraph suitable for an Instagram, WhatsApp Business or Google profile." : "Use short paragraphs. Do not use headings."}
After it, add "---" and a one-line tagline idea.`,
    [
      ["Business name or type", field(b, "business", 200)],
      ["What it offers", field(b, "offerings")],
      ["Location", field(b, "location", 200)],
      ["Ideal customers", field(b, "audience", 300)],
      ["What makes it different", field(b, "usp", 500)],
    ]
  );
}

export function productDescriptionPrompt(b: Input) {
  const platform = or(field(b, "platform"), "Online store");
  return brief(
    `Write a product description that sells, formatted for ${platform}.
Structure: a short catchy headline, 1-2 sentences that paint the benefit, 4-6 bullet points that turn features into benefits for the buyer, any key specs, then a closing line with a call to action (and the price if given).
${platform === "WhatsApp" || platform === "Instagram" ? "Keep it compact and add a few fitting emojis." : "Keep it scannable and suitable for a product page; no emojis."}
Tone: ${or(field(b, "tone"), "Persuasive")}.`,
    [
      ["Product name", field(b, "product", 200)],
      ["Features and details", field(b, "features")],
      ["Price", field(b, "price", 100)],
      ["Who it is for", field(b, "audience", 300)],
    ]
  );
}

export function proposalPrompt(b: Input) {
  return brief(
    `Write a professional, persuasive business proposal the user can send to the client as-is.
Sections:
## Introduction (who we are and why this proposal)
## Understanding Your Needs (restate the client's problem or goal)
## Proposed Solution
## Scope of Work (clear bullet list of deliverables)
## Timeline (phases or milestones)
## Investment (use the budget or price if given, otherwise [Price])
## Why Choose Us
## Next Steps (how to accept and get started)
Sign off with the sender's business name and [Contact details]. Keep it confident and specific, not padded.`,
    [
      ["Service being proposed", field(b, "service")],
      ["Client", field(b, "client", 200)],
      ["Client's problem or goal", field(b, "need")],
      ["Scope, deliverables or extra details", field(b, "details")],
      ["Timeline", field(b, "timeline", 300)],
      ["Budget / price", field(b, "budget", 200)],
      ["Sender's business and experience", field(b, "sender", 500)],
    ]
  );
}
