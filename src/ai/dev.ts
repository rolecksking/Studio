import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-materials-for-identified-issues.ts';
import '@/ai/flows/image-analysis-for-issue-identification.ts';
import '@/ai/flows/voice-to-text-job-description.ts';