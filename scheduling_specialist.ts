import { HumanMessage } from "@langchain/core/messages";
import type { State } from "./state.js";

export const schedulingSpecialist = (state: typeof State.State) => {
    console.log("scheduling Specialist chamado");
    return {
        executedNodes: 1,
        messages: [new HumanMessage("Ola da IA")],
    };
}