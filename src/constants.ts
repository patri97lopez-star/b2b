import { Lead } from "./types";

export const TEST_CASES: Lead[] = [
  // 5 Normal Cases
  {
    id: "N1",
    name: "John CEO",
    email: "john@bigcorp.com",
    companyName: "BigCorp Inc",
    companySize: "large",
    type: "company",
    urgency: "high",
    hasBudget: true,
    interestLevel: "high",
    notes: "Needs solution by next week."
  },
  {
    id: "N2",
    name: "Sarah Mgr",
    email: "sarah@midsize.com",
    companyName: "MidScale Tech",
    companySize: "medium",
    type: "company",
    urgency: "medium",
    hasBudget: true,
    interestLevel: "genuine",
    notes: "Exploring options for Q3."
  },
  {
    id: "N3",
    name: "Alex Student",
    email: "alex@university.edu",
    companyName: "None",
    companySize: "small",
    type: "student",
    urgency: "low",
    hasBudget: false,
    interestLevel: "low",
    notes: "Researching for thesis."
  },
  {
    id: "N4",
    name: "Bob Trial",
    email: "bob@startup.io",
    companyName: "Trial Startup",
    companySize: "small",
    type: "free_trial",
    urgency: "medium",
    hasBudget: false,
    interestLevel: "genuine"
  },
  {
    id: "N5",
    name: "Mysterious User",
    email: "secret@anonymous.com",
    companyName: "Unknown",
    companySize: "unknown",
    type: "unknown",
    urgency: "unknown",
    hasBudget: false,
    interestLevel: "unknown"
  },

  // 5 Incomplete Cases
  {
    id: "I1",
    name: "Incomplete A",
    email: "",
    companyName: "ACME",
    companySize: "large",
    type: "company",
    urgency: "high",
    hasBudget: true,
    interestLevel: "high"
  },
  {
    id: "I2",
    name: "",
    email: "missing-name@test.com",
    companyName: "Test Co",
    companySize: "medium",
    type: "company",
    urgency: "medium",
    hasBudget: true,
    interestLevel: "genuine"
  },
  {
    id: "I3",
    name: "No Urgency",
    email: "test@test.com",
    companyName: "Test Co",
    companySize: "large",
    type: "company",
    urgency: "unknown",
    hasBudget: true,
    interestLevel: "high"
  },
  {
    id: "I4",
    name: "No Size",
    email: "test@test.com",
    companyName: "Unknown Corp",
    companySize: "unknown",
    type: "company",
    urgency: "high",
    hasBudget: true,
    interestLevel: "high"
  },
  {
    id: "I5",
    name: "Empty Form",
    email: "",
    companyName: "",
    companySize: "unknown",
    type: "unknown",
    urgency: "unknown",
    hasBudget: false,
    interestLevel: "unknown"
  },

  // 5 Boundary Cases
  {
    id: "B1",
    name: "Big No Budget",
    email: "rich@bigcorp.com",
    companyName: "Global Giant",
    companySize: "large",
    type: "company",
    urgency: "high",
    hasBudget: false,
    interestLevel: "high",
    notes: "Large company but explicitly said zero budget."
  },
  {
    id: "B2",
    name: "Urgent Student",
    email: "urgent@edu.com",
    companyName: "Uni",
    companySize: "small",
    type: "student",
    urgency: "high",
    hasBudget: true,
    interestLevel: "high",
    notes: "Student with budget and urgency? Suspect."
  },
  {
    id: "B3",
    name: "Small but High Interest",
    email: "dev@garage.com",
    companyName: "Garage App",
    companySize: "small",
    type: "company",
    urgency: "high",
    hasBudget: true,
    interestLevel: "high",
    notes: "Small company but ticks all other high boxes."
  },
  {
    id: "B4",
    name: "Medium No Interest",
    email: "meh@medium.com",
    companyName: "Average Inc",
    companySize: "medium",
    type: "company",
    urgency: "low",
    hasBudget: true,
    interestLevel: "low",
    notes: "Medium sized but just browsing."
  },
  {
    id: "B5",
    name: "Just Notes",
    email: "test@test.com",
    companyName: "Something",
    companySize: "unknown",
    type: "unknown",
    urgency: "unknown",
    hasBudget: false,
    interestLevel: "unknown",
    notes: "Please call me at 555-0199 urgently."
  }
];
