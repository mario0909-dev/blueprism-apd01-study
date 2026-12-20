# APD01 study app — content specification (read fully before writing anything)

We are building a study web app for the **SS&C Blue Prism Professional Developer exam (APD01), new version
(Handbook revision 4.0, live since December 2026)**. The learner is a Spanish developer with ~5 years of
Blue Prism experience who works with **Blue Prism Enterprise v7.x** and already holds the Developer (AD01)
certification.

## Official exam facts (from the official Handbook v4.0 — use these, do not contradict them)
- 50 questions, 75 minutes (+30 min may be granted in non-English-speaking countries), English only.
- Scaled score 200–800, pass = 600. Delivered by Certiverse. Exam questions are scenario based.
- Learning plan courses: Advanced Exception Handling, Advanced Work Queues, Advanced Browser Automation,
  Advanced Credentials Manager, Web API Services, RESTful API, Advanced Toolkit, Login Agent, Solution Design.

## Official exam objectives (our IDs → use them in the `objective` field)
Domain `OD` — Object Development (18%)
- 1.1 Use dynamic and wildcard values in spied attributes
- 1.2 Advanced spying of web elements using CSS/XPath
- 1.3 Use sub-processes and wrapper objects for common action sequences
- 1.4 Use alternate ways to read and capture application elements

Domain `PD` — Process Development (42%)
- 2.1 Configure the Blue Prism API (v7 RESTful API) to work with Work Queues, Environment Variables, Sessions, etc.
- 2.2 Configure Web API Services to consume 3rd-party web services
- 2.3 Configure and use Login Agent for unattended automation
- 2.4 Use Credential Manager to handle application password expiration
- 2.5 Manage and handle Work Queue item data
- 2.6 Advanced exception handling techniques and strategies
- 2.7 Advanced expressions and RegEx (extract values from text, validate input formats, mask data),
      Code stages for complex logic, and pre-built Digital Exchange (DX) assets

Domain `PI` — Process Implementation (22%)
- 3.1 Identify process improvements (best practices, exception handling)
- 3.2 Advanced root cause analysis, including environment errors
- 3.3 Correct usage of stage logging properties
- 3.4 Solution design for multiple digital workers
- 3.5 Protecting sensitive data (solution design + implementation)

Domain `LD` — Leadership (18%)
- 4.1 Process test plan and rollout plan as part of solution design
- 4.2 Peer review of completed process development
- 4.3 Showing business value of automation to stakeholders (solution design + impact metrics)

## RIGOR RULES (non-negotiable)
1. **Every fact must come from an official SS&C Blue Prism source you actually opened in this task**:
   bpdocs.blueprism.com (prefer the newest 7.x version available, e.g. bp-7-3 / bp-7-2 / bp-7-1),
   docs.blueprism.com, the Blue Prism Digital Exchange (digitalexchange.blueprism.com) asset docs,
   official Blue Prism guides/PDFs (e.g. Work Queues Guide, Exception Handling guide, Development Best Practice,
   Login Agent guide, Web API guide), and official Blue Prism community *knowledge base* articles written by
   Blue Prism staff. Community forum answers by random users are NOT sufficient on their own — use them only to
   find the official page.
2. **Never write a question whose correct answer you could not confirm in a source.** If a detail is ambiguous,
   differs between versions, or you are not sure, either drop the question or explain the nuance and pick a
   framing that is unambiguous. When v6 and v7 differ, the question must state the version or be about
   behaviour common to both; mention differences in the explanation.
3. Every question needs at least one `sources` entry with the exact URL you used to verify it.
4. Distractors must be plausible to an experienced developer but **definitely wrong** per the docs.
   No "All of the above" / "None of the above". No trick wording. One correct reading only.
5. **Do NOT copy** questions from Udemy, exam-dump sites (validexamdumps, examtopics, etc.), Whizlabs, docsity,
   blogs or any third-party practice tests. Do not even visit dump sites. All questions must be original.
   Do not reproduce long verbatim passages of documentation either: paraphrase.
6. Leadership / solution-design questions (4.x, parts of 3.x) are judgement-based: ground them in official Blue
   Prism best-practice material (Robotic Operating Model, Development Best Practice, Solution Design guidance,
   delivery methodology). Use `"basis": "best-practice"` for these; `"basis": "documented-fact"` for product facts.
   Even best-practice questions must have one answer that is clearly the best per Blue Prism guidance.
7. Style: mimic the real exam — mostly **scenario-based** questions ("A developer is building... Which approach
   should they take?"), plus some direct knowledge questions. Mix difficulties. About 75% single-answer
   (4 options), about 25% multi-answer (5 options, "Choose two." or "Choose three." stated in the question text,
   and the number of correct answers must match).

## OUTPUT FORMAT
Write ONE UTF-8 JSON file (valid JSON, no comments, no trailing commas) at the path given in your task:

```json
{
  "cluster": "<cluster-id>",
  "title_es": "<cluster title in Spanish>",
  "objectives": ["2.5", "3.4"],
  "summary": [
    {
      "objective": "2.5",
      "title_es": "Spanish section title",
      "body_md": "Spanish study notes in Markdown (### subheadings, - bullet lists, **bold**, `code`, tables with | pipes |). Thorough: this is the learner's main study material for the objective. Keep product terms in English (Work Queue, Get Next Item, Recover, Resume...). 400-1200 words per objective.",
      "key_points_es": ["5-10 short 'must remember for the exam' bullets in Spanish"],
      "sources": [{"title": "page title", "url": "https://..."}]
    }
  ],
  "flashcards": [
    {"objective": "2.5", "front": "Short prompt (Spanish or English term)", "back": "Concise answer in Spanish"}
  ],
  "questions": [
    {
      "id": "<PREFIX>-001",
      "objective": "2.5",
      "type": "single",
      "difficulty": 2,
      "basis": "documented-fact",
      "question": "Scenario/question text in ENGLISH.",
      "options": ["Option A in English", "Option B", "Option C", "Option D"],
      "answer": [1],
      "explanation_es": "Spanish explanation: why the correct option is correct AND why each distractor is wrong.",
      "sources": [{"title": "page title", "url": "https://..."}]
    }
  ],
  "labs": [
    {
      "objective": "2.5",
      "title_es": "Hands-on lab title",
      "steps_md": "Spanish Markdown: a short practical exercise to do in Blue Prism v7 (work or Learning Edition), with the expected result."
    }
  ],
  "open_doubts": ["Anything you could not verify and therefore left out, with the reason (in English)."]
}
```
Field rules: `type` is "single" or "multi". `answer` holds 0-based indexes into `options`
(exactly one for single, 2–3 for multi). `difficulty` 1 (basic) – 3 (hard). Option text must not contain
letter prefixes like "A)". Do not reveal the answer in option order patterns: spread correct indexes evenly.
Flashcards: 15–30 per cluster. Labs: 2–4 per cluster.

## PROCESS
1. Research the official documentation for every objective of your cluster (open many pages; at least 10–20).
2. Write the summary sections first (they force you to understand the topic), then flashcards, then questions,
   then labs.
3. Self-check pass: re-read each question against the source text, and fix or delete anything doubtful.
   Validate the JSON (e.g. `node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" <file>`).
4. Final report to the caller (keep it SHORT, <= 15 lines): file path, counts (summary sections, flashcards,
   questions per objective, labs), and the open doubts. Do not paste the content into the report.
