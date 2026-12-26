// Where interview reports were published. Used by `at` in the problems and by reported.mjs.
export const ACED = 'https://www.aced.io/blog/ai-engineer-interview-questions';
export const ACED_DA = 'https://www.aced.io/blog/top-data-analyst-interview-questions';
export const ACED_PM = 'https://www.aced.io/blog/ai-product-manager-interview-questions';
export const ACED_ML = 'https://www.aced.io/blog/top-machine-learning-interview-questions';
export const ACED_FDE = 'https://www.aced.io/blog/forward-deployed-engineer-interview-the-definitive-2026-guide-fde';
export const IGOT = 'https://igotanoffer.com/en/advice/openai-coding-interview';
export const PRAC = 'https://prachub.com/companies/openai';
export const LABS = 'https://github.com/ombharatiya/FAANG-Coding-Interview-Questions/blob/main/AI-Companies-Interview-Questions.md';
export const DEVTO = 'https://dev.to/adityajha2005/what-openai-anthropic-mistral-and-meta-actually-ask-in-ai-engineer-interviews-2adk';
export const XAI = 'https://dev.to/net_programhelp_e160eef28/xai-software-engineer-interview-2026-full-recap-pitfalls-real-prep-tips-2fl0';
export const INBYTE = 'https://www.inbyte.org/interview/anthropic/ml-programming-screen';
export const AGENT = 'https://aceoffer.app/interviews/anthropic/agent-coding';
export const FIELD = 'https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/main/interview/questions/02-coding.md';
export const AIML = 'https://github.com/alirezadir/AIMLInterviews/blob/main/src/MLC/ml-coding.md';
export const LEMUR = 'https://datalemur.com/questions';
export const META = 'https://www.1point3acres.com/interview/thread/1161152';

// Raw text, so Python code can hold \n as is. Write \` for a backtick.
export const x = (s, ...v) => String.raw(s, ...v).replace(/\\`/g, '`');
