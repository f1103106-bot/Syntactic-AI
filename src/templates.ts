import { TextTemplate } from "./types";

export const SAMPLE_TEMPLATES: TextTemplate[] = [
  {
    name: "Awkward Meeting Reschedule",
    description: "Brief, slightly impolite, and grammatically weak email request.",
    text: "hey john i cant come to the meeting tomorow because something else came up. i need you to reschedule it. maybe next week? let me know what day is less busy for u. thanks.",
    tone: "professional",
    style: "corporate"
  },
  {
    name: "Colloquial Project Inquiry",
    description: "Slang-heavy team message with spelling issues.",
    text: "yo team, whats the status on the design specs?? its takin forever and the client is gettin kinda mad lol. we gotta finish this ASAP otherwise we gonna look super bad. drop updates here.",
    tone: "formal",
    style: "business"
  },
  {
    name: "Cluttered Explanation",
    description: "A run-on explanation that is wordy, passive, and lacks impact.",
    text: "With reference to the decision made by the committee, it has been decided that we will be delaying the launch, this is basically because of the fact that we did not do enough testing on the system, which is something that should have been done but the timeline was extremely short.",
    tone: "friendly",
    style: "simple"
  },
  {
    name: "Faulty Academic Intro",
    description: "Wordy academic draft with subject-verb mismatches.",
    text: "The behavior of the participants in the study were not consistent, and further research are highly needed in order to fully capture the complexity of the phenomenons, also because some data was lost.",
    tone: "persuasive",
    style: "academic"
  }
];
