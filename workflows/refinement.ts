export type RefinementState = 'RAW_IDEA' | 'EXPLORING' | 'SHAPED' | 'AGENT_READY' | 'CLAIMED' | 'DONE';

export interface WorkflowStep {
  name: string;
  description: string;
  allowedActions: string[];
  transitionRules: string;
}

export const REFINEMENT_WORKFLOW: Record<RefinementState, WorkflowStep> = {
  RAW_IDEA: {
    name: "Raw Idea",
    description: "The starting point. Can be any vague concept, idea, or bug report selected to be put on the refinement board.",
    allowedActions: [
      "Ask clarifying questions to the human (BA).",
      "Draft initial context in the ticket description."
    ],
    transitionRules: "Move to EXPLORING once the basic intent and scope are somewhat understood."
  },
  EXPLORING: {
    name: "Exploring",
    description: "Active investigation and technical planning phase.",
    allowedActions: [
      "Update technical notes.",
      "Draft an early iteration of acceptance criteria.",
      "Create or update child tickets (Sub-tasks/Stories)."
    ],
    transitionRules: "To move out of EXPLORING and into SHAPED, the ticket MUST have 'technicalNotes' populated and an early iteration of 'acceptanceCriteria' defined."
  },
  SHAPED: {
    name: "Shaped",
    description: "A step for the human (BA) to evaluate the shaped work before handing it over for execution.",
    allowedActions: [
      "Add or refine acceptance criteria ONLY.",
      "DO NOT modify technical notes unless specifically requested, as the shape is already locked."
    ],
    transitionRules: "Can ONLY be moved to AGENT_READY by a special, explicit request from the human/BA. Do not transition it yourself without permission."
  },
  AGENT_READY: {
    name: "Agent Ready",
    description: "The ticket is fully refined and ready for an implementation agent to pick up.",
    allowedActions: [
      "None. Wait for execution."
    ],
    transitionRules: "Terminal state for the refinement workflow. Moves to execution lifecycle (CLAIMED)."
  },
  CLAIMED: {
    name: "Claimed (In Progress)",
    description: "The ticket has been picked up by an autonomous execution agent and work is actively being performed. The scope is strictly locked.",
    allowedActions: [
      "Add progress notes to the ticket.",
      "Update status to DONE (or REVIEW) if execution is successful.",
      "Update status back to EXPLORING if execution is blocked by ambiguous requirements."
    ],
    transitionRules: "Only the assigned execution agent can transition this out of CLAIMED. Scope and Acceptance Criteria are strictly locked."
  },
  DONE: {
    name: "Done",
    description: "Work is completely implemented and verified.",
    allowedActions: ["None."],
    transitionRules: "None."
  }
};
