import { createContext } from "svelte";

export type EditorUi = {
  focusBehavior: (nodeId: string, behaviorType: string) => void;
};

export const [getEditorUi, setEditorUi] = createContext<EditorUi>();
