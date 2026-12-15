import { createContext, useContext } from 'react';

export const EditorContext = createContext({ ensurePageId: async () => null });

export function useEditorContext() {
    return useContext(EditorContext);
}
