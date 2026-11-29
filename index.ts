import { Annotation, StateGraph, START, END } from "@langchain/langgraph";
import { BaseMessage, AIMessage, HumanMessage } from "@langchain/core/messages";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";
import 'dotenv/config';
import fs from "fs";

const ai = new ChatGoogleGenerativeAI({
    model: "gemini-3.5-flash-lite",
    apiKey: process.env.GOOGLE_API_KEY
});

const routingTool = {
    name: "routingTool",
    description: "Selecione o próximo estado",
    schema: z.object({
        next: z.enum(["financial_specialist", "scheduling_specialist", "comms_specialist", "END"])
    })
}

console.log(await ai.invoke("olá"))

const State = Annotation.Root({
    input: Annotation<HumanMessage>,
    executedNodes: Annotation<number>({
        reducer: (atual, novo) => atual + 1,
        default: () => 0
    }),
    nextNode: Annotation<string>,
    output: Annotation<BaseMessage[]>({
        reducer: (atual, novo) => atual.concat(novo),
        default: () => []
    }),
});

const supervisor = async (state: typeof State.State) => {
    console.log("Supervisor escolhendo o próximo")

    const aiWithTool = ai.bindTools([routingTool], {
        tool_choice: "routingTool"
    });

    const aiResponse = await aiWithTool.invoke("Escolha um desses próximos estados: financial_specialist, scheduling_specialist, comms_specialist, END. Retorne apenas o nome do especialista e nada mais sem quebrar linha.");

    if (aiResponse.tool_calls) {
        console.log(aiResponse.tool_calls[0].args.next);
    }


    return {
        nextNode: "END"
    }

}

const financialSpecialist = (state: typeof State.State) => {
    console.log("Financial Specialist chamado");
    return {
        executedNodes: 1,
        output: [new AIMessage("Ola da IA")],
    };
}

const schedulingSpecialist = (state: typeof State.State) => {
    console.log("scheduling Specialist chamado");
    return {
        executedNodes: 1,
        output: [new AIMessage("Ola da IA")],
    };
}

const commsSpecialist = (state: typeof State.State) => {
    console.log("Comms Specialist chamado");
    return {
        executedNodes: 1,
        output: [new AIMessage("Ola da IA")],
    };
}

const graph = new StateGraph(State)
    .addNode("supervisor", supervisor)
    .addNode("financial_specialist", financialSpecialist)
    .addNode("scheduling_specialist", schedulingSpecialist)
    .addNode("comms_specialist", commsSpecialist)
    .addEdge(START, "supervisor")
    .addConditionalEdges("supervisor", (state: typeof State.State) => {
        return state.nextNode
    })
    .addEdge("financial_specialist", "supervisor")
    .addEdge("scheduling_specialist", "supervisor")
    .addEdge("comms_specialist", "supervisor")
    .compile();

const result = await graph.invoke({ input: new HumanMessage("Oieeee") });

console.log(result);

const drawableGraph = await graph.getGraphAsync();

const graphImage = await drawableGraph.drawMermaidPng();
const graphArrayBuffer = await graphImage.arrayBuffer();

fs.writeFileSync("./graph.png", new Uint8Array(graphArrayBuffer));

console.log();
