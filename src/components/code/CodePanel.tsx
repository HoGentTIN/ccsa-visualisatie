import { useEffect, useMemo, useRef } from 'react'
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'
import { useVisualizerStore, selectCurrentFrame } from '@/store/useVisualizerStore'
import { lineHighlightField, setHighlightedLines } from './lineHighlight'
import { ExplanationToggleButton } from '@/components/layout/StepExplanation'

// Light CodeMirror theme
const lightCodeTheme = EditorView.theme({
    '&': {
        backgroundColor: '#ffffff',
        color: '#111827',
        height: '100%',
    },
    '.cm-content': {
        caretColor: '#2563eb',
    },
    '.cm-gutters': {
        backgroundColor: '#f9fafb',
        color: '#6b7280',
        borderRight: '1px solid #e5e7eb',
    },
    '.cm-activeLineGutter': {
        backgroundColor: '#f3f4f6',
    },
    '.cm-activeLine': {
        backgroundColor: 'transparent',
    },
    '.cm-line': {
        color: '#111827',
    },
    '.cm-scroller': {
        backgroundColor: '#ffffff',
    },
})

// Dark CodeMirror theme overrides (paired with oneDark)
const darkCodeTheme = EditorView.theme({
    '&': {
        backgroundColor: '#171717',
        color: '#f3f4f6',
        height: '100%',
    },
    '.cm-gutters': {
        backgroundColor: '#111827',
        color: '#9ca3af',
        borderRight: '1px solid #262626',
    },
    '.cm-activeLineGutter': {
        backgroundColor: '#1f2937',
    },
    '.cm-activeLine': {
        backgroundColor: 'transparent',
    },
    '.cm-scroller': {
        backgroundColor: '#171717',
    },
})

export default function CodePanel() {
    const selectedAlgorithm = useVisualizerStore(s => s.selectedAlgorithm)
    const frame             = useVisualizerStore(selectCurrentFrame)
    const darkMode          = useVisualizerStore(s => s.darkMode)
    const editorRef         = useRef<ReactCodeMirrorRef>(null)

    const extensions = useMemo(
        () =>
            darkMode
                ? [python(), oneDark, darkCodeTheme, lineHighlightField]
                : [python(), lightCodeTheme, lineHighlightField],
        [darkMode]
    )

    // Update highlights and scroll to keep the first highlighted line in view
    useEffect(() => {
        const view = editorRef.current?.view
        if (!view) return

        const highlighted = frame?.highlightedLines ?? []

        // Update custom highlight decorations
        view.dispatch({
            effects: setHighlightedLines.of(highlighted),
        })

        if (!highlighted.length) return

        const targetLineNumber = highlighted[0]
        if (targetLineNumber <= 0 || targetLineNumber > view.state.doc.lines) return

        // Get document position and block info for the target line
        const line = view.state.doc.line(targetLineNumber)
        const block = view.lineBlockAt(line.from)

        // Center that block in the visible area
        const scrollDom = view.scrollDOM
        const containerHeight = scrollDom.clientHeight
        const desiredTop = Math.max(block.top - containerHeight / 2, 0)

        scrollDom.scrollTop = desiredTop
    }, [frame?.highlightedLines])

    if (!selectedAlgorithm) {
        return (
            <div className="h-full flex items-center justify-center text-neutral-500 dark:text-neutral-400 text-sm bg-white dark:bg-neutral-900">
                Code will appear here
            </div>
        )
    }

    return (
        <div className="h-full flex flex-col overflow-hidden bg-white dark:bg-neutral-900 text-neutral-950 dark:text-neutral-100">
            <h2 className="text-neutral-500 dark:text-neutral-400 text-xs font-semibold uppercase tracking-widest mb-2 shrink-0">
                {selectedAlgorithm.name} — pseudocode
            </h2>

            <div className="flex-1 overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
                <CodeMirror
                    ref={editorRef}
                    value={selectedAlgorithm.pythonCode}
                    extensions={extensions}
                    editable={false}
                    basicSetup={{
                        lineNumbers: true,
                        foldGutter: false,
                        highlightActiveLine: false,
                        highlightSelectionMatches: false,
                    }}
                    style={{ height: '100%' }}
                />
            </div>

            {frame?.description && (
                <div className="mt-2 flex items-center gap-2 shrink-0 min-w-0">
                    <ExplanationToggleButton />
                    <p className="text-xs text-amber-700 dark:text-amber-300 italic min-w-0 flex-1 leading-snug">
                        {frame.description}
                    </p>
                </div>
            )}
        </div>
    )
}