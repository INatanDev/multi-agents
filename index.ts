import { StateGraph, START } from "@langchain/langgraph";
import { HumanMessage } from "@langchain/core/messages";
import { State } from "./state.js";
import 'dotenv/config';
import fs from "fs";
import { supervisor } from "./supervisor.js";
import { financialSpecialist } from "./financial_specialist.js";
import { schedulingSpecialist } from "./scheduling_specialist.js";
import { commsSpecialist } from "./comms_specialist.js";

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

const result = await graph.invoke({ messages: [new HumanMessage("Olá, quero consultar o valor do meu boleto")] });

console.log(result);

const drawableGraph = await graph.getGraphAsync();

const graphImage = await drawableGraph.drawMermaidPng();
const graphArrayBuffer = await graphImage.arrayBuffer();

fs.writeFileSync("./graph.png", new Uint8Array(graphArrayBuffer));

console.log();
