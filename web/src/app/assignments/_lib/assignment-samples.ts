import { type AssignmentInput, getLocalDate } from "./assignments";

type Sample = [title: string, subject: string, daysFromToday: number, priority: AssignmentInput["priority"], status?: AssignmentInput["status"]];

const sampleWorkload: Sample[] = [
  ["Sketch a food web", "Environmental Science", -3, "high"],
  ["Revise the introduction for the literary analysis essay", "English", -1, "high"],
  ["Finish the practice set on polynomial division", "Mathematics", -1, "medium"],
  ["Draft a short story", "Creative Writing", 0, "medium", "in-progress"],
  ["Compare the effects of monetary and fiscal policy on aggregate demand", "Economics", 0, "high"],
  ["Label evidence in the Industrial Revolution document set", "History", 0, "low"],
  ["Review hydrate calculations", "Chemistry", 1, "high"],
  ["Record and revise the two-minute conversation about weekend plans", "Spanish", 1, "medium"],
  ["Practice scale drawings", "Geometry", 2, "low"],
  ["Complete the exam review on logarithmic and exponential functions", "Mathematics", 2, "high"],
  ["Finish the peer feedback sheet for the synthesis paragraph", "English", 2, "medium"],
  ["Summarize the lab results and explain two possible sources of measurement error", "Chemistry", 2, "medium"],
  ["Prepare three cross-examination questions for the practice round", "Speech & Debate", 4, "medium"],
  ["Read and annotate the case study on central bank independence", "Economics", 6, "low"],
  ["Outline the comparison essay on revolutions", "History", 9, "medium"],
  ["Submit a photo study", "Visual Arts", -2, "low", "completed"],
  ["Check percent composition practice", "Chemistry", 0, "medium", "completed"],
  ["Turn in the primary-source reflection", "History", 3, "high", "completed"],
];

export function getSampleAssignments(): AssignmentInput[] {
  const today = new Date();
  return sampleWorkload.map(([title, subject, offset, priority, status = "to-do"]) => {
    const date = new Date(today);
    date.setDate(date.getDate() + offset);
    return { title, subject, dueDate: getLocalDate(date), priority, status };
  });
}
