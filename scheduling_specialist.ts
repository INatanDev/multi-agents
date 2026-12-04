import { HumanMessage } from "@langchain/core/messages";
import { State } from "./state.js";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { ai } from "./google_genai.js";
import { SystemMessage } from "@langchain/core/messages";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";

const scheduleAppointment = new DynamicStructuredTool({
    name: "schedule_appointment",
    description: "Marca uma nova consulta",
    schema: z.object({}),
    func: async () => {
        console.log("Marcando consulta...");
        return "Consulta marcada com sucesso!";
    }
});

const rescheduleAppointment = new DynamicStructuredTool({
    name: "reschedule_appointment",
    description: "Remarca uma consulta",
    schema: z.object({}),
    func: async () => {
        console.log("Remarcando consulta...");
        return "Consulta remarcada com sucesso!";
    }
});

const cancelAppointment = new DynamicStructuredTool({
    name: "cancel_appointment",
    description: "Cancela uma consulta",
    schema: z.object({}),
    func: async () => {
        console.log("Cancelando consulta...");
        return "Consulta remarcada com sucesso!";
    }
});

const agent = createReactAgent({
    llm: ai,
    tools: [scheduleAppointment, rescheduleAppointment, cancelAppointment],
    prompt: new SystemMessage("Você é um secretário de um consultório, responsável " +
        "por organizar a agenda. Você não precisa de nenhuma informação adicional para " +
        "agendar consultas ou altera-las. Não pergunte nada ao usuário e apenas tome a ação. " +
        "analise a conversa e tome a melhor ação para atender o usuário."
    )
});

export const schedulingSpecialist = async (state: typeof State.State) => {
    console.log("Scheduling Specialist chamado");

    const result = await agent.invoke(state)

    const response = result.messages[result.messages.length - 1].content;

    console.log("Resposta: " + response);

    return {
        messages: [new HumanMessage({
            name: "scheduling_specialist",
            content: "Scheduling Specialist: " + response
        })],
    };
}